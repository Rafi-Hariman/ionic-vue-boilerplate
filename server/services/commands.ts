import { requireAdmin, requireRespondent, type AuthContext } from '../auth/context.js';
import { parseLearningAction } from '../http/routes.js';
import { text } from '../http/validation.js';
import { participantRef, ensureParticipant, readPosttestSettings } from '../repositories/participants.js';

import { getParticipants, setPosttestMode, setSchedule } from './admin.js';
import { getLearning, envelope, mutateLearning } from './learning.js';
import { syncProfile } from './profile.js';
import { sendTurn, ensureSimulationFeedback } from './simulation.js';
/** Shared dispatcher for resource routes and the original POST action contract. */
export async function executeCommand(
  context: AuthContext,
  body: Record<string, unknown>,
  legacy = false,
): Promise<unknown> {
  const action = text(body.action, 40);
  if (action === 'profile') return syncProfile(context);
  if (action === 'adminList') return getParticipants(context, body.cursor);
  if (action === 'adminSettings') {
    requireAdmin(context);
    return readPosttestSettings();
  }
  if (action === 'posttestMode') return setPosttestMode(context, body);
  if (action === 'schedule') return setSchedule(context, body);
  requireRespondent(context);
  if (action === 'load') {
    if (legacy) await ensureParticipant(context.token, participantRef(context.token.uid));
    return getLearning(context);
  }
  if (action === 'simulationSend') return envelope(await sendTurn(participantRef(context.token.uid), body), false);
  if (action === 'simulationComplete') await ensureSimulationFeedback(context.token.uid);
  return mutateLearning(context, parseLearningAction(body));
}
