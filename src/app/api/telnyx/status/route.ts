/**
 * POST /api/telnyx/status
 *
 * Telnyx posts call status events here (hangup, recording, etc.)
 * Used as a fallback to ensure calls are saved even if stream closes cleanly.
 */
import { NextRequest, NextResponse } from 'next/server'
import { getSession, deleteSession } from '@/lib/call-sessions'

export async function POST(req: NextRequest) {
  const body  = await req.json()
  const event = body?.data
  if (!event) return NextResponse.json({ ok: true })

  const { event_type, payload } = event

  if (event_type === 'call.hangup') {
    const { call_control_id, hangup_cause } = payload
    console.log(`[Status] Call ended: ${call_control_id} — ${hangup_cause}`)

    const session = getSession(call_control_id)
    if (session?.realtime) {
      session.realtime.close()
    }
    deleteSession(call_control_id)
  }

  return NextResponse.json({ ok: true })
}
