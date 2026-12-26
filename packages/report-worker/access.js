import { defineAbility, ForbiddenError, subject } from '@casl/ability';

function abilityFor(user) {
  return defineAbility(can => {
    can(['create', 'read'], 'Report', {
      ownerId: user.id,
      teamId: { $in: user.teamIds }
    });
  });
}

// Each handler receives the current user and the original report from the app's store.
export async function request(user, report, jobs) {
  ForbiddenError.from(abilityFor(user)).throwUnlessCan('create', subject('Report', report));
  const reply = await jobs.requestJobChecked(report.id, report.input);
  if (!reply.ok) throw new Error('Check the original request before trying again');
  return reply.receipt.status;
}

export async function read(user, report, jobs) {
  ForbiddenError.from(abilityFor(user)).throwUnlessCan('read', subject('Report', report));
  const status = await jobs.readJobStatusChecked(report.id, report.input);
  if (!status.ok) throw new Error('Check the original report and input');
  if (status.receipt.status === 'pending') return 'pending';

  const result = await jobs.readJobResult(status.receipt);
  if (!result.ok) throw new Error('Could not read the saved result');
  return result.value;
}
