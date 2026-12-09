import { CapabilityCard } from './CapabilityCard.js';

type Activity = { type: string; minutes: number; points: number };
type ActivitiesResponse = { activities: Activity[] };

function getActivities(response: ActivitiesResponse) {
  return response.activities;
}

function renderActivity(activity: Activity) {
  return `${activity.type} - ${activity.minutes} minutes - ${activity.points} points`;
}

export default function Activities() {
  return (
    <CapabilityCard
      title="Activities"
      description="Track student activity minutes and points."
      path="/api/activities"
      emptyText="No activities yet."
      getItems={getActivities}
      renderItem={renderActivity}
    />
  );
}
