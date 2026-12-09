import { CapabilityCard } from './CapabilityCard.js';

type Workout = { title: string; focus?: string; reason?: string };
type WorkoutsResponse = { suggestions: Workout[] };

function getWorkouts(response: WorkoutsResponse) {
  return response.suggestions;
}

function renderWorkout(workout: Workout) {
  return `${workout.title}${workout.focus ? ` - ${workout.focus}` : ''}${workout.reason ? ` - ${workout.reason}` : ''}`;
}

export default function Workouts() {
  return (
    <CapabilityCard
      title="Workout suggestions"
      description="Recommend workouts from activity patterns."
      path="/api/workouts/suggestions/mona%40example.com"
      emptyText="No workout suggestions yet."
      getItems={getWorkouts}
      renderItem={renderWorkout}
    />
  );
}
