"use client"

import Link from "next/link"
import { Settings, User as UserIcon } from "lucide-react"
import { useWorkoutStore } from "@/lib/store"
import { cn } from "@/lib/utils"

export function ProfileHeader() {
  const users = useWorkoutStore((s) => s.users)
  const activeUserId = useWorkoutStore((s) => s.activeUserId)
  const setActiveUser = useWorkoutStore((s) => s.setActiveUser)

  return (
    <header className="flex items-center justify-between gap-4 border-b border-border bg-card/40 px-6 py-4">
      <div className="flex items-center gap-3" role="tablist" aria-label="Select active user profile">
        {users.map((user) => {
          const isActive = user.id === activeUserId
          return (
            <button
              key={user.id}
              role="tab"
              aria-selected={isActive}
              aria-label={`Switch to ${user.name}`}
              onClick={() => setActiveUser(user.id)}
              className={cn(
                "flex flex-col items-center justify-center gap-1 rounded-2xl px-4 py-2 transition-all",
                "min-w-20 min-h-16",
                isActive
                  ? "bg-primary/15 ring-2 ring-primary"
                  : "bg-card hover:bg-secondary",
              )}
            >
              <div
                className={cn(
                  "flex h-12 w-12 items-center justify-center rounded-full transition-colors",
                  isActive
                    ? "bg-primary text-primary-foreground"
                    : "bg-secondary text-muted-foreground",
                )}
              >
                <UserIcon className="h-6 w-6" aria-hidden="true" />
              </div>
              <span
                className={cn(
                  "text-sm font-semibold",
                  isActive ? "text-foreground" : "text-muted-foreground",
                )}
              >
                {user.name}
              </span>
            </button>
          )
        })}
      </div>

      <Link
        href="/settings"
        aria-label="Settings"
        className="flex h-12 w-12 items-center justify-center rounded-full text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors"
      >
        <Settings className="h-6 w-6" aria-hidden="true" />
      </Link>
    </header>
  )
}
