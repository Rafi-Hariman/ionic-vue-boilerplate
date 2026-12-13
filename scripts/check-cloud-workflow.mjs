import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { createServer } from 'vite';
import { deleteApp, getApps } from 'firebase-admin/app';

// Explicit service integration check. Does not impersonate a real Google session.
// Only freshly allocated test document paths may be written and removed.
if (!process.argv.includes('--confirm'))
  throw new Error('Use --confirm to create temporary test data and call Gemini.');
const server = await createServer({
  configFile: false,
  server: { middlewareMode: true },
  optimizeDeps: { noDiscovery: true, include: [] },
});
const uid = 'tamara-integration-' + randomUUID();
const adminUid = uid + '-admin';
let db;
let ownsTestPaths = false;
try {
  const { adminServices } = await server.ssrLoadModule('/server/firebase.ts');
  const { executeCommand } = await server.ssrLoadModule('/server/services/commands.ts');
  const { assessmentInstrument } = await server.ssrLoadModule('/shared/assessments.ts');
  const { Timestamp } = await import('firebase-admin/firestore');
  db = adminServices().db;
  const paths = [
    `users/${uid}`,
    `progress/${uid}`,
    `admins/${adminUid}`,
    `assessments/${uid}/attempts/pretest`,
    `assessments/${uid}/attempts/posttest`,
    `simulationAttempts/${uid}/attempts/current`,
  ];
  for (const path of paths) assert.equal((await db.doc(path).get()).exists, false);
  ownsTestPaths = true;
  const respondent = {
    token: { uid, name: 'TAMARA Integration Test', email: 'tamara-integration@example.test' },
    admin: false,
  };
  const admin = { token: { uid: adminUid }, admin: true };
  await db.doc(`admins/${adminUid}`).create({ active: true, integrationTest: true });
  await executeCommand(respondent, { action: 'profile' });
  console.log('Firebase profile: PASS (temporary participant).');
  async function assessment(type) {
    let state = await executeCommand(respondent, {
      action: 'startAssessment',
      type,
      instrumentVersion: assessmentInstrument.version,
    });
    for (let index = 0; index < assessmentInstrument.questions.length; index++) {
      state = await executeCommand(respondent, {
        action: 'answer',
        type,
        index,
        answer: 0,
        instrumentVersion: assessmentInstrument.version,
        revision: state.learning.assessmentRevisions[type],
      });
    }
    const submit = {
      action: 'submit',
      type,
      instrumentVersion: assessmentInstrument.version,
      revision: state.learning.assessmentRevisions[type],
    };
    await executeCommand(respondent, submit);
    const first = (await db.doc(`assessments/${uid}/attempts/${type}`).get()).data();
    await executeCommand(respondent, submit);
    const second = (await db.doc(`assessments/${uid}/attempts/${type}`).get()).data();
    assert.equal(first.completedAt.toMillis(), second.completedAt.toMillis());
    assert.equal(second.submission.timestampSource, 'server');
    console.log(`Firebase ${type}: PASS (10 answers, final, retry).`);
  }
  await assessment('pretest');
  for (const kind of ['module', 'video', 'poster'])
    await executeCommand(respondent, {
      action: 'complete',
      kind,
      confirmed: true,
      ...(kind === 'module' ? { progress: { page: 17, total: 17, visited: [1, 17], missions: [] } } : {}),
    });
  console.log('Firebase materials: PASS.');
  for (let turn = 0; turn < 3; turn++) {
    if (turn) await new Promise((resolve) => setTimeout(resolve, 5100));
    const input = {
      action: 'simulationSend',
      scenario: 0,
      message: 'Ibu mendengarkan. Kamu boleh bercerita ketika merasa siap.',
      requestId: randomUUID(),
      turn,
    };
    const state = await executeCommand(respondent, input);
    const retry = await executeCommand(respondent, input);
    assert.equal(retry.learning.chat.length, state.learning.chat.length);
    console.log(`Gemini turn ${turn + 1}: PASS (real reply, Firestore transcript, idempotent retry).`);
  }
  await executeCommand(respondent, { action: 'simulationComplete' });
  const simulation = (await db.doc(`simulationAttempts/${uid}/attempts/current`).get()).data();
  assert.ok(simulation.feedback.summary.length);
  assert.ok(simulation.completedAt instanceof Timestamp);
  const value =
    new Date(Math.ceil((Date.now() + 2000) / 60000) * 60000 + 7 * 3600000).toISOString().slice(0, 19) + '+07:00';
  await executeCommand(admin, { action: 'schedule', uid, value, expectedSchedule: '' });
  await assert.rejects(() =>
    executeCommand(respondent, {
      action: 'startAssessment',
      type: 'posttest',
      instrumentVersion: assessmentInstrument.version,
    }),
  );
  console.log('Firebase admin schedule: PASS; posttest locked before scheduled time.');
  const remaining = Date.parse(value) - Date.now() + 100;
  console.log(`Waiting ${Math.max(0, Math.ceil(remaining / 1000))} seconds for the real schedule.`);
  if (remaining > 0) await new Promise((resolve) => setTimeout(resolve, remaining));
  await assessment('posttest');
  const state = await executeCommand(respondent, { action: 'load' });
  assert.equal(state.learning.scoresRedacted, false);
  assert.equal(state.learning.ai, 'completed');
  let cursor;
  let row;
  do {
    const rows = await executeCommand(admin, { action: 'adminList', cursor });
    row = rows.people.find((person) => person.id === uid);
    cursor = rows.cursor;
  } while (!row && cursor);
  assert.ok(row?.learning.submissions.posttest);
  assert.equal(state.learning.pre, row.learning.submissions.pretest.knowledgeScore);
  assert.equal(state.learning.post, row.learning.submissions.posttest.knowledgeScore);
  assert.equal(state.learning.results.posttest.correct, row.learning.submissions.posttest.knowledgeCorrect);
  console.log('Firebase final participant state and admin access: PASS.');
} catch (error) {
  console.error('Cloud workflow FAILED:', error.message);
  process.exitCode = 1;
} finally {
  if (db && ownsTestPaths) {
    const paths = [
      `users/${uid}`,
      `progress/${uid}`,
      `admins/${adminUid}`,
      `assessments/${uid}/attempts/pretest`,
      `assessments/${uid}/attempts/posttest`,
      `simulationAttempts/${uid}/attempts/current`,
    ];
    await Promise.all(paths.map((path) => db.doc(path).delete()));
    console.log('Temporary test documents removed; existing participant data untouched.');
  }
  await server.close();
  await Promise.all(getApps().map((app) => deleteApp(app)));
}
