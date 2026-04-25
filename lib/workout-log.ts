import { createClient } from "@/lib/supabase/client"

export type WorkoutLogInput = {
  userName: string
  exerciseName: string
  weight: number
  reps: number
}

export type WorkoutLogRow = {
  id: string
  user_name: string
  exercise_name: string
  weight: number
  reps: number
  logged_at: string
  logged_date: string
}

/**
 * Inserts a single completed-set row. The `logged_at` and `logged_date`
 * columns default to the DB server's current timestamp/date, so the
 * "current date" is always authoritative (no client clock drift).
 */
export async function logCompletedSet(input: WorkoutLogInput) {
  const supabase = createClient()
  const { error } = await supabase.from("workout_logs").insert({
    user_name: input.userName,
    exercise_name: input.exerciseName,
    weight: input.weight,
    reps: input.reps,
  })
  if (error) throw error
}
