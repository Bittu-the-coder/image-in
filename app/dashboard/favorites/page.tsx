'use client';

import { BoardGrid } from '@/components/board-grid';
import { NewBoardDialog } from '@/components/new-board-dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { api } from '@/convex/_generated/api';
import { useOrganization } from '@clerk/nextjs';
import { useQuery } from 'convex/react';
import { Grid, List, Plus, Search, Star, X } from 'lucide-react';
import { useMemo, useState } from 'react';

export default function FavoritesPage() {
  const { organization, isLoaded } = useOrganization();
  const [view, setView] = useState<'grid' | 'list'>('grid');
  const [searchQuery, setSearchQuery] = useState('');

  const boards = useQuery(
    api.boards.get,
    organization?.id ? { orgId: organization.id, favorites: true } : 'skip'
  );

  // Filter boards based on search query
  const filteredBoards = useMemo(() => {
    if (!boards) return [];
    if (!searchQuery) return boards;

    return boards.filter(board =>
      board.title.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [boards, searchQuery]);

  if (!isLoaded) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  if (!organization) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold">Select an organization</h2>
          <p className="text-muted-foreground mt-2">
            Choose an organization from the sidebar to get started
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full">
      <div className="border-b bg-white px-6 py-4">
        <div className="flex items-center justify-between mb-4">
          <div>
            <div className="flex items-center gap-2">
              <Star className="h-5 w-5 text-yellow-500 fill-yellow-500" />
              <h1 className="text-2xl font-bold">Favorite boards</h1>
            </div>
            <p className="text-sm text-muted-foreground mt-1">
              {filteredBoards?.length || 0} of {boards?.length || 0} favorite
              board
              {boards?.length !== 1 ? 's' : ''}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1 rounded-md border p-1">
              <Button
                variant={view === 'grid' ? 'secondary' : 'ghost'}
                size="icon"
                className="h-8 w-8"
                onClick={() => setView('grid')}
              >
                <Grid className="h-4 w-4" />
              </Button>
              <Button
                variant={view === 'list' ? 'secondary' : 'ghost'}
                size="icon"
                className="h-8 w-8"
                onClick={() => setView('list')}
              >
                <List className="h-4 w-4" />
              </Button>
            </div>
            <NewBoardDialog orgId={organization.id}>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                New Board
              </Button>
            </NewBoardDialog>
          </div>
        </div>

        {/* Search bar */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search favorites..."
            className="pl-10 pr-8"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      <div className="p-6">
        {!boards ? (
          <div className="flex h-96 items-center justify-center">
            <div className="text-center">
              <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent mx-auto" />
              <p className="text-sm text-muted-foreground mt-2">
                Loading favorites...
              </p>
            </div>
          </div>
        ) : filteredBoards.length === 0 && searchQuery ? (
          <div className="flex h-96 items-center justify-center">
            <div className="text-center">
              <Search className="h-12 w-12 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-semibold">No boards found</h3>
              <p className="text-sm text-muted-foreground mt-2">
                Try searching with different keywords
              </p>
            </div>
          </div>
        ) : filteredBoards.length === 0 ? (
          <div className="flex h-96 items-center justify-center">
            <div className="text-center">
              <Star className="h-12 w-12 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-semibold">No favorite boards yet</h3>
              <p className="text-sm text-muted-foreground mt-2">
                Star your favorite boards to see them here
              </p>
            </div>
          </div>
        ) : (
          <BoardGrid boards={filteredBoards} />
        )}
      </div>
    </div>
  );
}
