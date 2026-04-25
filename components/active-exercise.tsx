"use client"

import { useState } from "react"
import { ChevronRight, Loader2, SkipForward } from "lucide-react"
import { toast } from "sonner"
import { useWorkoutStore } from "@/lib/store"
import { logCompletedSet } from "@/lib/workout-log"

export function ActiveExercise() {
  const activeUserId = useWorkoutStore((s) => s.activeUserId)
  const activeUser = useWorkoutStore((s) =>
    s.users.find((u) => u.id === s.activeUserId),
  )
  const workout = useWorkoutStore((s) => s.workouts[activeUserId])
  const updateCurrent = useWorkoutStore((s) => s.updateCurrent)
  const nextExercise = useWorkoutStore((s) => s.nextExercise)

  const [saving, setSaving] = useState(false)
  const current = workout.exercises[workout.currentIndex]

  function handleSkip() {
    if (!current || saving) return
    nextExercise(activeUserId)
  }

  async function handleComplete() {
    if (!current || !activeUser || saving) return
    setSaving(true)
    try {
      await logCompletedSet({
        userName: activeUser.name,
        exerciseName: current.name,
        weight: Number(current.weight) || 0,
        reps: Number(current.reps) || 0,
      })
      toast.success(`Logged ${current.name} for ${activeUser.name}`, {
        description: `${current.weight}kg × ${current.reps} reps`,
      })
      nextExercise(activeUserId)
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unknown error"
      toast.error("Could not save set", { description: message })
    } finally {
      setSaving(false)
    }
  }

  if (!current) {
    return (
      <div className="flex h-full items-center justify-center rounded-2xl border border-border bg-card p-8 text-center text-muted-foreground">
        No active exercise
      </div>
    )
  }

  return (
    <section
      aria-label="Active exercise"
      className="flex h-full flex-col gap-6 rounded-2xl border border-border bg-card p-8"
    >
      <div className="flex flex-col gap-1">
        <span className="text-sm font-medium uppercase tracking-wider text-muted-foreground">
          Current Exercise
        </span>
        <h2 className="text-4xl font-bold tracking-tight text-balance">
          {current.name}
        </h2>
        <span className="text-sm text-muted-foreground">
          Target: {current.sets} sets × {current.reps} reps
        </span>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="flex flex-col gap-2">
          <label
            htmlFor="weight-input"
            className="text-base font-medium text-muted-foreground"
          >
            Weight (kg)
          </label>
          <input
            id="weight-input"
            type="number"
            inputMode="decimal"
            value={current.weight}
            onChange={(e) =>
              updateCurrent(activeUserId, { weight: Number(e.target.value) })
            }
            className="rounded-xl border border-border bg-input px-5 py-5 text-3xl font-semibold text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/30"
          />
        </div>

        <div className="flex flex-col gap-2">
          <label
            htmlFor="reps-input"
            className="text-base font-medium text-muted-foreground"
          >
            Reps
          </label>
          <input
            id="reps-input"
            type="number"
            inputMode="numeric"
            value={current.reps}
            onChange={(e) =>
              updateCurrent(activeUserId, { reps: Number(e.target.value) })
            }
            className="rounded-xl border border-border bg-input px-5 py-5 text-3xl font-semibold text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/30"
          />
        </div>
      </div>

      <div className="mt-auto flex items-stretch gap-3">
        <button
          onClick={handleComplete}
          disabled={saving}
          className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-primary py-6 text-xl font-bold text-primary-foreground transition-transform hover:opacity-95 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-70"
        >
          {saving ? (
            <>
              <Loader2 className="h-6 w-6 animate-spin" aria-hidden="true" />
              Saving...
            </>
          ) : (
            <>
              Complete &amp; Next
              <ChevronRight className="h-6 w-6" aria-hidden="true" />
            </>
          )}
        </button>
        <button
          onClick={handleSkip}
          disabled={saving}
          aria-label="Skip exercise without saving"
          className="flex items-center justify-center gap-2 rounded-2xl border border-border bg-secondary px-6 text-base font-semibold text-secondary-foreground transition-colors hover:border-primary/60 hover:bg-[oklch(0.18_0.05_145)] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <SkipForward className="h-5 w-5" aria-hidden="true" />
          Skip
        </button>
      </div>
    </section>
  )
}
