'use client';

import { BoardGrid } from '@/components/board-grid';
import { NewBoardDialog } from '@/components/new-board-dialog';
import { Button } from '@/components/ui/button';
import { api } from '@/convex/_generated/api';
import { useOrganization } from '@clerk/nextjs';
import { useQuery } from 'convex/react';
import { Grid, List, Plus } from 'lucide-react';
import { useState } from 'react';

export default function DashboardPage() {
  const { organization, isLoaded } = useOrganization();
  const [view, setView] = useState<'grid' | 'list'>('grid');

  const boards = useQuery(
    api.boards.get,
    organization?.id ? { orgId: organization.id } : 'skip'
  );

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
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Team boards</h1>
            <p className="text-sm text-muted-foreground mt-1">
              {boards?.length || 0} board{boards?.length !== 1 ? 's' : ''}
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
      </div>

      <div className="p-6">
        {!boards ? (
          <div className="flex h-96 items-center justify-center">
            <div className="text-center">
              <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent mx-auto" />
              <p className="text-sm text-muted-foreground mt-2">
                Loading boards...
              </p>
            </div>
          </div>
        ) : (
          <BoardGrid boards={boards} />
        )}
      </div>
    </div>
  );
}
