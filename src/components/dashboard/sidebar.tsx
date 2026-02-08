
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Sidebar,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarMenuSkeleton,
} from "@/components/ui/sidebar";
import { AppLogo } from "@/components/icons";
import { useAuth } from "@/lib/auth";
import { LayoutDashboard, Users, Building, Megaphone, Settings } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

const getNavItems = (role: string | undefined) => {
  switch (role) {
    case "admin":
      return [
        { href: "/dashboard/admin", label: "Dashboard", icon: LayoutDashboard },
        { href: "/dashboard/admin/departments", label: "Departments", icon: Building },
        // { href: "/dashboard/admin/users", label: "Users", icon: Users },
      ];
    case "hod":
      return [
        { href: "/dashboard/department", label: "Dashboard", icon: LayoutDashboard },
        // { href: "/dashboard/department/employees", label: "Employees", icon: Users },
        // { href: "/dashboard/department/requests", label: "Requests", icon: UserPlus },
      ];
    case "employee":
       return [
        { href: "/dashboard/department", label: "Dashboard", icon: LayoutDashboard },
      ];
    case "citizen":
      return [
        { href: "/dashboard/citizen", label: "My Dashboard", icon: LayoutDashboard },
      ];
    default:
      return [];
  }
};

export default function DashboardSidebar() {
  const { user, isAuthLoaded } = useAuth();
  const pathname = usePathname();
  
  if (!isAuthLoaded) {
    return (
        <Sidebar>
            <SidebarHeader>
                 <Skeleton className="h-7 w-32" />
            </SidebarHeader>
            <SidebarMenu>
                <SidebarMenuSkeleton showIcon />
                <SidebarMenuSkeleton showIcon />
                <SidebarMenuSkeleton showIcon />
            </SidebarMenu>
        </Sidebar>
    );
  }

  const navItems = getNavItems(user?.role);

  return (
    <Sidebar>
      <SidebarHeader>
        <Link
          href="/dashboard"
          className="flex items-center gap-2 font-semibold text-primary"
        >
          <AppLogo className="h-6 w-6" />
          <span className="text-lg">e-Gov Hub</span>
        </Link>
      </SidebarHeader>
      <SidebarMenu>
        {navItems.map((item) => (
          <SidebarMenuItem key={item.href}>
            <SidebarMenuButton
              asChild
              isActive={pathname === item.href}
              tooltip={item.label}
            >
              <Link href={item.href}>
                <item.icon />
                <span>{item.label}</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        ))}
        <SidebarMenuItem>
             <SidebarMenuButton
              asChild
              isActive={pathname === '/dashboard/settings'}
              tooltip="Settings"
            >
              <Link href="/dashboard/settings">
                <Settings />
                <span>Settings</span>
              </Link>
            </SidebarMenuButton>
        </SidebarMenuItem>
      </SidebarMenu>
    </Sidebar>
  );
}
