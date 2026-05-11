'use client';

import { Id } from '@/convex/_generated/dataModel';
import { BoardCard } from './board-card';

interface Board {
  _id: Id<'boards'>;
  title: string;
  authorName: string;
  createdAt: number;
  orgId: string;
  isFavorite: boolean;
}

interface BoardGridProps {
  boards: Board[];
}

export function BoardGrid({ boards }: BoardGridProps) {
  if (boards.length === 0) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="text-center">
          <h3 className="text-lg font-semibold">No boards found</h3>
          <p className="text-sm text-muted-foreground mt-1">
            Create your first board to get started
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
      {boards.map(board => (
        <BoardCard
          key={board._id}
          id={board._id}
          title={board.title}
          authorName={board.authorName}
          createdAt={board.createdAt}
          orgId={board.orgId}
          isFavorite={board.isFavorite}
        />
      ))}
    </div>
  );
}
