"use client"

import { useRouter } from "next/navigation"
import useSWR from "swr"
import { Pencil, Plus, Trash2 } from "lucide-react"
import { toast } from "sonner"
import {
  fetchExerciseLibrary,
  type LibraryExercise,
} from "@/lib/exercise-library"
import { useWorkoutStore } from "@/lib/store"
import { cn } from "@/lib/utils"

export function ExerciseLibraryTable() {
  const router = useRouter()
  const { data, error, isLoading } = useSWR(
    "exercise_library",
    fetchExerciseLibrary,
  )

  const activeUserId = useWorkoutStore((s) => s.activeUserId)
  const activeUser = useWorkoutStore((s) =>
    s.users.find((u) => u.id === s.activeUserId),
  )
  const addExercise = useWorkoutStore((s) => s.addExercise)

  function handleAddToPlan(item: LibraryExercise) {
    addExercise(activeUserId, {
      id: `lib-${item.id}-${Date.now()}`,
      name: item.name,
      sets: item.default_sets,
      reps: item.default_reps,
      weight: item.default_weight,
      skipped: false,
    })
    toast.success(`Added ${item.name}`, {
      description: activeUser
        ? `Appended to ${activeUser.name}'s training plan`
        : undefined,
    })
    router.push("/")
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold tracking-tight">Exercise Library</h2>
        <button
          type="button"
          className="flex items-center gap-2 rounded-xl bg-[oklch(0.55_0.22_255)] px-4 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-90"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Create New Exercise
        </button>
      </div>

      <div className="rounded-2xl border border-border bg-card/60 overflow-hidden">
        <div className="grid grid-cols-[2fr_1.5fr_80px_80px_80px_80px_100px] gap-4 border-b border-border px-6 py-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          <div>Exercise Name</div>
          <div>Muscle Group</div>
          <div className="text-center">Icon</div>
          <div className="text-center">Weight</div>
          <div className="text-center">Reps</div>
          <div className="text-center">Sets</div>
          <div className="text-right">Actions</div>
        </div>

        {isLoading && (
          <div className="px-6 py-10 text-center text-muted-foreground">
            Loading exercises...
          </div>
        )}

        {error && (
          <div className="px-6 py-10 text-center text-destructive">
            Failed to load exercises.
          </div>
        )}

        {data && data.length === 0 && (
          <div className="px-6 py-10 text-center text-muted-foreground">
            No exercises yet.
          </div>
        )}

        {data?.map((item) => (
          <button
            key={item.id}
            type="button"
            onDoubleClick={() => handleAddToPlan(item)}
            title="Double-click to add to training plan"
            className="grid w-full grid-cols-[2fr_1.5fr_80px_80px_80px_80px_100px] gap-4 border-b border-border/60 px-6 py-4 text-left transition-colors last:border-b-0 hover:bg-secondary/60 focus:bg-secondary/60 focus:outline-none"
          >
            <div className="truncate text-base font-medium text-foreground">
              {item.name}
            </div>
            <div className="truncate text-base text-muted-foreground">
              {item.muscle_group}
            </div>
            <div className="flex items-center justify-center text-2xl leading-none">
              <span aria-hidden="true">{item.icon}</span>
            </div>
            <Dot active={item.tracks_weight} label={`Weight tracked: ${item.tracks_weight}`} />
            <Dot active={item.tracks_reps} label={`Reps tracked: ${item.tracks_reps}`} />
            <Dot active={item.tracks_sets} label={`Sets tracked: ${item.tracks_sets}`} />
            <div className="flex items-center justify-end gap-3">
              <span
                role="button"
                tabIndex={-1}
                aria-label={`Edit ${item.name}`}
                onClick={(e) => {
                  e.stopPropagation()
                  toast.message("Edit coming soon")
                }}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-secondary hover:text-foreground"
              >
                <Pencil className="h-4 w-4" aria-hidden="true" />
              </span>
              <span
                role="button"
                tabIndex={-1}
                aria-label={`Delete ${item.name}`}
                onClick={(e) => {
                  e.stopPropagation()
                  toast.message("Delete coming soon")
                }}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-secondary hover:text-destructive"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              </span>
            </div>
          </button>
        ))}
      </div>

      <p className="text-sm text-muted-foreground">
        Tip: double-tap a row to add the exercise to the bottom of the current
        training plan.
      </p>
    </div>
  )
}

function Dot({ active, label }: { active: boolean; label: string }) {
  return (
    <div className="flex items-center justify-center">
      <span
        aria-label={label}
        className={cn(
          "h-3 w-3 rounded-full",
          active ? "bg-primary" : "bg-muted-foreground/40",
        )}
      />
    </div>
  )
}
