/**
 * POST /api/telnyx/voice
 *
 * Telnyx calls this when someone dials any number connected to your app.
 * Works for ALL numbers — personal Qatar numbers, demo numbers, any number
 * the business owner has added in the dashboard.
 *
 * Flow:
 * 1. Receive call.initiated event
 * 2. Look up which business/agent owns the called number (from phone_numbers table)
 * 3. Answer the call
 * 4. Start media streaming to /api/telnyx/stream
 * 5. OpenAI Realtime handles the full conversation
 */
import { NextRequest, NextResponse } from 'next/server'
import { createSession } from '@/lib/call-sessions'
import { createClient } from '@/lib/supabase-server'

async function telnyxAction(callControlId: string, action: string, params: object) {
  const url = `https://api.telnyx.com/v2/calls/${callControlId}/actions/${action}`
  const res = await fetch(url, {
    method:  'POST',
    headers: {
      'Content-Type':  'application/json',
      'Authorization': `Bearer ${process.env.TELNYX_API_KEY}`,
    },
    body: JSON.stringify(params),
  })
  if (!res.ok) {
    console.error(`[Telnyx] ${action} failed:`, await res.text())
  }
}

/** Look up number row + business + agent from Supabase */
async function resolveNumber(to: string) {
  try {
    const sb = await createClient()

    // First: check phone_numbers table (numbers added via dashboard)
    const { data: numRow } = await sb
      .from('phone_numbers')
      .select('*, businesses(*), agents(*)')
      .eq('number', to)
      .eq('status', 'active')
      .single()

    if (numRow) {
      return {
        businessId:   numRow.business_id,
        businessName: numRow.businesses?.name ?? 'Business',
        agentName:    numRow.agents?.name,
        aiContext:    numRow.businesses?.ai_context ?? '',
        greeting:     numRow.businesses?.greeting_ar ?? 'مرحباً، كيف يمكنني مساعدتكم؟',
        language:     (numRow.businesses?.language ?? 'both') as 'ar' | 'en' | 'both',
        forwardTo:    numRow.forward_to ?? null,
        userId:       numRow.user_id,
      }
    }

    // Fallback: check businesses table directly (legacy — if number stored there)
    const { data: biz } = await sb
      .from('businesses')
      .select('*')
      .eq('phone', to)
      .single()

    if (biz) {
      return {
        businessId:   biz.id,
        businessName: biz.name,
        agentName:    null,
        aiContext:    biz.ai_context ?? '',
        greeting:     biz.greeting_ar ?? 'مرحباً، كيف يمكنني مساعدتكم؟',
        language:     (biz.language ?? 'both') as 'ar' | 'en' | 'both',
        forwardTo:    null,
        userId:       biz.user_id,
      }
    }
  } catch (err) {
    console.error('[resolveNumber] Error:', err)
  }

  // Default fallback — demo mode
  return {
    businessId:   null,
    businessName: 'VR Digital Calling Demo',
    agentName:    null,
    aiContext:    'You are a helpful AI assistant. Greet the caller and ask how you can help.',
    greeting:     'مرحباً بكم في VR Digital Calling',
    language:     'both' as const,
    forwardTo:    null,
    userId:       null,
  }
}

export async function POST(req: NextRequest) {
  let body: any
  try { body = await req.json() }
  catch { return NextResponse.json({ ok: true }) }

  const event = body?.data
  if (!event) return NextResponse.json({ ok: true })

  const { event_type, payload } = event
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL ?? `https://${req.headers.get('host')}`

  console.log(`[Telnyx Voice] ${event_type} | to:${payload?.to} | cid:${payload?.call_control_id?.slice(0,12)}`)

  switch (event_type) {

    case 'call.initiated': {
      const { call_control_id, call_leg_id, from, to } = payload

      // Look up which business owns this number
      const resolved = await resolveNumber(to)

      // Create in-memory session
      createSession({
        callControlId: call_control_id,
        callLegId:     call_leg_id,
        caller:        from,
        to,
        businessId:    resolved.businessId,
        businessName:  resolved.businessName,
      })

      // Answer immediately
      await telnyxAction(call_control_id, 'answer', {})
      return NextResponse.json({ ok: true })
    }

    case 'call.answered': {
      const { call_control_id, to } = payload

      // Start bidirectional audio stream to our WebSocket
      const wsUrl = baseUrl
        .replace('https://', 'wss://')
        .replace('http://', 'ws://')

      await telnyxAction(call_control_id, 'streaming_start', {
        stream_url:   `${wsUrl}/api/telnyx/stream`,
        stream_track: 'both_tracks',
      })

      return NextResponse.json({ ok: true })
    }

    case 'call.hangup': {
      return NextResponse.json({ ok: true })
    }

    default:
      return NextResponse.json({ ok: true })
  }
}
