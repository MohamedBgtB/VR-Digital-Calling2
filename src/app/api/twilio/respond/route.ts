/**
 * POST /api/twilio/respond
 *
 * The CORE AI loop — called every time the caller finishes speaking.
 * 
 * Flow:
 * 1. Receive caller's speech (already transcribed by Twilio STT)
 * 2. Load conversation history from Supabase
 * 3. Load business context (their FAQs, services, hours, etc.)
 * 4. Send everything to OpenAI → get AI reply
 * 5. Convert AI reply to voice (ElevenLabs or Twilio Polly)
 * 6. Play the voice response, then listen again
 */
import { NextRequest, NextResponse } from 'next/server'
import {
  getBusinessByPhone,
  getMessages,
  appendMessage,
  endSession,
} from '@/lib/supabase'
import {
  getAIResponse,
  buildSystemPrompt,
  detectLanguage,
  textToSpeech,
} from '@/lib/ai'

export async function POST(req: NextRequest) {
  const body        = await req.formData()
  const callSid     = body.get('CallSid')?.toString()        ?? ''
  const to          = body.get('To')?.toString()             ?? ''
  const speechText  = body.get('SpeechResult')?.toString()   ?? ''
  const confidence  = parseFloat(body.get('Confidence')?.toString() ?? '0')

  const baseUrl = process.env.NEXT_PUBLIC_APP_URL ?? `https://${req.headers.get('host')}`

  console.log(`[Respond] SID:${callSid} | Speech:"${speechText}" | Confidence:${confidence}`)

  // ── 1. Handle empty / unclear speech ─────────────────────────────────────
  if (!speechText || confidence < 0.3) {
    const twiml = `<?xml version="1.0" encoding="UTF-8"?>
<Response>
  <Say voice="Polly.Zeina" language="ar-SA">آسف، لم أسمعك بوضوح. هل يمكنك الإعادة؟</Say>
  <Gather input="speech" action="${baseUrl}/api/twilio/respond" method="POST"
    timeout="5" speechTimeout="auto" language="ar-SA en-US" enhanced="true">
    <Pause length="1"/>
  </Gather>
  <Redirect method="POST">${baseUrl}/api/twilio/voice</Redirect>
</Response>`
    return new NextResponse(twiml, { headers: { 'Content-Type': 'text/xml' } })
  }

  // ── 2. Load business context ──────────────────────────────────────────────
  const business = await getBusinessByPhone(to).catch(() => null)

  if (!business) {
    // No business found for this number — generic fallback
    const twiml = `<?xml version="1.0" encoding="UTF-8"?>
<Response>
  <Say voice="Polly.Joanna" language="en-US">
    Sorry, this number is not yet configured. Please contact support.
  </Say>
  <Hangup/>
</Response>`
    return new NextResponse(twiml, { headers: { 'Content-Type': 'text/xml' } })
  }

  // ── 3. Load conversation history ──────────────────────────────────────────
  const history = await getMessages(callSid).catch(() => [])

  // ── 4. Detect language from caller's speech ───────────────────────────────
  const lang = detectLanguage(speechText)

  // ── 5. Save caller's message ──────────────────────────────────────────────
  await appendMessage(callSid, { role: 'user', content: speechText }).catch(console.error)

  // ── 6. Build prompt and call OpenAI ───────────────────────────────────────
  let aiText: string
  try {
    const systemPrompt = buildSystemPrompt(business, lang)
    const updatedHistory = [...history, { role: 'user' as const, content: speechText }]
    aiText = await getAIResponse(updatedHistory, systemPrompt)
  } catch (err) {
    console.error('[AI Error]', err)
    aiText = lang === 'ar'
      ? 'عذراً، حدث خطأ تقني. سنتصل بك قريباً.'
      : 'Sorry, a technical error occurred. We will call you back shortly.'
  }

  console.log(`[AI Response] "${aiText}"`)

  // ── 7. Save AI response ───────────────────────────────────────────────────
  await appendMessage(callSid, { role: 'assistant', content: aiText }).catch(console.error)

  // ── 8. Check for special end signals ─────────────────────────────────────
  const shouldTransfer = aiText.includes('[TRANSFER]')
  const shouldEnd      = aiText.includes('[END]')

  // Clean the text before speaking (remove control tokens)
  const cleanText = aiText.replace(/\[TRANSFER\]|\[END\]/g, '').trim()

  // ── 9. Convert to speech and respond ─────────────────────────────────────
  if (shouldTransfer) {
    await endSession(callSid, 'transferred').catch(console.error)
    const twiml = `<?xml version="1.0" encoding="UTF-8"?>
<Response>
  <Say voice="${lang === 'ar' ? 'Polly.Zeina" language="ar-SA' : 'Polly.Joanna" language="en-US'}">${escapeXml(cleanText)}</Say>
  <Dial>${process.env.TRANSFER_PHONE_NUMBER ?? ''}</Dial>
</Response>`
    return new NextResponse(twiml, { headers: { 'Content-Type': 'text/xml' } })
  }

  if (shouldEnd) {
    await endSession(callSid, 'completed').catch(console.error)
    const twiml = `<?xml version="1.0" encoding="UTF-8"?>
<Response>
  <Say voice="${lang === 'ar' ? 'Polly.Zeina" language="ar-SA' : 'Polly.Joanna" language="en-US'}">${escapeXml(cleanText)}</Say>
  <Hangup/>
</Response>`
    return new NextResponse(twiml, { headers: { 'Content-Type': 'text/xml' } })
  }

  // ── 10. Try ElevenLabs for natural voice, fallback to Twilio Polly ────────
  if (process.env.ELEVENLABS_API_KEY) {
    try {
      const audioBuffer = await textToSpeech(cleanText, lang)

      // Save audio to a temp URL via our audio endpoint
      // (ElevenLabs audio piped through a route Twilio can fetch)
      const audioUrl = `${baseUrl}/api/twilio/audio?sid=${callSid}&t=${Date.now()}`

      // Store audio buffer in memory cache (simple approach)
      audioCache.set(callSid, audioBuffer)

      const twiml = `<?xml version="1.0" encoding="UTF-8"?>
<Response>
  <Play>${audioUrl}</Play>
  <Gather input="speech" action="${baseUrl}/api/twilio/respond" method="POST"
    timeout="5" speechTimeout="auto" language="ar-SA en-US" enhanced="true">
    <Pause length="1"/>
  </Gather>
  <Redirect method="POST">${baseUrl}/api/twilio/voice</Redirect>
</Response>`
      return new NextResponse(twiml, { headers: { 'Content-Type': 'text/xml' } })
    } catch (err) {
      console.warn('[ElevenLabs] Failed, falling back to Polly:', err)
    }
  }

  // ── Fallback: Twilio Polly TTS (no extra cost) ────────────────────────────
  const voice    = lang === 'ar' ? 'Polly.Zeina'   : 'Polly.Joanna'
  const language = lang === 'ar' ? 'ar-SA'          : 'en-US'

  const twiml = `<?xml version="1.0" encoding="UTF-8"?>
<Response>
  <Say voice="${voice}" language="${language}">${escapeXml(cleanText)}</Say>
  <Gather input="speech" action="${baseUrl}/api/twilio/respond" method="POST"
    timeout="5" speechTimeout="auto" language="ar-SA en-US" enhanced="true">
    <Pause length="1"/>
  </Gather>
  <Redirect method="POST">${baseUrl}/api/twilio/voice</Redirect>
</Response>`

  return new NextResponse(twiml, { headers: { 'Content-Type': 'text/xml' } })
}

// Simple in-memory audio cache for ElevenLabs audio passing to Twilio
// In production: use Supabase Storage or S3 instead
const audioCache = new Map<string, Buffer>()

function escapeXml(s: string) {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

// Export cache so audio route can access it
export { audioCache }

// ── Save completed call to Supabase (called from status webhook) ──────────────
export async function saveCallToDb(payload: {
  callSid: string; caller: string; to: string
  durationSec: number; status: string; transcript: any[]
}) {
  try {
    const { createClient } = await import('@/lib/supabase-server')
    const sb = await createClient()
    const { getBusinessByPhone } = await import('@/lib/supabase')
    const business = await getBusinessByPhone(payload.to).catch(() => null)
    if (!business) return

    const { data: { user } } = await sb.auth.getUser()
    if (!user) return

    const language = payload.transcript.find((m: any) => m.role === 'user')
      ? (payload.transcript[0]?.content?.match(/[\u0600-\u06FF]/) ? 'Arabic' : 'English')
      : 'Arabic'

    await sb.from('call_logs').upsert({
      user_id:      user.id,
      business_id:  (business as any).id,
      call_sid:     payload.callSid,
      caller:       payload.caller,
      language,
      duration_sec: payload.durationSec,
      status:       payload.status,
      transcript:   payload.transcript,
    }, { onConflict: 'call_sid' })

    // Update daily analytics
    const today = new Date().toISOString().split('T')[0]
    const { upsertAnalyticsDay } = await import('@/lib/db')
    await upsertAnalyticsDay(today, {
      total: 1,
      resolved:    payload.status === 'Resolved'    ? 1 : 0,
      transferred: payload.status === 'Transferred' ? 1 : 0,
      missed:      payload.status === 'Missed'      ? 1 : 0,
    })
  } catch (err) {
    console.error('[saveCallToDb]', err)
  }
}
