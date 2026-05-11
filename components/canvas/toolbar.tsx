'use client';

import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { CanvasMode, Color, LayerType } from '@/types/canvas';
import {
  Circle,
  MousePointer2,
  Palette,
  Pencil,
  Redo2,
  Square,
  StickyNote,
  Type,
  Undo2,
} from 'lucide-react';

interface ToolbarProps {
  canvasState: any;
  setCanvasState: (state: any) => void;
  undo: () => void;
  redo: () => void;
  canUndo: boolean;
  canRedo: boolean;
  fillColor: Color;
  setFillColor: (color: Color) => void;
  selectedLayer?: any;
  onColorClick?: () => void;
}

export function Toolbar({
  canvasState,
  setCanvasState,
  undo,
  redo,
  canUndo,
  canRedo,
  fillColor,
  setFillColor,
  onColorClick,
}: ToolbarProps) {
  const colorPresets = [
    { r: 252, g: 142, b: 42 }, // Orange
    { r: 255, g: 0, b: 0 }, // Red
    { r: 0, g: 0, b: 255 }, // Blue
    { r: 0, g: 128, b: 0 }, // Green
    { r: 128, g: 0, b: 128 }, // Purple
    { r: 255, g: 255, b: 0 }, // Yellow
    { r: 0, g: 0, b: 0 }, // Black
    { r: 255, g: 255, b: 255 }, // White
  ];

  return (
    <div className="flex items-center gap-2 rounded-lg border bg-white p-2 shadow-md">
      <Button
        variant={canvasState.mode === CanvasMode.None ? 'secondary' : 'ghost'}
        size="icon"
        title="Select (Esc)"
        onClick={() => setCanvasState({ mode: CanvasMode.None })}
      >
        <MousePointer2 className="h-4 w-4" />
      </Button>

      <Separator orientation="vertical" className="h-6" />

      <Button
        variant={
          canvasState.mode === CanvasMode.Inserting &&
          canvasState.layerType === LayerType.Rectangle
            ? 'secondary'
            : 'ghost'
        }
        size="icon"
        title="Rectangle"
        onClick={() =>
          setCanvasState({
            mode: CanvasMode.Inserting,
            layerType: LayerType.Rectangle,
          })
        }
      >
        <Square className="h-4 w-4" />
      </Button>

      <Button
        variant={
          canvasState.mode === CanvasMode.Inserting &&
          canvasState.layerType === LayerType.Ellipse
            ? 'secondary'
            : 'ghost'
        }
        size="icon"
        title="Circle/Ellipse"
        onClick={() =>
          setCanvasState({
            mode: CanvasMode.Inserting,
            layerType: LayerType.Ellipse,
          })
        }
      >
        <Circle className="h-4 w-4" />
      </Button>

      <Button
        variant={
          canvasState.mode === CanvasMode.Inserting &&
          canvasState.layerType === LayerType.Text
            ? 'secondary'
            : 'ghost'
        }
        size="icon"
        title="Text"
        onClick={() =>
          setCanvasState({
            mode: CanvasMode.Inserting,
            layerType: LayerType.Text,
          })
        }
      >
        <Type className="h-4 w-4" />
      </Button>

      <Button
        variant={
          canvasState.mode === CanvasMode.Inserting &&
          canvasState.layerType === LayerType.Note
            ? 'secondary'
            : 'ghost'
        }
        size="icon"
        title="Sticky Note"
        onClick={() =>
          setCanvasState({
            mode: CanvasMode.Inserting,
            layerType: LayerType.Note,
          })
        }
      >
        <StickyNote className="h-4 w-4" />
      </Button>

      <Button
        variant={canvasState.mode === CanvasMode.Pencil ? 'secondary' : 'ghost'}
        size="icon"
        title="Freehand Drawing"
        onClick={() => setCanvasState({ mode: CanvasMode.Pencil })}
      >
        <Pencil className="h-4 w-4" />
      </Button>

      <Separator orientation="vertical" className="h-6" />

      {/* Color Picker */}
      <div className="flex items-center gap-1 pl-1">
        <Button
          variant="ghost"
          size="icon"
          className="h-7 w-7"
          onClick={onColorClick}
          title="Pick color"
        >
          <Palette className="h-3 w-3" />
        </Button>
        <div
          className="w-6 h-6 rounded border border-gray-300 cursor-pointer hover:border-gray-400"
          style={{
            backgroundColor: `rgb(${fillColor.r}, ${fillColor.g}, ${fillColor.b})`,
          }}
          onClick={onColorClick}
          title="Current color"
        />
        <div className="flex gap-1 ml-1">
          {colorPresets.slice(0, 4).map((color, idx) => (
            <button
              key={idx}
              className="w-4 h-4 rounded border border-gray-200 hover:border-gray-400 transition-all"
              style={{
                backgroundColor: `rgb(${color.r}, ${color.g}, ${color.b})`,
              }}
              onClick={() => setFillColor(color)}
              title={`Color ${idx + 1}`}
            />
          ))}
        </div>
      </div>

      <Separator orientation="vertical" className="h-6" />

      <Button
        variant="ghost"
        size="icon"
        onClick={undo}
        disabled={!canUndo}
        title="Undo (Ctrl+Z)"
      >
        <Undo2 className="h-4 w-4" />
      </Button>

      <Button
        variant="ghost"
        size="icon"
        onClick={redo}
        disabled={!canRedo}
        title="Redo (Ctrl+Shift+Z)"
      >
        <Redo2 className="h-4 w-4" />
      </Button>
    </div>
  );
}
