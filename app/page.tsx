import { ProfileHeader } from "@/components/profile-header"
import { ExerciseList } from "@/components/exercise-list"
import { ActiveExercise } from "@/components/active-exercise"

export default function Home() {
  return (
    <main className="flex h-dvh flex-col bg-background">
      <ProfileHeader />
      <div className="grid flex-1 grid-cols-1 gap-6 overflow-hidden p-6 md:grid-cols-[1.1fr_1fr] lg:gap-8 lg:p-8">
        <div className="min-h-0 min-w-0">
          <ExerciseList />
        </div>
        <div className="min-h-0 min-w-0">
          <ActiveExercise />
        </div>
      </div>
    </main>
  )
}
