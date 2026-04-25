"use client"

import type { ReactNode } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { ArrowLeft, Dumbbell, Users } from "lucide-react"
import { cn } from "@/lib/utils"

const navItems = [
  { href: "/settings/users", label: "Users", icon: Users },
  { href: "/settings/exercises", label: "Exercises", icon: Dumbbell },
]

export function SettingsShell({ children }: { children: ReactNode }) {
  const pathname = usePathname()

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-background text-foreground">
      <header className="flex items-center gap-3 border-b border-border bg-card/40 px-6 py-4">
        <Link
          href="/"
          aria-label="Back to workout"
          className="flex h-10 w-10 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
        >
          <ArrowLeft className="h-5 w-5" aria-hidden="true" />
        </Link>
        <h1 className="text-2xl font-bold tracking-tight">Settings</h1>
      </header>

      <div className="flex flex-1 overflow-hidden">
        <aside className="w-56 shrink-0 border-r border-border bg-background p-4">
          <nav className="flex flex-col gap-1" aria-label="Settings sections">
            {navItems.map((item) => {
              const isActive = pathname === item.href || pathname.startsWith(item.href + "/")
              const Icon = item.icon
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex items-center gap-3 rounded-xl px-4 py-3 text-base font-semibold transition-colors",
                    isActive
                      ? "bg-[oklch(0.55_0.22_255)] text-white"
                      : "text-muted-foreground hover:bg-secondary hover:text-foreground",
                  )}
                >
                  <Icon className="h-5 w-5" aria-hidden="true" />
                  {item.label}
                </Link>
              )
            })}
          </nav>
        </aside>

        <main className="min-w-0 flex-1 overflow-y-auto p-8">{children}</main>
      </div>
    </div>
  )
}
