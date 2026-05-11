'use client';

import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { cn } from '@/lib/utils';
import { OrganizationSwitcher } from '@clerk/nextjs';
import {
  ChevronLeft,
  LayoutDashboard,
  Plus,
  Settings,
  Star,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';

export function Sidebar() {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const routes = [
    {
      label: 'Boards',
      icon: LayoutDashboard,
      href: '/dashboard',
      active: pathname === '/dashboard',
    },
    {
      label: 'Favorites',
      icon: Star,
      href: '/dashboard/favorites',
      active: pathname === '/dashboard/favorites',
    },
    {
      label: 'Settings',
      icon: Settings,
      href: '/dashboard/settings',
      active: pathname === '/dashboard/settings',
    },
  ];

  return (
    <aside
      className={cn(
        'flex h-full flex-col border-r bg-white transition-all duration-300',
        collapsed ? 'w-16' : 'w-64'
      )}
    >
      <div className="flex h-16 items-center justify-between px-4">
        {!collapsed && (
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600">
              <span className="text-sm font-bold text-white">W</span>
            </div>
            <span className="text-lg font-semibold">Workspace</span>
          </div>
        )}
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setCollapsed(!collapsed)}
          className="h-8 w-8"
        >
          <ChevronLeft
            className={cn(
              'h-4 w-4 transition-transform',
              collapsed && 'rotate-180'
            )}
          />
        </Button>
      </div>

      <Separator />

      <div className="flex-1 overflow-auto p-3">
        <div className={cn('mb-4', collapsed && 'flex justify-center')}>
          <OrganizationSwitcher
            hidePersonal
            appearance={{
              elements: {
                rootBox: {
                  display: 'flex',
                  justifyContent: collapsed ? 'center' : 'flex-start',
                  width: '100%',
                },
                organizationSwitcherTrigger: collapsed
                  ? {
                      padding: '6px',
                      width: '40px',
                      height: '40px',
                      justifyContent: 'center',
                    }
                  : {
                      padding: '6px',
                      width: '100%',
                    },
              },
            }}
          />
        </div>

        <div className="space-y-1">
          {routes.map(route => (
            <Link key={route.href} href={route.href}>
              <Button
                variant={route.active ? 'secondary' : 'ghost'}
                className={cn(
                  'w-full justify-start',
                  collapsed && 'justify-center px-2'
                )}
              >
                <route.icon className={cn('h-4 w-4', !collapsed && 'mr-2')} />
                {!collapsed && <span>{route.label}</span>}
              </Button>
            </Link>
          ))}
        </div>

        <Separator className="my-4" />

        {!collapsed && (
          <div>
            <div className="mb-2 px-2 text-xs font-semibold text-muted-foreground">
              RECENT BOARDS
            </div>
            <div className="space-y-1">
              <Button
                variant="ghost"
                className="w-full justify-start"
                size="sm"
              >
                <div className="mr-2 h-4 w-4 rounded bg-blue-500" />
                <span className="truncate">Project Alpha</span>
              </Button>
              <Button
                variant="ghost"
                className="w-full justify-start"
                size="sm"
              >
                <div className="mr-2 h-4 w-4 rounded bg-green-500" />
                <span className="truncate">Design System</span>
              </Button>
            </div>
          </div>
        )}
      </div>

      <div className="border-t p-3">
        <Button className={cn('w-full', collapsed && 'px-2')} variant="default">
          <Plus className={cn('h-4 w-4', !collapsed && 'mr-2')} />
          {!collapsed && 'New Board'}
        </Button>
      </div>
    </aside>
  );
}
