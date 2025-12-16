"use client"
import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Users, ShieldCheck, Lock, Building2, Settings, LayoutDashboard, Shield } from "lucide-react"
import { cn } from "@/lib/utils"

const navigationGroups = [
  {
    label: "Overview",
    items: [
      {
        title: "Dashboard",
        href: "/",
        icon: LayoutDashboard,
      },
    ],
  },
  {
    label: "Administration",
    items: [
      {
        title: "Users",
        href: "/users",
        icon: Users,
      },
      {
        title: "Roles",
        href: "/roles",
        icon: ShieldCheck,
      },
      {
        title: "Permissions",
        href: "/permissions",
        icon: Lock,
      },
    ],
  },
  {
    label: "Configuration",
    items: [
      {
        title: "Vendors",
        href: "/vendors",
        icon: Building2,
      },
      {
        title: "Parameters",
        href: "/parameters",
        icon: Settings,
      },
    ],
  },
]

export function AppSidebar() {
  const pathname = usePathname()
  const [isHovered, setIsHovered] = useState(false)

  return (
    <aside
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={cn(
        "fixed left-0 top-0 z-40 h-screen border-r border-sidebar-border bg-sidebar transition-all duration-300 ease-in-out",
        "hidden md:block",
        isHovered ? "w-64" : "w-16",
      )}
    >
      {/* Logo */}
      <div className="flex h-16 items-center gap-3 border-b border-sidebar-border px-4 overflow-hidden">
        <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center shrink-0">
          <Shield className="h-4 w-4 text-white" />
        </div>
        <span
          className={cn(
            "text-base font-semibold text-sidebar-foreground whitespace-nowrap transition-opacity duration-300",
            isHovered ? "opacity-100" : "opacity-0",
          )}
        >
          Connect Admin
        </span>
      </div>

      {/* Navigation */}
      <nav className="flex flex-col gap-2 p-3 overflow-y-auto" style={{ height: "calc(100vh - 64px)" }}>
        {navigationGroups.map((group) => {
          return (
            <div key={group.label} className="flex flex-col gap-1">
              {isHovered && (
                <div className="px-2 py-1.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  {group.label}
                </div>
              )}

              {/* Group Items */}
              <div className="flex flex-col gap-0.5">
                {group.items.map((item) => {
                  const Icon = item.icon
                  const isActive = pathname === item.href

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={cn(
                        "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all relative group/item",
                        isActive
                          ? "bg-gradient-to-r from-green-50 to-emerald-50 text-green-700 border border-green-200"
                          : "text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground",
                      )}
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      <span
                        className={cn(
                          "flex-1 whitespace-nowrap transition-opacity duration-300",
                          isHovered ? "opacity-100" : "opacity-0 w-0",
                        )}
                      >
                        {item.title}
                      </span>
                      {!isHovered && (
                        <span className="absolute left-full ml-2 px-2 py-1 bg-gray-900 text-white text-xs rounded opacity-0 group-hover/item:opacity-100 pointer-events-none whitespace-nowrap z-50 transition-opacity duration-200">
                          {item.title}
                        </span>
                      )}
                    </Link>
                  )
                })}
              </div>
            </div>
          )
        })}
      </nav>
    </aside>
  )
}
