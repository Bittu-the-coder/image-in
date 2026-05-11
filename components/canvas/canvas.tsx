"use client";

import { Button } from '@/components/ui/button';
import { CanvasMode, Color, Layer, LayerType } from '@/types/canvas';
import { UserButton } from '@clerk/nextjs';
import { LiveMap } from '@liveblocks/client';
import {
    useCanRedo,
    useCanUndo,
    useMutation,
    useOthersMapped,
    useRedo,
    useStorage,
    useUndo,
} from '@liveblocks/react/suspense';
import { ArrowLeft, Minus, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { nanoid } from 'nanoid';
import Link from 'next/link';
import getStroke from 'perfect-freehand';
import { PointerEvent as ReactPointerEvent, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Toolbar } from './toolbar';

interface CanvasProps {
  boardId: string;
  boardTitle?: string;
}

type ResizeHandle = 'nw' | 'ne' | 'sw' | 'se';

type ResizeState = {
  layerId: string;
  handle: ResizeHandle;
  start: { x: number; y: number };
  initial: { x: number; y: number; width: number; height: number };
};

type DragState = {
  layerId: string;
  start: { x: number; y: number };
  initial: { x: number; y: number };
};

type DrawingState = {
  points: [number, number, number][];
  color: Color;
};

type TextEditorState = {
  layerId: string;
  value: string;
  x: number;
  y: number;
  width: number;
  height: number;
};

function getSvgPathFromStroke(stroke: number[][]) {
  if (!stroke.length) return '';

  const path = stroke.reduce((acc, point, index) => {
    const [x, y] = point;
    return index === 0 ? `M ${x} ${y}` : `${acc} L ${x} ${y}`;
  }, '');

  return `${path} Z`;
}

export function Canvas({ boardId, boardTitle = 'Board' }: CanvasProps) {
  const [canvasState, setCanvasState] = useState<any>({ mode: CanvasMode.None });
  const [camera, setCamera] = useState({ x: 0, y: 0, scale: 1 });
  const [selectedLayerId, setSelectedLayerId] = useState<string | null>(null);
  const [fillColor, setFillColorState] = useState<Color>({ r: 252, g: 142, b: 42 });
  const [resizeState, setResizeState] = useState<ResizeState | null>(null);
  const [dragState, setDragState] = useState<DragState | null>(null);
  const [drawingState, setDrawingState] = useState<DrawingState | null>(null);
  const [textEditor, setTextEditor] = useState<TextEditorState | null>(null);

  const svgRef = useRef<SVGSVGElement | null>(null);
  const layers = useStorage(root => root.layers) as LiveMap<string, Layer> | undefined;
  const undo = useUndo();
  const redo = useRedo();
  const canUndo = useCanUndo();
  const canRedo = useCanRedo();

  const others = useOthersMapped(other => ({
    cursor: other.presence?.cursor || null,
    color: other.presence?.color || '#000000',
    id: other.connectionId,
  }));

  const selectedLayer = layers && selectedLayerId ? layers.get(selectedLayerId) : undefined;
  const selectedLayerEntries = layers ? Array.from(layers.entries()) : [];

  useEffect(() => {
    if (selectedLayer?.fill) {
      setFillColorState(selectedLayer.fill);
    }
  }, [selectedLayerId, selectedLayer?.fill]);

  const clamp = (v: number, a = 0.4, b = 3) => Math.min(b, Math.max(a, v));

  const getWorldPoint = useCallback((clientX: number, clientY: number) => {
    const rect = svgRef.current?.getBoundingClientRect();
    if (!rect) return { x: 0, y: 0 };

    return {
      x: (clientX - rect.left - camera.x) / camera.scale,
      y: (clientY - rect.top - camera.y) / camera.scale,
    };
  }, [camera]);

  const getSvgPoint = useCallback((e: ReactPointerEvent<SVGSVGElement>) => {
    return getWorldPoint(e.clientX, e.clientY);
  }, [getWorldPoint]);

  const getLayerBounds = useCallback((layer: Layer | undefined) => {
    if (!layer) return null;
    return { x: layer.x, y: layer.y, width: layer.width, height: layer.height };
  }, []);

  const insertLayer = useMutation(({ storage }, type: LayerType, pos: { x: number; y: number }, color: Color) => {
    const liveLayers = storage.get('layers') as LiveMap<string, Layer>;
    if (!liveLayers) return;
    const id = nanoid();
    const base: Layer = {
      type,
      x: pos.x - 50,
      y: pos.y - 25,
      width: type === LayerType.Text ? 140 : 100,
      height: type === LayerType.Text ? 48 : 50,
      fill: color,
    } as any;
    if (type === LayerType.Text) (base as any).value = 'Text';
    if (type === LayerType.Note) (base as any).value = 'Note';
    if (type === LayerType.Ellipse) {
      base.width = 120;
      base.height = 80;
    }
    liveLayers.set(id, base);
    return id;
  }, []);

  const updateLayerText = useMutation(({ storage }, layerId: string, value: string) => {
    const liveLayers = storage.get('layers') as LiveMap<string, Layer>;
    if (!liveLayers) return;
    const current = liveLayers.get(layerId);
    if (!current) return;
    liveLayers.set(layerId, { ...current, value } as Layer);
  }, []);

  const insertPathLayer = useMutation(({ storage }, pathPoints: [number, number, number][], color: Color) => {
    const liveLayers = storage.get('layers') as LiveMap<string, Layer>;
    if (!liveLayers || pathPoints.length === 0) return;

    const xs = pathPoints.map(([x]) => x);
    const ys = pathPoints.map(([, y]) => y);
    const minX = Math.min(...xs);
    const minY = Math.min(...ys);
    const maxX = Math.max(...xs);
    const maxY = Math.max(...ys);

    const id = nanoid();
    liveLayers.set(id, {
      type: LayerType.Path,
      x: minX,
      y: minY,
      width: Math.max(20, maxX - minX),
      height: Math.max(20, maxY - minY),
      fill: color,
      points: pathPoints.map(([x, y, pressure]) => [x - minX, y - minY, pressure]),
    } as any);

    return id;
  }, []);

  const deleteLayer = useMutation(({ storage }, layerId: string) => {
    const liveLayers = storage.get('layers') as LiveMap<string, Layer>;
    if (!liveLayers) return;
    liveLayers.delete(layerId);
  }, []);

  const moveLayer = useMutation(
    ({ storage }, layerId: string, x: number, y: number) => {
      const liveLayers = storage.get('layers') as LiveMap<string, Layer>;
      if (!liveLayers) return;
      const current = liveLayers.get(layerId);
      if (!current) return;
      liveLayers.set(layerId, { ...current, x, y } as Layer);
    },
    []
  );

  const resizeLayer = useMutation(
    (
      { storage },
      layerId: string,
      bounds: { x: number; y: number; width: number; height: number }
    ) => {
      const liveLayers = storage.get('layers') as LiveMap<string, Layer>;
      if (!liveLayers) return;
      const current = liveLayers.get(layerId);
      if (!current) return;
      liveLayers.set(layerId, {
        ...current,
        x: bounds.x,
        y: bounds.y,
        width: Math.max(20, bounds.width),
        height: Math.max(20, bounds.height),
      } as Layer);
    },
    []
  );

  const setLayerFill = useMutation(({ storage }, layerId: string, color: Color) => {
    const liveLayers = storage.get('layers') as LiveMap<string, Layer>;
    if (!liveLayers) return;
    const current = liveLayers.get(layerId);
    if (!current) return;
    liveLayers.set(layerId, { ...current, fill: color } as Layer);
  }, []);

  const commitFillColor = useCallback((color: Color) => {
    setFillColorState(color);
    if (selectedLayerId) {
      setLayerFill(selectedLayerId, color);
    }
  }, [selectedLayerId, setLayerFill]);

  const startDrag = useCallback((layerId: string, e: ReactPointerEvent<SVGElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (canvasState.mode === CanvasMode.Inserting || canvasState.mode === CanvasMode.Pencil) return;
    const layer = layers?.get(layerId);
    if (!layer) return;
    const point = getWorldPoint(e.clientX, e.clientY);
    setSelectedLayerId(layerId);
    setFillColorState(layer.fill);
    setDragState({ layerId, start: point, initial: { x: layer.x, y: layer.y } });
  }, [canvasState.mode, getWorldPoint, layers]);

  const onPointerDown = useCallback((e: ReactPointerEvent<SVGSVGElement>) => {
    if (!canvasState || canvasState.mode === CanvasMode.None) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const pt = getSvgPoint(e);
    if (canvasState.mode === CanvasMode.Inserting) {
      const lt = canvasState.layerType as LayerType;
      const id = insertLayer(lt, pt, fillColor);
      if (id) {
        setSelectedLayerId(id);
        if (lt === LayerType.Text || lt === LayerType.Note) {
          setTextEditor({
            layerId: id,
            value: '',
            x: pt.x - 50,
            y: pt.y - 25,
            width: lt === LayerType.Text ? 140 : 100,
            height: lt === LayerType.Text ? 48 : 50,
          });
        }
      }
    }
    if (canvasState.mode === CanvasMode.Pencil) {
      setDrawingState({ points: [[pt.x, pt.y, 0.5]], color: fillColor });
    }
  }, [canvasState, fillColor, getSvgPoint, insertLayer]);

  const openTextEditor = useCallback((layerId: string) => {
    const layer = layers?.get(layerId);
    if (!layer || (layer.type !== LayerType.Text && layer.type !== LayerType.Note)) return;

    setSelectedLayerId(layerId);
    setFillColorState(layer.fill);
    setTextEditor({
      layerId,
      value: layer.value || '',
      x: layer.x,
      y: layer.y,
      width: layer.width,
      height: layer.height,
    });
  }, [layers]);

  const commitTextEditor = useCallback(() => {
    if (!textEditor) return;
    updateLayerText(textEditor.layerId, textEditor.value);
    setTextEditor(null);
  }, [textEditor, updateLayerText]);

  const startResize = useCallback((layerId: string, handle: ResizeHandle, e: ReactPointerEvent<SVGRectElement>) => {
    e.preventDefault();
    e.stopPropagation();
    const target = selectedLayerId === layerId ? getLayerBounds(selectedLayer) : getLayerBounds(layers?.get(layerId));
    if (!target) return;
    const start = getWorldPoint(e.clientX, e.clientY);
    setResizeState({ layerId, handle, start, initial: target });
    setSelectedLayerId(layerId);
    const layer = layers?.get(layerId);
    if (layer?.fill) {
      setFillColorState(layer.fill);
    }
  }, [getLayerBounds, getWorldPoint, layers, selectedLayer, selectedLayerId]);

  const zoomTo = useCallback((nextScale: number) => {
    const svg = svgRef.current; if (!svg) return; const rect = svg.getBoundingClientRect(); const cx = rect.width / 2; const cy = rect.height / 2;
    setCamera(prev => { const scale = clamp(nextScale); const worldX = (cx - prev.x) / prev.scale; const worldY = (cy - prev.y) / prev.scale; return { x: cx - worldX * scale, y: cy - worldY * scale, scale }; });
  }, []);

  const zoomIn = useCallback(() => zoomTo(camera.scale * 1.15), [camera.scale, zoomTo]);
  const zoomOut = useCallback(() => zoomTo(camera.scale / 1.15), [camera.scale, zoomTo]);
  const resetZoom = useCallback(() => setCamera({ x: 0, y: 0, scale: 1 }), []);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;

    const wheelHandler = (ev: WheelEvent) => {
      ev.preventDefault();
      const rect = svg.getBoundingClientRect();
      const sx = ev.clientX - rect.left;
      const sy = ev.clientY - rect.top;
      setCamera(prev => {
        const factor = ev.deltaY < 0 ? 1.08 : 0.92;
        const scale = clamp(prev.scale * factor);
        const worldX = (sx - prev.x) / prev.scale;
        const worldY = (sy - prev.y) / prev.scale;
        return { x: sx - worldX * scale, y: sy - worldY * scale, scale };
      });
    };

    svg.addEventListener('wheel', wheelHandler, { passive: false });
    return () => svg.removeEventListener('wheel', wheelHandler);
  }, []);

  useEffect(() => {
    if (!resizeState && !dragState && !drawingState) return;

    const onMove = (event: globalThis.PointerEvent) => {
      const point = getWorldPoint(event.clientX, event.clientY);

      if (dragState) {
        const dx = point.x - dragState.start.x;
        const dy = point.y - dragState.start.y;
        moveLayer(dragState.layerId, dragState.initial.x + dx, dragState.initial.y + dy);
      }

      if (resizeState) {
        const dx = point.x - resizeState.start.x;
        const dy = point.y - resizeState.start.y;
        const next = { ...resizeState.initial };

        if (resizeState.handle === 'se') {
          next.width = resizeState.initial.width + dx;
          next.height = resizeState.initial.height + dy;
        }
        if (resizeState.handle === 'sw') {
          next.x = resizeState.initial.x + dx;
          next.width = resizeState.initial.width - dx;
          next.height = resizeState.initial.height + dy;
        }
        if (resizeState.handle === 'ne') {
          next.y = resizeState.initial.y + dy;
          next.width = resizeState.initial.width + dx;
          next.height = resizeState.initial.height - dy;
        }
        if (resizeState.handle === 'nw') {
          next.x = resizeState.initial.x + dx;
          next.y = resizeState.initial.y + dy;
          next.width = resizeState.initial.width - dx;
          next.height = resizeState.initial.height - dy;
        }

        if (next.width < 20) {
          if (resizeState.handle === 'sw' || resizeState.handle === 'nw') {
            next.x = resizeState.initial.x + (resizeState.initial.width - 20);
          }
          next.width = 20;
        }

        if (next.height < 20) {
          if (resizeState.handle === 'ne' || resizeState.handle === 'nw') {
            next.y = resizeState.initial.y + (resizeState.initial.height - 20);
          }
          next.height = 20;
        }

        resizeLayer(resizeState.layerId, next);
      }

      if (drawingState) {
        setDrawingState(prev => {
          if (!prev) return prev;
          return { ...prev, points: [...prev.points, [point.x, point.y, 0.5]] };
        });
      }
    };

    const onUp = () => {
      if (drawingState && drawingState.points.length > 1) {
        insertPathLayer(drawingState.points, drawingState.color);
      }
      setResizeState(null);
      setDragState(null);
      setDrawingState(null);
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp, { once: true });

    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
  }, [dragState, drawingState, getWorldPoint, insertPathLayer, resizeLayer, resizeState]);

  useEffect(() => {
    if (!textEditor) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setTextEditor(null);
      }
      if (event.key === 'Enter' && !event.shiftKey) {
        event.preventDefault();
        commitTextEditor();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [commitTextEditor, textEditor]);

  const editorStyle = useMemo(() => {
    if (!textEditor) return null;
    return {
      left: textEditor.x * camera.scale + camera.x,
      top: textEditor.y * camera.scale + camera.y,
      width: Math.max(120, textEditor.width * camera.scale),
      height: Math.max(48, textEditor.height * camera.scale),
      fontSize: Math.max(14, 16 * camera.scale),
    };
  }, [camera, textEditor]);

  return (
    <div className="fixed inset-0 bg-neutral-100">
      <div className="absolute left-4 top-4 z-20 flex items-center gap-2">
        <Link href="/dashboard"><Button variant="outline" size="icon"><ArrowLeft className="h-4 w-4" /></Button></Link>
        <div className="rounded-lg border bg-white px-3 py-2 text-sm font-medium">{boardTitle}</div>
      </div>

      <div className="absolute right-4 top-4 z-20"><UserButton /></div>

      <div className="absolute bottom-4 right-4 top-16 z-20 w-72 overflow-hidden rounded-xl border bg-white shadow-lg">
        <div className="border-b px-4 py-3">
          <div className="text-sm font-semibold">Layers</div>
          <div className="text-xs text-muted-foreground">Select, inspect, resize, or delete objects.</div>
        </div>
        <div className="max-h-[calc(100vh-7rem)] overflow-auto p-2">
          {selectedLayerId && selectedLayer ? (
            <div className="mb-3 rounded-lg border bg-slate-50 p-3">
              <div className="mb-2 flex items-center justify-between gap-2">
                <div>
                  <div className="text-sm font-medium">Selected layer</div>
                  <div className="text-xs text-muted-foreground">{LayerType[selectedLayer.type]}</div>
                </div>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => {
                    deleteLayer(selectedLayerId);
                    setSelectedLayerId(null);
                  }}
                >
                  <Trash2 className="mr-2 h-4 w-4" />
                  Delete
                </Button>
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs text-muted-foreground">
                <div className="rounded-md bg-white px-2 py-1 border">X: {Math.round(selectedLayer.x)}</div>
                <div className="rounded-md bg-white px-2 py-1 border">Y: {Math.round(selectedLayer.y)}</div>
                <div className="rounded-md bg-white px-2 py-1 border">W: {Math.round(selectedLayer.width)}</div>
                <div className="rounded-md bg-white px-2 py-1 border">H: {Math.round(selectedLayer.height)}</div>
              </div>
            </div>
          ) : null}

          <div className="space-y-1">
            {selectedLayerEntries.length === 0 ? (
              <div className="rounded-lg border border-dashed p-4 text-sm text-muted-foreground">No layers yet.</div>
            ) : (
              selectedLayerEntries.map(([id, layer], index) => (
                <button
                  key={id}
                  className={`flex w-full items-center justify-between rounded-lg border px-3 py-2 text-left text-sm transition ${selectedLayerId === id ? 'border-blue-500 bg-blue-50' : 'bg-white hover:bg-slate-50'}`}
                  onClick={() => {
                    setSelectedLayerId(id);
                    setFillColorState(layer.fill);
                  }}
                >
                  <div>
                    <div className="font-medium">Layer {index + 1}</div>
                    <div className="text-xs text-muted-foreground">{LayerType[layer.type]}</div>
                  </div>
                  <div className="text-xs text-muted-foreground">{Math.round(layer.width)}×{Math.round(layer.height)}</div>
                </button>
              ))
            )}
          </div>
        </div>
      </div>

      <div className="absolute left-1/2 top-4 -translate-x-1/2 z-10">
        <Toolbar canvasState={canvasState} setCanvasState={(s: any) => setCanvasState(s)} undo={undo} redo={redo} canUndo={canUndo} canRedo={canRedo} fillColor={fillColor} setFillColor={commitFillColor} />
      </div>

      <div className="absolute inset-0 overflow-auto">
        <div className="relative h-[2000px] w-[2000px] bg-white">
          <svg ref={svgRef} className="absolute inset-0 h-full w-full" onPointerDown={onPointerDown} style={{ touchAction: 'none', userSelect: 'none' }}>
            <defs>
              <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M 40 0 L 0 0 0 40" fill="none" stroke="#e5e5e5" strokeWidth="0.5" /></pattern>
            </defs>

            <g transform={`translate(${camera.x} ${camera.y})`}>
              <g transform={`scale(${camera.scale})`}>
                <rect x={-5000} y={-5000} width={10000} height={10000} fill="url(#grid)" />

                {layers && Array.from(layers.entries()).map(([id, layer]: [string, any]) => {
                  const isSelected = selectedLayerId === id;
                  const strokePath =
                    layer.type === LayerType.Path
                      ? getSvgPathFromStroke(getStroke((layer.points || []).map((p: number[]) => [p[0], p[1], p[2] ?? 0.5])))
                      : '';

                  return (
                    <g
                      key={id}
                      onPointerDown={e => startDrag(id, e)}
                      onDoubleClick={() => openTextEditor(id)}
                      className="cursor-move"
                    >
                      {layer.type === LayerType.Rectangle && (
                        <rect x={layer.x} y={layer.y} width={layer.width} height={layer.height} fill={`rgb(${layer.fill.r}, ${layer.fill.g}, ${layer.fill.b})`} stroke={isSelected ? '#0066ff' : '#ddd'} strokeWidth={isSelected ? 2 : 1} />
                      )}
                      {layer.type === LayerType.Ellipse && (
                        <ellipse cx={layer.x + layer.width / 2} cy={layer.y + layer.height / 2} rx={layer.width / 2} ry={layer.height / 2} fill={`rgb(${layer.fill.r}, ${layer.fill.g}, ${layer.fill.b})`} stroke={isSelected ? '#0066ff' : '#ddd'} strokeWidth={isSelected ? 2 : 1} />
                      )}
                      {layer.type === LayerType.Note && (
                        <g>
                          <rect x={layer.x} y={layer.y} width={layer.width} height={layer.height} rx={12} fill={`rgb(${layer.fill.r}, ${layer.fill.g}, ${layer.fill.b})`} opacity={0.92} stroke={isSelected ? '#0066ff' : '#d9d9d9'} strokeWidth={isSelected ? 2 : 1} />
                          <path d={`M ${layer.x + layer.width - 24} ${layer.y + layer.height} L ${layer.x + layer.width} ${layer.y + layer.height - 24} L ${layer.x + layer.width} ${layer.y + layer.height}`} fill="rgba(255,255,255,0.35)" />
                        </g>
                      )}
                      {layer.type === LayerType.Text && (
                        <g>
                          <rect x={layer.x - 8} y={layer.y - 20} width={Math.max(layer.width, 80)} height={Math.max(layer.height, 40)} rx={8} fill={`rgb(${layer.fill.r}, ${layer.fill.g}, ${layer.fill.b})`} opacity={0.12} stroke={isSelected ? '#0066ff' : '#ddd'} strokeDasharray="4 4" strokeWidth={isSelected ? 2 : 1} />
                          <text x={layer.x} y={layer.y} fontSize={16} fill={`rgb(${layer.fill.r}, ${layer.fill.g}, ${layer.fill.b})`}>{layer.value || 'Double click to edit'}</text>
                        </g>
                      )}
                      {layer.type === LayerType.Path && (
                        <path d={strokePath} transform={`translate(${layer.x} ${layer.y})`} fill={`rgb(${layer.fill.r}, ${layer.fill.g}, ${layer.fill.b})`} stroke={`rgb(${layer.fill.r}, ${layer.fill.g}, ${layer.fill.b})`} strokeLinejoin="round" strokeLinecap="round" />
                      )}
                      {isSelected && layer.type !== LayerType.Path ? (
                        <>
                          <rect x={layer.x - 4} y={layer.y - 4} width={8} height={8} fill="#fff" stroke="#2563eb" onPointerDown={e => startResize(id, 'nw', e)} className="cursor-nwse-resize" />
                          <rect x={layer.x + layer.width - 4} y={layer.y - 4} width={8} height={8} fill="#fff" stroke="#2563eb" onPointerDown={e => startResize(id, 'ne', e)} className="cursor-nesw-resize" />
                          <rect x={layer.x - 4} y={layer.y + layer.height - 4} width={8} height={8} fill="#fff" stroke="#2563eb" onPointerDown={e => startResize(id, 'sw', e)} className="cursor-nesw-resize" />
                          <rect x={layer.x + layer.width - 4} y={layer.y + layer.height - 4} width={8} height={8} fill="#fff" stroke="#2563eb" onPointerDown={e => startResize(id, 'se', e)} className="cursor-nwse-resize" />
                        </>
                      ) : null}
                    </g>
                  );
                })}

                {drawingState && drawingState.points.length > 1 ? (
                  <path
                    d={getSvgPathFromStroke(getStroke(drawingState.points))}
                    fill={`rgb(${drawingState.color.r}, ${drawingState.color.g}, ${drawingState.color.b})`}
                    stroke={`rgb(${drawingState.color.r}, ${drawingState.color.g}, ${drawingState.color.b})`}
                    strokeLinejoin="round"
                    strokeLinecap="round"
                  />
                ) : null}

                {others.map((entry) => {
                  const user = (entry as any)[1] as any;
                  return user?.cursor ? (
                    <g key={`cursor-${user.id}`}>
                      <circle cx={user.cursor.x} cy={user.cursor.y} r={6} fill={user.color} opacity={0.8} pointerEvents="none" />
                    </g>
                  ) : null;
                })}
              </g>
            </g>
          </svg>

          {textEditor && editorStyle ? (
            <div
              className="absolute z-30"
              style={{
                left: editorStyle.left,
                top: editorStyle.top,
                width: editorStyle.width,
                height: editorStyle.height,
              }}
            >
              <textarea
                autoFocus
                value={textEditor.value}
                onChange={event => setTextEditor(prev => prev ? { ...prev, value: event.target.value } : prev)}
                onBlur={commitTextEditor}
                className="h-full w-full resize-none rounded-md border border-blue-500 bg-white/95 px-2 py-1 text-sm shadow-lg outline-none"
                style={{ fontSize: editorStyle.fontSize }}
                placeholder="Type text here"
              />
            </div>
          ) : null}
        </div>
      </div>

      <div className="absolute bottom-4 left-4 flex items-center gap-2 z-10">
        <div className="flex items-center gap-1 rounded-md border bg-white px-2 py-1 shadow-sm">
          <Button size="icon" variant="ghost" onClick={zoomOut} title="Zoom out"><Minus className="h-3 w-3" /></Button>
          <span className="min-w-14 text-center text-xs font-medium text-muted-foreground">{Math.round(camera.scale * 100)}%</span>
          <Button size="icon" variant="ghost" onClick={zoomIn} title="Zoom in"><Plus className="h-3 w-3" /></Button>
          <Button size="icon" variant="ghost" onClick={resetZoom} title="Reset zoom"><RotateCcw className="h-3 w-3" /></Button>
        </div>
      </div>
    </div>
  );
}
