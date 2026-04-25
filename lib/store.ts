"use client"

import { create } from "zustand"
import type { User, Exercise, UserWorkout } from "./types"

type State = {
  users: User[]
  activeUserId: string
  workouts: Record<string, UserWorkout>
}

type Actions = {
  setActiveUser: (userId: string) => void
  setExercises: (userId: string, exercises: Exercise[]) => void
  toggleSkip: (userId: string, exerciseId: string) => void
  updateCurrent: (userId: string, patch: Partial<Pick<Exercise, "weight" | "reps">>) => void
  nextExercise: (userId: string) => void
  addExercise: (userId: string, exercise: Exercise) => void
}

const defaultExercises = (): Exercise[] => [
  { id: "ex-1", name: "Bench Press", sets: 3, reps: 10, weight: 80, skipped: false },
  { id: "ex-2", name: "Bicep Curls", sets: 3, reps: 12, weight: 20, skipped: false },
  { id: "ex-3", name: "Squats", sets: 4, reps: 8, weight: 100, skipped: false },
  { id: "ex-4", name: "Shoulder Press", sets: 3, reps: 10, weight: 35, skipped: false },
  { id: "ex-5", name: "Lat Pulldown", sets: 3, reps: 12, weight: 60, skipped: false },
  { id: "ex-6", name: "Tricep Extensions", sets: 3, reps: 12, weight: 25, skipped: false },
]

const alexExercises = defaultExercises()
const samExercises: Exercise[] = [
  { id: "s-1", name: "Deadlift", sets: 4, reps: 6, weight: 110, skipped: false },
  { id: "s-2", name: "Pull-ups", sets: 4, reps: 8, weight: 0, skipped: false },
  { id: "s-3", name: "Overhead Press", sets: 3, reps: 8, weight: 45, skipped: false },
  { id: "s-4", name: "Barbell Rows", sets: 3, reps: 10, weight: 60, skipped: false },
  { id: "s-5", name: "Hammer Curls", sets: 3, reps: 12, weight: 14, skipped: false },
]
const jordanExercises: Exercise[] = [
  { id: "j-1", name: "Goblet Squat", sets: 3, reps: 12, weight: 24, skipped: false },
  { id: "j-2", name: "Push-ups", sets: 3, reps: 15, weight: 0, skipped: false },
  { id: "j-3", name: "Lunges", sets: 3, reps: 10, weight: 20, skipped: false },
  { id: "j-4", name: "Plank", sets: 3, reps: 60, weight: 0, skipped: false },
  { id: "j-5", name: "Kettlebell Swing", sets: 4, reps: 15, weight: 16, skipped: false },
]

export const useWorkoutStore = create<State & Actions>((set) => ({
  users: [
    { id: "alex", name: "Alex", color: "emerald" },
    { id: "sam", name: "Sam", color: "emerald" },
    { id: "jordan", name: "Jordan", color: "emerald" },
  ],
  activeUserId: "alex",
  workouts: {
    alex: { exercises: alexExercises, currentIndex: 0 },
    sam: { exercises: samExercises, currentIndex: 0 },
    jordan: { exercises: jordanExercises, currentIndex: 0 },
  },

  setActiveUser: (userId) => set({ activeUserId: userId }),

  setExercises: (userId, exercises) =>
    set((state) => ({
      workouts: {
        ...state.workouts,
        [userId]: { ...state.workouts[userId], exercises },
      },
    })),

  toggleSkip: (userId, exerciseId) =>
    set((state) => {
      const workout = state.workouts[userId]
      const exercises = workout.exercises.map((ex) =>
        ex.id === exerciseId ? { ...ex, skipped: !ex.skipped } : ex,
      )
      return {
        workouts: {
          ...state.workouts,
          [userId]: { ...workout, exercises },
        },
      }
    }),

  updateCurrent: (userId, patch) =>
    set((state) => {
      const workout = state.workouts[userId]
      const exercises = workout.exercises.map((ex, i) =>
        i === workout.currentIndex ? { ...ex, ...patch } : ex,
      )
      return {
        workouts: {
          ...state.workouts,
          [userId]: { ...workout, exercises },
        },
      }
    }),

  nextExercise: (userId) =>
    set((state) => {
      const workout = state.workouts[userId]
      let nextIndex = workout.currentIndex + 1
      while (
        nextIndex < workout.exercises.length &&
        workout.exercises[nextIndex].skipped
      ) {
        nextIndex++
      }
      if (nextIndex >= workout.exercises.length) {
        nextIndex = 0
        while (
          nextIndex < workout.exercises.length &&
          workout.exercises[nextIndex].skipped
        ) {
          nextIndex++
        }
        if (nextIndex >= workout.exercises.length) nextIndex = workout.currentIndex
      }
      return {
        workouts: {
          ...state.workouts,
          [userId]: { ...workout, currentIndex: nextIndex },
        },
      }
    }),

  addExercise: (userId, exercise) =>
    set((state) => {
      const workout = state.workouts[userId]
      return {
        workouts: {
          ...state.workouts,
          [userId]: {
            ...workout,
            exercises: [...workout.exercises, exercise],
          },
        },
      }
    }),
}))
