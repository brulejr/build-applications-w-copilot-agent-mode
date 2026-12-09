import { CapabilityCard } from './CapabilityCard.js';

type Team = { name: string; mascot: string; members: string[] };
type TeamsResponse = { teams: Team[] };

function getTeams(response: TeamsResponse) {
  return response.teams;
}

function renderTeam(team: Team) {
  return `${team.name} - mascot ${team.mascot} - members: ${team.members.join(', ')}`;
}

export default function Teams() {
  return (
    <CapabilityCard
      title="Teams"
      description="Manage teams and members."
      path="/api/teams"
      emptyText="No teams yet."
      getItems={getTeams}
      renderItem={renderTeam}
    />
  );
}
