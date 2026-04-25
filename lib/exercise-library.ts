"use client"

import { createClient } from "@/lib/supabase/client"

export type LibraryExercise = {
  id: string
  name: string
  muscle_group: string
  icon: string
  tracks_weight: boolean
  tracks_reps: boolean
  tracks_sets: boolean
  default_weight: number
  default_reps: number
  default_sets: number
  created_at: string
}

export async function fetchExerciseLibrary(): Promise<LibraryExercise[]> {
  const supabase = createClient()
  const { data, error } = await supabase
    .from("exercise_library")
    .select("*")
    .order("created_at", { ascending: true })

  if (error) throw error
  return (data ?? []) as LibraryExercise[]
}
