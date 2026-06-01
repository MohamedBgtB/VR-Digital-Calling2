/**
 * call-sessions.ts
 *
 * In-process store of active call sessions.
 * Maps Telnyx call_control_id → session state.
 *
 * Each session holds:
 *  - The OpenAI Realtime WebSocket
 *  - Transcript messages accumulated during the call
 *  - Metadata (business, caller, start time)
 */

import type { RealtimeSession } from './openai-realtime'

export interface CallSession {
  callControlId: string
  callLegId:     string
  caller:        string
  to:            string
  businessId:    string | null
  businessName:  string
  startedAt:     Date
  transcript:    { role: 'user' | 'assistant'; content: string; ts: Date }[]
  realtime:      RealtimeSession | null
  status:        'ringing' | 'active' | 'ended'
}

const store = global as typeof global & { _callSessions?: Map<string, CallSession> }

function getStore(): Map<string, CallSession> {
  if (!store._callSessions) store._callSessions = new Map()
  return store._callSessions
}

export function createSession(data: Omit<CallSession, 'transcript' | 'realtime' | 'status' | 'startedAt'>): CallSession {
  const session: CallSession = {
    ...data,
    transcript: [],
    realtime:   null,
    status:     'ringing',
    startedAt:  new Date(),
  }
  getStore().set(data.callControlId, session)
  return session
}

export function getSession(callControlId: string): CallSession | undefined {
  return getStore().get(callControlId)
}

export function updateSession(callControlId: string, patch: Partial<CallSession>) {
  const s = getStore().get(callControlId)
  if (!s) return
  getStore().set(callControlId, { ...s, ...patch })
}

export function deleteSession(callControlId: string) {
  getStore().delete(callControlId)
}

export function addTranscriptMessage(
  callControlId: string,
  role: 'user' | 'assistant',
  content: string
) {
  const s = getStore().get(callControlId)
  if (!s) return
  s.transcript.push({ role, content, ts: new Date() })
}
