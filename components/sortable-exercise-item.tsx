"use client"

import { useSortable } from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import { Eye, EyeOff, GripVertical } from "lucide-react"
import type { Exercise } from "@/lib/types"
import { cn } from "@/lib/utils"

type Props = {
  exercise: Exercise
  isActive: boolean
  onToggleSkip: () => void
}

export function SortableExerciseItem({ exercise, isActive, onToggleSkip }: Props) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: exercise.id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        "group flex items-center gap-3 rounded-xl border px-3 py-3 transition-all duration-200",
        "touch-none",
        isActive
          ? "border-primary bg-[oklch(0.22_0.08_145)] shadow-[0_0_0_1px_var(--color-primary),0_0_24px_-4px_oklch(0.72_0.22_145/0.45)]"
          : "border-border bg-card hover:border-primary/60 hover:bg-[oklch(0.18_0.05_145)] hover:shadow-[0_0_20px_-6px_oklch(0.72_0.22_145/0.35)]",
        isDragging && "opacity-50 ring-2 ring-primary",
        exercise.skipped && "opacity-50",
      )}
    >
      <button
        {...attributes}
        {...listeners}
        aria-label={`Reorder ${exercise.name}`}
        className="flex h-10 w-6 cursor-grab items-center justify-center text-muted-foreground hover:text-foreground active:cursor-grabbing"
      >
        <GripVertical className="h-5 w-5" aria-hidden="true" />
      </button>

      <div className="flex flex-1 flex-col gap-0.5 min-w-0">
        <span
          className={cn(
            "text-base font-semibold truncate",
            exercise.skipped && "line-through",
          )}
        >
          {exercise.name}
        </span>
        <span className="text-sm text-muted-foreground">
          {exercise.sets} sets × {exercise.reps} reps
          {exercise.weight > 0 && ` @ ${exercise.weight}kg`}
        </span>
      </div>

      <button
        onClick={onToggleSkip}
        aria-label={exercise.skipped ? `Include ${exercise.name}` : `Skip ${exercise.name}`}
        aria-pressed={exercise.skipped}
        className="flex h-11 w-11 items-center justify-center rounded-lg text-muted-foreground hover:bg-background hover:text-foreground transition-colors"
      >
        {exercise.skipped ? (
          <EyeOff className="h-5 w-5" aria-hidden="true" />
        ) : (
          <Eye className="h-5 w-5" aria-hidden="true" />
        )}
      </button>
    </div>
  )
}
