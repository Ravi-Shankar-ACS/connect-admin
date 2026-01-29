"use client"

import { useState } from "react"
import { usePathname } from "next/navigation"
import Link from "next/link"
import {
  LayoutDashboard,
  Users,
  ShieldCheck,
  Lock,
  Building2,
  Settings,
  PackageOpen,
  Radio,
  MessageSquare,
  Cpu,
  ChevronLeft,
  ChevronRight,
  Package,
  Layers,
  DoorOpen,
} from "lucide-react"
import { cn } from "@/lib/utils"

const navigationGroups = [
  {
    label: "Overview",
    items: [{ title: "Dashboard", href: "/", icon: LayoutDashboard }],
  },
  {
    label: "Administration",
    items: [
      { title: "Users", href: "/users", icon: Users },
      { title: "Roles", href: "/roles", icon: ShieldCheck },
      { title: "Permissions", href: "/permissions", icon: Lock },
    ],
  },
  {
    label: "Infrastructure",
    items: [
      { title: "Projects", href: "/projects", icon: Building2 },
      { title: "Spaces", href: "/spaces", icon: Layers },
      { title: "Rooms", href: "/rooms", icon: DoorOpen },
    ],
  },
  {
    label: "Configuration",
    items: [
      { title: "Vendors", href: "/vendors", icon: Building2 },
      { title: "Parameters", href: "/parameters", icon: Settings },
      { title: "Item Types", href: "/item-types", icon: PackageOpen },
      { title: "Items", href: "/item", icon: Package },
      { title: "Comm Policies", href: "/comm-policies", icon: Radio },
      { title: "Msg Policies", href: "/msg-policies", icon: MessageSquare },
    ],
  },
  {
    label: "Devices",
    items: [
      { title: "All Devices", href: "/devices", icon: Cpu },
      { title: "Bulk Onboarding", href: "/devices/bulk", icon: PackageOpen },
    ],
  },
]

export function AppSidebar() {
  const pathname = usePathname()
  const [collapsed, setCollapsed] = useState(false)

  return (
    <aside
      className={cn(
        "fixed left-0 top-0 z-40 h-screen border-r border-sidebar-border bg-sidebar transition-all duration-200",
        collapsed ? "w-16" : "w-64",
      )}
    >
      {/* Header / Logo */}
      <div className="flex h-16 items-center justify-between border-b border-sidebar-border px-4">
        <div className="flex items-center gap-3 overflow-hidden">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-green-500 to-emerald-600 shadow-sm shrink-0">
            <ShieldCheck className="h-4 w-4 text-white" />
          </div>

          {!collapsed && (
            <span className="text-base font-semibold whitespace-nowrap">
              Connect Admin
            </span>
          )}
        </div>

        <button
          onClick={() => setCollapsed((v) => !v)}
          className="rounded-md p-1.5 text-muted-foreground hover:bg-sidebar-accent hover:text-foreground"
          aria-label="Toggle sidebar"
        >
          {collapsed ? (
            <ChevronRight className="h-4 w-4" />
          ) : (
            <ChevronLeft className="h-4 w-4" />
          )}
        </button>
      </div>

      {/* Navigation */}
      <nav className="scrollbar-sidebar scroll-smooth-fast flex h-[calc(100vh-4rem)] flex-col gap-3 overflow-y-auto p-3">
        {navigationGroups.map((group) => (
          <div key={group.label}>
            {/* Group label */}
            {!collapsed && (
              <div className="px-2 pb-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                {group.label}
              </div>
            )}

            {/* Items */}
            <div className="space-y-1">
              {group.items.map((item) => {
                const Icon = item.icon
                const isActive = pathname === item.href

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "group relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors",
                      isActive
                        ? "bg-gradient-to-r from-green-50 to-emerald-50 text-green-700 border border-green-200"
                        : "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground",
                    )}
                  >
                    <Icon className="h-4 w-4 shrink-0" />

                    {!collapsed && (
                      <span className="whitespace-nowrap">
                        {item.title}
                      </span>
                    )}

                    {/* Tooltip when collapsed */}
                    {collapsed && (
                      <span className="pointer-events-none absolute left-full ml-2 rounded bg-gray-900 px-2 py-1 text-xs text-white opacity-0 shadow-md transition-opacity group-hover:opacity-100">
                        {item.title}
                      </span>
                    )}
                  </Link>
                )
              })}
            </div>
          </div>
        ))}
      </nav>
    </aside>
  )
}