import { Types } from 'mongoose';
import { Activity, Team, User, Workout } from '../models/index.js';

function httpError(status: number, message: string) {
  return Object.assign(new Error(message), { status });
}

function record(value: unknown): Record<string, unknown> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    throw httpError(400, 'Request body must be an object');
  }
  return value as Record<string, unknown>;
}

function objectId(value: unknown, field: string) {
  if (typeof value !== 'string' || !Types.ObjectId.isValid(value)) {
    throw httpError(400, `${field} must be a valid ObjectId`);
  }
  return new Types.ObjectId(value);
}

export async function listActivities() {
  return Activity.find().lean();
}

export async function createActivity(input: unknown) {
  const body = record(input);
  const userId = objectId(body.userId, 'userId');
  const teamId = objectId(body.teamId, 'teamId');
  if (typeof body.type !== 'string' || body.type.trim().length === 0) {
    throw httpError(400, 'type is required');
  }
  if (typeof body.minutes !== 'number' || !Number.isFinite(body.minutes) || body.minutes <= 0) {
    throw httpError(400, 'minutes must be a positive number');
  }

  const [user, team] = await Promise.all([User.findById(userId).lean(), Team.findById(teamId).lean()]);
  if (!user) throw httpError(404, 'User was not found');
  if (!team) throw httpError(404, 'Team was not found');

  return Activity.create({
    user: userId,
    team: teamId,
    type: body.type,
    minutes: body.minutes,
    points: body.minutes,
    occurredAt: new Date(),
  });
}

export async function listTeams() {
  return Team.find().lean();
}

export async function createTeam(input: unknown) {
  const body = record(input);
  if (typeof body.name !== 'string' || body.name.trim().length === 0) {
    throw httpError(400, 'name is required');
  }
  if (typeof body.mascot !== 'string' || body.mascot.trim().length === 0) {
    throw httpError(400, 'mascot is required');
  }
  if (body.members !== undefined && !Array.isArray(body.members)) {
    throw httpError(400, 'members must be an array');
  }

  const memberIds = (body.members ?? []).map((member) => objectId(member, 'member'));
  const members = [...new Map(memberIds.map((member) => [member.toString(), member])).values()];
  const existingMembers = await User.find({ _id: { $in: members } }).select('_id').lean();
  if (existingMembers.length !== members.length) {
    throw httpError(404, 'One or more team members were not found');
  }

  return Team.create({
    name: body.name,
    mascot: body.mascot,
    members,
  });
}

export async function getLeaderboard() {
  const [teams, activityTotals] = await Promise.all([
    Team.find().lean(),
    Activity.aggregate<{ _id: Types.ObjectId; totalPoints: number }>([
      { $group: { _id: '$team', totalPoints: { $sum: '$points' } } },
    ]),
  ]);
  const totalsByTeam = new Map(activityTotals.map(({ _id, totalPoints }) => [_id.toString(), totalPoints]));
  return teams
    .map((team) => ({
      teamName: team.name,
      totalPoints: totalsByTeam.get(team._id.toString()) ?? 0,
    }))
    .sort((left, right) => right.totalPoints - left.totalPoints || left.teamName.localeCompare(right.teamName))
    .map((entry, index) => ({ ...entry, rank: index + 1 }));
}

export async function suggestWorkouts(userEmail: string) {
  let email: string;
  try {
    email = decodeURIComponent(userEmail);
  } catch {
    throw httpError(400, 'Invalid user email');
  }

  const user = await User.findOne({ email }).lean();
  if (!user) throw httpError(404, 'User was not found');

  const recentActivity = await Activity.find({ user: user._id })
    .sort({ occurredAt: -1 })
    .limit(1)
    .lean()
    .then((activities) => activities[0]);
  const activityFocus: Record<string, string> = {
    run: 'endurance',
    cycle: 'endurance',
    walk: 'mobility',
    strength: 'strength',
  };
  const focus = activityFocus[recentActivity?.type ?? ''] ?? user.fitnessGoal;
  if (!focus) return [];

  const workout = await Workout.findOne({ focus }).lean();
  if (!workout) return [];

  const reason = recentActivity
    ? `Matches your recent ${recentActivity.type} activity.`
    : `Matches your ${focus} fitness goal.`;
  return [{ ...workout, reason }];
}

export { User };
