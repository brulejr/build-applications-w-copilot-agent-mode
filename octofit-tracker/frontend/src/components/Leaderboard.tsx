import { CapabilityCard } from './CapabilityCard.js';

type LeaderboardEntry = { teamName: string; totalPoints: number; rank: number };
type LeaderboardResponse = { leaderboard: LeaderboardEntry[] };

function getLeaderboard(response: LeaderboardResponse) {
  return response.leaderboard;
}

function renderLeaderboardEntry(entry: LeaderboardEntry) {
  return `${entry.rank}. ${entry.teamName} - ${entry.totalPoints} points`;
}

export default function Leaderboard() {
  return (
    <CapabilityCard
      title="Leaderboard"
      description="Compare team point totals."
      path="/api/leaderboard"
      emptyText="No leaderboard rankings yet."
      getItems={getLeaderboard}
      renderItem={renderLeaderboardEntry}
    />
  );
}
