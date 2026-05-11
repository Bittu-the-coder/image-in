'use client';

import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { api } from '@/convex/_generated/api';
import { Id } from '@/convex/_generated/dataModel';
import { useMutation } from 'convex/react';
import { formatDistanceToNow } from 'date-fns';
import { Copy, MoreHorizontal, Pencil, Star, Trash } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { toast } from 'sonner';

interface BoardCardProps {
  id: Id<'boards'>;
  title: string;
  authorName: string;
  createdAt: number;
  orgId: string;
  isFavorite: boolean;
}

export function BoardCard({
  id,
  title,
  authorName,
  createdAt,
  orgId,
  isFavorite,
}: BoardCardProps) {
  const [isLoading, setIsLoading] = useState(false);
  const toggleFavorite = useMutation(api.boards.toggleFavorite);
  const deleteBoard = useMutation(api.boards.remove);

  const handleToggleFavorite = async () => {
    try {
      setIsLoading(true);
      await toggleFavorite({ boardId: id, orgId });
      toast.success(
        isFavorite ? 'Removed from favorites' : 'Added to favorites'
      );
    } catch (error) {
      toast.error('Failed to update favorite');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async () => {
    try {
      setIsLoading(true);
      await deleteBoard({ id });
      toast.success('Board deleted');
    } catch (error) {
      toast.error('Failed to delete board');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="group relative aspect-[4/3] overflow-hidden rounded-lg border bg-white shadow-sm transition-all hover:shadow-md">
      <Link href={`/board/${id}`} className="block h-full">
        <div className="flex h-full flex-col p-4">
          <div className="flex-1">
            <div className="flex items-center justify-center h-full bg-gradient-to-br from-blue-50 to-indigo-50 rounded-md">
              <span className="text-4xl font-bold text-blue-600/20">
                {title.charAt(0).toUpperCase()}
              </span>
            </div>
          </div>
          <div className="mt-3">
            <h3 className="truncate font-semibold text-sm">{title}</h3>
            <p className="text-xs text-muted-foreground mt-1">
              By {authorName} ·{' '}
              {formatDistanceToNow(createdAt, { addSuffix: true })}
            </p>
          </div>
        </div>
      </Link>

      <div className="absolute right-2 top-2 opacity-0 group-hover:opacity-100 transition-opacity">
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8"
          onClick={handleToggleFavorite}
          disabled={isLoading}
        >
          <Star
            className={`h-4 w-4 ${
              isFavorite ? 'fill-yellow-400 text-yellow-400' : ''
            }`}
          />
        </Button>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-8 w-8">
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem>
              <Pencil className="mr-2 h-4 w-4" />
              Rename
            </DropdownMenuItem>
            <DropdownMenuItem>
              <Copy className="mr-2 h-4 w-4" />
              Duplicate
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={handleDelete}
              className="text-red-600 focus:text-red-600"
            >
              <Trash className="mr-2 h-4 w-4" />
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}
