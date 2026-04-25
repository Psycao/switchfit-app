"use client"

import { useState, type FormEvent } from "react"
import { useRouter } from "next/navigation"
import { mutate } from "swr"
import { Save, X } from "lucide-react"
import { toast } from "sonner"
import { cn } from "@/lib/utils"
import { Switch } from "@/components/ui/switch"
import {
  createExercise,
  DuplicateExerciseError,
  ICON_OPTIONS,
  MUSCLE_GROUPS,
} from "@/lib/exercise-library"

const ACCENT_BG = "bg-[oklch(0.55_0.22_255)]"
const ACCENT_RING = "ring-[oklch(0.55_0.22_255)]"

export function CreateExerciseForm() {
  const router = useRouter()

  const [name, setName] = useState("")
  const [muscleGroup, setMuscleGroup] = useState<string>(MUSCLE_GROUPS[0])
  const [icon, setIcon] = useState<string>(ICON_OPTIONS[0])

  const [trackWeight, setTrackWeight] = useState(true)
  const [defaultWeight, setDefaultWeight] = useState<string>("0.0")

  const [trackReps, setTrackReps] = useState(true)
  const [defaultReps, setDefaultReps] = useState<string>("10")

  const [trackSets, setTrackSets] = useState(true)
  const [defaultSets, setDefaultSets] = useState<string>("3")

  const [submitting, setSubmitting] = useState(false)
  const [nameError, setNameError] = useState<string | null>(null)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    const trimmed = name.trim()
    if (!trimmed) {
      setNameError("Please enter an exercise name.")
      return
    }

    setSubmitting(true)
    setNameError(null)
    try {
      await createExercise({
        name: trimmed,
        muscle_group: muscleGroup,
        icon,
        tracks_weight: trackWeight,
        tracks_reps: trackReps,
        tracks_sets: trackSets,
        default_weight: trackWeight ? roundOneDecimal(defaultWeight) : 0,
        default_reps: trackReps ? clampInt(defaultReps, 0, 999) : 0,
        default_sets: trackSets ? clampInt(defaultSets, 1, 99) : 1,
      })

      // Refresh the library list and navigate back
      await mutate("exercise_library")
      toast.success("Exercise saved", {
        description: `"${trimmed}" added to your library.`,
      })
      router.push("/settings/exercises")
    } catch (err) {
      if (err instanceof DuplicateExerciseError) {
        setNameError(`An exercise named "${trimmed}" already exists.`)
        toast.error("Duplicate exercise name", {
          description: "Please choose a different name.",
        })
      } else {
        const message = err instanceof Error ? err.message : "Unknown error"
        toast.error("Could not save exercise", { description: message })
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold tracking-tight">Exercise Library</h2>
        <button
          type="button"
          disabled
          className={cn(
            "flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white opacity-60",
            ACCENT_BG,
          )}
        >
          + Create New Exercise
        </button>
      </div>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="rounded-2xl border border-border bg-card/60 p-8"
      >
        <h3 className="text-lg font-semibold">Create New Exercise</h3>

        {/* Exercise Name */}
        <div className="mt-6 flex flex-col gap-2">
          <label htmlFor="exercise-name" className="text-sm font-semibold">
            Exercise Name
          </label>
          <input
            id="exercise-name"
            type="text"
            value={name}
            onChange={(e) => {
              setName(e.target.value)
              if (nameError) setNameError(null)
            }}
            placeholder="Enter exercise name"
            aria-invalid={nameError ? true : undefined}
            aria-describedby={nameError ? "exercise-name-error" : undefined}
            className={cn(
              "h-12 rounded-xl border bg-input px-4 text-base text-foreground placeholder:text-muted-foreground outline-none transition-colors",
              nameError
                ? "border-destructive focus:border-destructive"
                : "border-border focus:border-[oklch(0.55_0.22_255)]",
            )}
          />
          {nameError && (
            <p
              id="exercise-name-error"
              role="alert"
              className="text-sm font-medium text-destructive"
            >
              {nameError}
            </p>
          )}
        </div>

        {/* Muscle Group */}
        <div className="mt-6 flex flex-col gap-2">
          <label htmlFor="muscle-group" className="text-sm font-semibold">
            Muscle Group
          </label>
          <select
            id="muscle-group"
            value={muscleGroup}
            onChange={(e) => setMuscleGroup(e.target.value)}
            className="h-12 rounded-xl border border-border bg-input px-4 text-base text-foreground outline-none transition-colors focus:border-[oklch(0.55_0.22_255)]"
          >
            {MUSCLE_GROUPS.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </select>
        </div>

        {/* Icon picker */}
        <div className="mt-6 flex flex-col gap-3">
          <span className="text-sm font-semibold">Exercise Icon</span>
          <div className="grid grid-cols-4 gap-3 sm:grid-cols-8">
            {ICON_OPTIONS.map((opt) => {
              const selected = opt === icon
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setIcon(opt)}
                  aria-label={`Select icon ${opt}`}
                  aria-pressed={selected}
                  className={cn(
                    "flex h-16 w-full items-center justify-center rounded-xl border text-3xl transition-all",
                    selected
                      ? `${ACCENT_BG} border-transparent shadow-lg ring-2 ${ACCENT_RING} ring-offset-2 ring-offset-card`
                      : "border-border bg-secondary hover:border-[oklch(0.55_0.22_255)]/60",
                  )}
                >
                  <span aria-hidden="true">{opt}</span>
                </button>
              )
            })}
          </div>
        </div>

        {/* Tracking options */}
        <div className="mt-8 flex flex-col gap-3">
          <h4 className="text-sm font-semibold">Tracking Options</h4>

          <TrackingRow
            title="Track Weight"
            description="Record weight lifted for this exercise"
            enabled={trackWeight}
            onEnabledChange={setTrackWeight}
          >
            <NumberField
              label="Default weight (kg)"
              value={defaultWeight}
              onChange={setDefaultWeight}
              step="0.1"
              min={0}
              max={9999}
              disabled={!trackWeight}
              inputMode="decimal"
              onBlur={() =>
                setDefaultWeight(roundOneDecimal(defaultWeight).toFixed(1))
              }
            />
          </TrackingRow>

          <TrackingRow
            title="Track Reps"
            description="Record repetitions for this exercise"
            enabled={trackReps}
            onEnabledChange={setTrackReps}
          >
            <NumberField
              label="Default reps"
              value={defaultReps}
              onChange={setDefaultReps}
              step="1"
              min={0}
              max={999}
              disabled={!trackReps}
              inputMode="numeric"
              onBlur={() =>
                setDefaultReps(String(clampInt(defaultReps, 0, 999)))
              }
            />
          </TrackingRow>

          <TrackingRow
            title="Track Sets"
            description="Record number of sets for this exercise"
            enabled={trackSets}
            onEnabledChange={setTrackSets}
          >
            <NumberField
              label="Default sets"
              value={defaultSets}
              onChange={setDefaultSets}
              step="1"
              min={1}
              max={99}
              disabled={!trackSets}
              inputMode="numeric"
              onBlur={() =>
                setDefaultSets(String(clampInt(defaultSets, 1, 99)))
              }
            />
          </TrackingRow>
        </div>

        {/* Actions */}
        <div className="mt-8 flex items-center gap-3">
          <button
            type="submit"
            disabled={submitting}
            className={cn(
              "flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60",
              ACCENT_BG,
            )}
          >
            <Save className="h-4 w-4" aria-hidden="true" />
            {submitting ? "Saving..." : "Create Exercise"}
          </button>
          <button
            type="button"
            onClick={() => router.push("/settings/exercises")}
            className="flex items-center gap-2 rounded-xl border border-border bg-background px-5 py-3 text-sm font-semibold text-foreground transition-colors hover:bg-secondary"
          >
            <X className="h-4 w-4" aria-hidden="true" />
            Cancel
          </button>
        </div>
      </form>
    </div>
  )
}

function TrackingRow({
  title,
  description,
  enabled,
  onEnabledChange,
  children,
}: {
  title: string
  description: string
  enabled: boolean
  onEnabledChange: (next: boolean) => void
  children: React.ReactNode
}) {
  return (
    <div className="rounded-xl border border-border bg-secondary/40 p-4">
      <div className="flex items-center justify-between gap-4">
        <div className="min-w-0">
          <div className="text-base font-semibold">{title}</div>
          <div className="text-sm text-muted-foreground">{description}</div>
        </div>
        <Switch
          checked={enabled}
          onCheckedChange={onEnabledChange}
          aria-label={title}
          className={cn(
            "h-6 w-11 data-[state=checked]:bg-[oklch(0.55_0.22_255)]",
          )}
        />
      </div>
      {enabled && <div className="mt-4">{children}</div>}
    </div>
  )
}

function NumberField({
  label,
  value,
  onChange,
  step,
  min,
  max,
  disabled,
  inputMode,
  onBlur,
}: {
  label: string
  value: string
  onChange: (next: string) => void
  step: string
  min: number
  max: number
  disabled?: boolean
  inputMode?: "decimal" | "numeric"
  onBlur?: () => void
}) {
  return (
    <div className="flex max-w-xs flex-col gap-1.5">
      <span className="text-xs font-medium text-muted-foreground">{label}</span>
      <input
        type="number"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onBlur={onBlur}
        step={step}
        min={min}
        max={max}
        inputMode={inputMode}
        disabled={disabled}
        className={cn(
          "h-11 rounded-lg border border-border bg-input px-3 text-base text-foreground outline-none transition-colors focus:border-[oklch(0.55_0.22_255)] disabled:opacity-50",
        )}
      />
    </div>
  )
}

function roundOneDecimal(value: string): number {
  const n = Number.parseFloat(value)
  if (!Number.isFinite(n)) return 0
  return Math.round(n * 10) / 10
}

function clampInt(value: string, min: number, max: number): number {
  const n = Number.parseInt(value, 10)
  if (!Number.isFinite(n)) return min
  return Math.min(max, Math.max(min, n))
}
