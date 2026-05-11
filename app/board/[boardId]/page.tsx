import { Canvas } from '@/components/canvas/canvas';
import { Room } from '@/components/room';
import { api } from '@/convex/_generated/api';
import { Id } from '@/convex/_generated/dataModel';
import { fetchQuery } from 'convex/nextjs';

interface BoardIdPageProps {
  params: Promise<{
    boardId: string;
  }>;
}

export default async function BoardIdPage({ params }: BoardIdPageProps) {
  const { boardId } = await params;

  // Fetch board data to get the title
  let boardTitle = 'Board';
  try {
    const board = await fetchQuery(api.boards.getBoard, {
      id: boardId as Id<'boards'>,
    });
    boardTitle = board?.title || 'Board';
  } catch (error) {
    console.error('Failed to fetch board:', error);
  }

  return (
    <Room
      roomId={boardId}
      fallback={
        <div className="flex h-screen items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
        </div>
      }
    >
      <Canvas boardId={boardId} boardTitle={boardTitle} />
    </Room>
  );
}
