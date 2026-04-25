"use client"

import Link from "next/link"
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core"
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable"
import { Plus } from "lucide-react"
import { useWorkoutStore } from "@/lib/store"
import { SortableExerciseItem } from "./sortable-exercise-item"

export function ExerciseList() {
  const activeUserId = useWorkoutStore((s) => s.activeUserId)
  const workout = useWorkoutStore((s) => s.workouts[activeUserId])
  const setExercises = useWorkoutStore((s) => s.setExercises)
  const toggleSkip = useWorkoutStore((s) => s.toggleSkip)

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 5 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  )

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    if (!over || active.id === over.id) return

    const oldIndex = workout.exercises.findIndex((e) => e.id === active.id)
    const newIndex = workout.exercises.findIndex((e) => e.id === over.id)
    if (oldIndex === -1 || newIndex === -1) return

    const reordered = arrayMove(workout.exercises, oldIndex, newIndex)
    setExercises(activeUserId, reordered)
  }

  return (
    <section
      aria-label="Training plan"
      className="flex h-full flex-col gap-4"
    >
      <h2 className="text-2xl font-bold tracking-tight">Training Plan</h2>

      <div className="flex-1 overflow-y-auto pr-1">
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <SortableContext
            items={workout.exercises.map((e) => e.id)}
            strategy={verticalListSortingStrategy}
          >
            <ul className="flex flex-col gap-2">
              {workout.exercises.map((exercise, index) => (
                <li key={exercise.id}>
                  <SortableExerciseItem
                    exercise={exercise}
                    isActive={index === workout.currentIndex}
                    onToggleSkip={() => toggleSkip(activeUserId, exercise.id)}
                  />
                </li>
              ))}
            </ul>
          </SortableContext>
        </DndContext>
      </div>

      <Link
        href="/settings/exercises"
        className="flex items-center justify-center gap-2 rounded-xl border border-dashed border-border bg-card/50 py-4 text-base font-semibold text-muted-foreground hover:border-primary hover:text-foreground transition-colors"
      >
        <Plus className="h-5 w-5" aria-hidden="true" />
        Add Exercise
      </Link>
    </section>
  )
}
