'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Newspaper, LayoutDashboard, Settings } from 'lucide-react';
import {
  SidebarContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
} from '@/components/ui/sidebar';
import { Separator } from '@/components/ui/separator';
import { UserNav } from './UserNav';
import { useSidebar } from '@/components/ui/sidebar';

const Logo = () => {
  const { state } = useSidebar();
  return (
    <Link href="/" className="flex items-center gap-2">
      <Newspaper className="h-7 w-7 text-primary" />
      {state === 'expanded' && (
        <span className="font-headline text-xl font-bold text-primary">
          Briefly<span className="text-foreground">.ai</span>
        </span>
      )}
    </Link>
  );
};

export function SidebarNav() {
  const pathname = usePathname();

  return (
    <>
      <SidebarHeader className="p-4">
        <Logo />
      </SidebarHeader>
      <Separator />
      <SidebarContent className="p-2">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              asChild
              isActive={pathname === '/dashboard'}
              tooltip={{ children: 'Dashboard' }}
            >
              <Link href="/dashboard">
                <LayoutDashboard />
                <span>Dashboard</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton
              asChild
              isActive={pathname.startsWith('/dashboard/settings')}
              tooltip={{ children: 'Settings' }}
            >
              <Link href="/dashboard/settings">
                <Settings />
                <span>Settings</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarContent>
      <Separator />
      <SidebarFooter className="p-2">
        <div className="hidden md:block">
          <UserNav />
        </div>
      </SidebarFooter>
    </>
  );
}
