export type User = {
  id: string
  name: string
  color: string
}

export type Exercise = {
  id: string
  name: string
  sets: number
  reps: number
  weight: number
  skipped: boolean
}

export type UserWorkout = {
  exercises: Exercise[]
  currentIndex: number
}
