"use client"

import Link from "next/link"
import Image from "next/image"
import { usePathname } from "next/navigation"
import {
  Home,
  LayoutDashboard,
  Map,
  Settings,
  Users,
  FileText,
  BarChart3,
  ChevronRight,
  GitPullRequestCreateArrow,
  FileCheck,
  Library,
  HelpCircle,
  Briefcase,
  UserPlus,
  ShieldCheck,
  Lock,
  UserCircle,
  CircleDollarSign,
  Signature,
  CalendarClock,
  Percent,
} from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/contexts/auth-context"
import { Separator } from "@/components/ui/separator"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Badge } from "@/components/ui/badge"
import { useMediaQuery } from "@/hooks/use-media-query"
import type { Permission } from "@/types/User"

interface MainNavProps {
  className?: string
}

export function MainNav({ className }: MainNavProps) {
  const isMobile = useMediaQuery("(max-width: 1024px)")
  if (isMobile) return null

  const pathname = usePathname()
  const { user } = useAuth()

  if (!user) return null

  // Safe helper: always treat permissions as an array
  const hasActivePermission = (permission: string | string[]) => {
    if (!user || !user.permissions) return false;
  
    if (Array.isArray(permission)) {
      return permission.some(
        perm => !!user.permissions[perm as Permission]
      );
    }
  
    return !!user.permissions[permission as Permission];
  };  

  const navItems = [
    {
      title: "Dashboard",
      href: "/",
      icon: <LayoutDashboard className="h-5 w-5" />,
      active: pathname === "/",
      visible: hasActivePermission("view_dashboard"),
      group: "main",
    },
    {
      title: "Sites",
      href: "/sites",
      icon: <Map className="h-5 w-5" />,
      active: pathname === "/sites" || pathname.startsWith("/sites/"),
      visible: hasActivePermission(["view_all_sites", "view_assigned_sites"]),
      group: "main",
    },
    {
      title: "Property Management",
      href: "/property-management",
      icon: <Home className="h-5 w-5" />,
      active: pathname === "/property-management" || pathname.startsWith("/property-management/"),
      visible: hasActivePermission("manage_sites"),
      group: "main",
    },
    {
      title: "Agreements",
      href: "/agreements",
      icon: <FileCheck className="h-5 w-5" />,
      active: pathname === "/agreements" || pathname.startsWith("/agreements/"),
      visible: hasActivePermission(["view_all_agreements", "view_assigned_agreements"]),
      group: "main",
    },
    {
      title: "Deed Process",
      href: "/deed",
      icon: <CalendarClock className="h-5 w-5" />,
      active: pathname === "/deed" || pathname.startsWith("/deed/"),
      visible: hasActivePermission(["view_all_sites", "view_assigned_sites"]),
      group: "main",
    },
    {
      title: "Payments",
      href: "/payments",
      icon: <CircleDollarSign className="h-5 w-5" />,
      active: pathname === "/payments" || pathname.startsWith("/payments/"),
      visible: hasActivePermission(["view_all_sites", "view_assigned_sites"]),
      group: "main",
    },
    {
      title: "Cost Management",
      href: "/cost",
      icon: <Library className="h-5 w-5" />,
      active: pathname === "/cost",
      visible: hasActivePermission("view_dashboard"),
      group: "main",
    },
    {
      title: "Team Assignment",
      href: "/manage-sites",
      icon: <UserPlus className="h-5 w-5" />,
      active: pathname === "/manage-sites" || pathname.startsWith("/manage-sites/"),
      visible: hasActivePermission("assign_teams"),
      group: "sales",
      highlight: true,
    },
    {
      title: "Team Management",
      href: "/team-management",
      icon: <Briefcase className="h-5 w-5" />,
      active: pathname === "/team-management",
      visible: hasActivePermission("manage_teams"),
      group: "sales",
    },
    {
      title: "Discount Management",
      href: "/discounts",
      icon: <Percent className="h-5 w-5" />,
      active: pathname === "/discounts",
      visible: hasActivePermission("manage_teams"),
      group: "sales",
    },
    {
      title: "Sales Performance",
      href: "/sales-performance",
      icon: <BarChart3 className="h-5 w-5" />,
      active: pathname === "/sales-performance",
      visible: hasActivePermission(["view_team_reports", "view_personal_reports"]),
      group: "analytics",
      disabled: true,
    },
    {
      title: "Reports",
      href: "/reports",
      icon: <FileText className="h-5 w-5" />,
      active: pathname === "/reports",
      visible: hasActivePermission("view_reports"),
      group: "analytics",
    },
    {
      title: "Request Commission",
      href: "/request-commissions",
      icon: <GitPullRequestCreateArrow className="h-5 w-5" />,
      active: pathname === "/request-commissions",
      visible: hasActivePermission("view_reports"),
      group: "sales",
    },
    {
      title: "Commission Requests",
      href: "/commission-requests",
      icon: <Signature className="h-5 w-5" />,
      active: pathname === "/commission-requests",
      visible: hasActivePermission("view_reports"),
      group: "sales",
    },
    {
      title: "User Management",
      href: "/users",
      icon: <Users className="h-5 w-5" />,
      active: pathname === "/users",
      visible: hasActivePermission("manage_users"),
      group: "admin",
    },
    {
      title: "Client Management",
      href: "/clients",
      icon: <UserCircle className="h-5 w-5" />,
      active: pathname === "/clients" || pathname.startsWith("/clients/"),
      visible: hasActivePermission("view_clients"),
      group: "main",
    },
    {
      title: "Role Management",
      href: "/roles",
      icon: <ShieldCheck className="h-5 w-5" />,
      active: pathname === "/roles",
      visible: hasActivePermission("assign_roles"),
      group: "admin",
      disabled: true,
    },
    {
      title: "System Security",
      href: "/security",
      icon: <Lock className="h-5 w-5" />,
      active: pathname === "/security",
      visible: hasActivePermission("system_configuration"),
      group: "admin",
      disabled: true,
    },
    {
      title: "Settings",
      href: "/settings",
      icon: <Settings className="h-5 w-5" />,
      active: pathname === "/settings",
      visible: hasActivePermission("view_settings"),
      group: "admin",
      alwaysShow: true,
    },
    {
      title: "Help & Support",
      href: "/help",
      icon: <HelpCircle className="h-5 w-5" />,
      active: pathname === "/help",
      visible: true,
      group: "support",
      disabled: true,
    },
  ]

  const visibleNavItems = navItems.filter(item => item.visible || item.alwaysShow)

  const groupedNavItems = visibleNavItems.reduce((acc, item) => {
    if (!acc[item.group]) acc[item.group] = []
    acc[item.group].push(item)
    return acc
  }, {} as Record<string, typeof navItems>)

// Group labels
  const groupLabels: Record<string, string> = {
    main: "Main Navigation",
    sales: "Sales Management",
    analytics: "Analytics & Reporting",
    admin: "Administration",
    support: "Support",
  }

// Role badge color mapping
  const roleBadgeColors: Record<string, string> = {
    super_admin: "bg-red-100 text-red-800 border-red-200",
    admin: "bg-orange-100 text-orange-800 border-orange-200",
    sales_manager: "bg-blue-100 text-blue-800 border-blue-200",
    assistant_sales_manager: "bg-green-100 text-green-800 border-green-200",
    sales_executive: "bg-purple-100 text-purple-800 border-purple-200",
  }

// Role display names
  const roleDisplayNames: Record<string, string> = {
    super_admin: "Super Admin",
    admin: "Admin",
    sales_manager: "Sales Manager",
    assistant_sales_manager: "Asst. Manager",
    sales_executive: "Sales Executive",
  }

  if (!user) return null

  return (
    <div className={cn("flex h-screen w-64 flex-col border-r bg-background shadow-sm overflow-hidden", className)}>
      <div className="flex h-16 items-center border-b px-6">
{/* <Layers className="mr-2 h-6 w-6 text-primary" /> */}
        <Image
          src="/logo.png"
          alt="Seven Seas Lands"
          width={35}
          height={35}
          className="mr-2 h-7 w-7 rounded-full"
        />
        <span className="font-semibold">Sevenseas Admin</span>
      </div>

      <div className="border-b px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="relative h-10 w-10 overflow-hidden rounded-full bg-muted">
            {user.avatar && (
              <img src={user.avatar || "/placeholder.svg"} alt={user.name} className="h-full w-full object-cover" />
            )}
          </div>
          <div className="flex-1 overflow-hidden">
            <p className="truncate text-sm font-medium">{user.name}</p>
            <p className="truncate text-xs text-muted-foreground">{user.email}</p>
          </div>
        </div>
        <div className="mt-2">
          <Badge variant="outline" className={cn("w-full justify-center", roleBadgeColors[user.role])}>
            {roleDisplayNames[user.role]}
          </Badge>
        </div>
      </div>

      <ScrollArea className="flex-1 px-2 overflow-y-auto">
        <nav className="grid gap-1 p-2">
          {Object.entries(groupedNavItems).map(([group, items], groupIndex) => (
            <div key={group} className="mb-4">
              {groupIndex > 0 && <Separator className="my-4" />}
              <div className="mb-2 px-3">
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  {groupLabels[group]}
                </p>
              </div>
              <div className="grid gap-1">
                {items.map(item => (
                  <Button
                    key={item.href}
                    variant={item.active ? "secondary" : "ghost"}
                    className={cn(
                      "justify-start h-10 px-3 py-6",
                      item.active
                        ? "bg-primary/10 text-primary font-medium"
                        : "text-muted-foreground hover:text-foreground hover:bg-muted/50",
                      item.highlight && !item.active && "text-foreground font-semibold"
                    )}
                    asChild
                  >
                    <Link href={item.href}>
                      <div className="flex items-center gap-2">
                        {item.icon}
                        <span>{item.title}</span>
                        {item.disabled && <ChevronRight className="ml-auto h-4 w-4 text-muted-foreground" />}
                      </div>
                    </Link>
                  </Button>
                ))}
              </div>
            </div>
          ))}
        </nav>
      </ScrollArea>
<div className="border-t p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <span className="text-xs text-muted-foreground">Admin Protal</span>
          </div>
          <Badge variant="outline" className="text-xs bg-primary/5 text-primary">
            v1.2.0
          </Badge>
        </div>
      </div>
    </div>
  )
}
