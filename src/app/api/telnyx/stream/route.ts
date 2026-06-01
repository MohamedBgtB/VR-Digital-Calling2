/**
 * GET /api/telnyx/stream  (WebSocket)
 *
 * Bridges Telnyx audio ↔ OpenAI Realtime for ANY number.
 * The session (created in /voice) tells us which business context to load.
 */
import { NextRequest } from 'next/server'
import { getSession, updateSession, addTranscriptMessage, deleteSession } from '@/lib/call-sessions'
import { createRealtimeSession } from '@/lib/openai-realtime'

export const dynamic = 'force-dynamic'

export async function GET(req: NextRequest) {
  const upgrade = req.headers.get('upgrade')
  if (upgrade?.toLowerCase() !== 'websocket') {
    return new Response('Expected WebSocket upgrade', { status: 426 })
  }

  // @ts-ignore
  const { socket, response } = req as any

  if (socket) {
    let callControlId: string | null = null

    socket.on('data', (data: Buffer) => {
      let event: any
      try { event = JSON.parse(data.toString()) } catch { return }

      switch (event.event) {

        case 'connected':
          console.log('[Stream] Connected')
          break

        case 'start':
          callControlId = event.call_control_id ?? event.start?.call_control_id
          if (!callControlId) break
          updateSession(callControlId, { status: 'active' })
          startAISession(callControlId, socket)
          break

        case 'media': {
          if (!callControlId) break
          const session = getSession(callControlId)
          if (!session?.realtime) break
          const audio = Buffer.from(event.media?.payload ?? '', 'base64')
          if (audio.length > 0) session.realtime.send(audio)
          break
        }

        case 'stop':
          if (callControlId) {
            const session = getSession(callControlId)
            session?.realtime?.close()
            finalizeCall(callControlId).then(() => {
              if (callControlId) deleteSession(callControlId)
            })
          }
          break
      }
    })

    socket.on('close', () => {
      if (callControlId) {
        const session = getSession(callControlId)
        session?.realtime?.close()
        finalizeCall(callControlId).then(() => {
          if (callControlId) deleteSession(callControlId)
        })
      }
    })

    socket.on('error', (e: Error) => console.error('[Stream] Socket error:', e))
  }

  return response
}

async function startAISession(callControlId: string, socket: any) {
  const session = getSession(callControlId)
  if (!session) return

  // Load business context from Supabase
  let aiContext    = 'You are a helpful AI assistant.'
  let businessName = 'VR Digital Calling'
  let language: 'ar' | 'en' | 'both' = 'both'

  try {
    const { createClient } = await import('@/lib/supabase-server')
    const sb = await createClient()

    // Look up via phone_numbers first
    const { data: numRow } = await sb
      .from('phone_numbers')
      .select('forward_to, businesses(name, ai_context, language, greeting_ar, greeting_en)')
      .eq('number', session.to)
      .eq('status', 'active')
      .single()

    if (numRow?.businesses) {
      const biz = numRow.businesses as any
      aiContext    = biz.ai_context    ?? aiContext
      businessName = biz.name          ?? businessName
      language     = biz.language      ?? language
    } else if (session.businessId) {
      const { data: biz } = await sb
        .from('businesses')
        .select('name, ai_context, language')
        .eq('id', session.businessId)
        .single()
      if (biz) {
        aiContext    = biz.ai_context ?? aiContext
        businessName = biz.name       ?? businessName
        language     = biz.language   ?? language
      }
    }
  } catch (err) {
    console.error('[Stream] Context load error:', err)
  }

  updateSession(callControlId, { businessName })

  const realtime = createRealtimeSession(aiContext, businessName, language, {
    onAudioDelta: (audioB64) => {
      if (socket.writable) {
        socket.write(JSON.stringify({
          event: 'media',
          media: { payload: audioB64 },
        }) + '\n')
      }
    },
    onTranscript: (text, role) => {
      addTranscriptMessage(callControlId, role, text)
      console.log(`[Stream|${businessName.slice(0,15)}] ${role}: "${text.slice(0,80)}"`)
    },
    onError: (err) => console.error('[Stream] OpenAI error:', err),
    onClose: ()    => console.log('[Stream] OpenAI closed'),
  })

  updateSession(callControlId, { realtime })
}

async function finalizeCall(callControlId: string) {
  const session = getSession(callControlId)
  if (!session || session.transcript.length === 0) return

  const durationSec = Math.round((Date.now() - session.startedAt.getTime()) / 1000)
  const lastAI      = [...session.transcript].reverse().find(m => m.role === 'assistant')
  const status      =
    lastAI?.content.includes('[TRANSFER]') ? 'Transferred' :
    lastAI?.content.includes('[END]')      ? 'Resolved' :
    durationSec < 8                        ? 'Missed' : 'Resolved'
  const language    = session.transcript.find(m => m.role === 'user')
    ?.content.match(/[\u0600-\u06FF]/) ? 'Arabic' : 'English'

  try {
    const { createClient } = await import('@/lib/supabase-server')
    const sb = await createClient()

    // Get user_id from business
    let userId = null
    if (session.businessId) {
      const { data: biz } = await sb.from('businesses').select('user_id').eq('id', session.businessId).single()
      userId = biz?.user_id ?? null
    }
    if (!userId) {
      const { data: numRow } = await sb.from('phone_numbers').select('user_id').eq('number', session.to).single()
      userId = numRow?.user_id ?? null
    }

    if (userId) {
      await sb.from('call_logs').insert({
        user_id:      userId,
        business_id:  session.businessId,
        call_sid:     callControlId,
        caller:       session.caller,
        language,
        duration_sec: durationSec,
        status,
        transcript:   session.transcript.map(m => ({ role: m.role, content: m.content })),
      })

      const { upsertAnalyticsDay } = await import('@/lib/db')
      const today = new Date().toISOString().split('T')[0]
      await upsertAnalyticsDay(today, {
        total:       1,
        resolved:    status === 'Resolved'    ? 1 : 0,
        transferred: status === 'Transferred' ? 1 : 0,
        missed:      status === 'Missed'      ? 1 : 0,
      })

      console.log(`[Stream] Call saved — ${status} | ${durationSec}s | ${language}`)
    }
  } catch (err) {
    console.error('[Stream] Save error:', err)
  }
}
