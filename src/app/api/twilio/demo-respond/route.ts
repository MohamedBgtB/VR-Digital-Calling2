/**
 * POST /api/twilio/demo-respond?slot=1&sid=xxx
 *
 * The real AI loop for demo calls.
 * - Reads caller's speech (transcribed by Twilio)
 * - Loads the demo slot context
 * - Sends to OpenAI with the business context as system prompt
 * - Converts response to voice and plays it back
 * - Loops until call ends
 */
import { NextRequest, NextResponse } from 'next/server'
import { getSlot } from '@/lib/demo-store'
import { getAIResponse, detectLanguage, textToSpeech } from '@/lib/ai'

// Per-call conversation history (in-memory for demo)
const histories = new Map<string, { role: 'user' | 'assistant'; content: string }[]>()

function esc(s: string) {
  return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
}

export async function POST(req: NextRequest) {
  const body       = await req.formData()
  const speechText = body.get('SpeechResult')?.toString()?.trim() ?? ''
  const confidence = parseFloat(body.get('Confidence')?.toString() ?? '0')
  const callSid    = body.get('CallSid')?.toString() ?? ''

  const url      = new URL(req.url)
  const slotId   = url.searchParams.get('slot') ?? '1'
  const baseUrl  = process.env.NEXT_PUBLIC_APP_URL ?? `https://${req.headers.get('host')}`

  const slot = getSlot(slotId)

  // ── Guard: empty / unclear speech ──────────────────────────────────────────
  if (!speechText || confidence < 0.25) {
    const voice = slot?.language === 'en' ? 'Polly.Joanna' : 'Polly.Zeina'
    const lang  = slot?.language === 'en' ? 'en-US' : 'ar-SA'
    const retry = slot?.language === 'en'
      ? "Sorry, I didn't catch that. Could you say it again?"
      : 'عذراً، لم أفهم. هل يمكنك التكرار؟'

    const twiml = `<?xml version="1.0" encoding="UTF-8"?>
<Response>
  <Say voice="${voice}" language="${lang}">${esc(retry)}</Say>
  <Gather input="speech" action="${baseUrl}/api/twilio/demo-respond?slot=${slotId}&amp;sid=${callSid}"
    method="POST" timeout="6" speechTimeout="auto" language="ar-SA en-US" enhanced="true">
    <Pause length="1"/>
  </Gather>
</Response>`
    return new NextResponse(twiml, { headers: { 'Content-Type': 'text/xml' } })
  }

  // ── Load business context ───────────────────────────────────────────────────
  if (!slot) {
    return new NextResponse(
      `<?xml version="1.0" encoding="UTF-8"?><Response><Say>Demo slot not found.</Say><Hangup/></Response>`,
      { headers: { 'Content-Type': 'text/xml' } }
    )
  }

  // ── Detect language ─────────────────────────────────────────────────────────
  const detectedLang = detectLanguage(speechText)

  // ── Get or init conversation history ───────────────────────────────────────
  const histKey = `${callSid}-${slotId}`
  if (!histories.has(histKey)) histories.set(histKey, [])
  const history = histories.get(histKey)!

  history.push({ role: 'user', content: speechText })

  // ── Build system prompt from slot context ───────────────────────────────────
  const langNote = detectedLang === 'ar'
    ? 'The caller is speaking Arabic. Respond ONLY in Arabic (Gulf dialect). Keep it SHORT — max 2 sentences.'
    : 'The caller is speaking English. Respond ONLY in English. Keep it SHORT — max 2 sentences.'

  const systemPrompt = `You are an AI receptionist for "${slot.name}".
Answer customer questions naturally and helpfully, like a professional human receptionist would on the phone.
${langNote}
Never say you are an AI. If you cannot answer something, say you will pass the message to the team.
If the caller wants a human, say you will transfer them now and end your reply with [TRANSFER].
If the conversation is clearly finished, end with [END].

BUSINESS KNOWLEDGE — use this to answer all questions:
${slot.context}`

  // ── Call OpenAI ─────────────────────────────────────────────────────────────
  let aiText: string
  try {
    aiText = await getAIResponse(history, systemPrompt)
  } catch (err) {
    console.error('[OpenAI Error]', err)
    aiText = detectedLang === 'ar'
      ? 'عذراً، حدث خطأ تقني. سنتصل بك قريباً.'
      : 'Sorry, a technical issue occurred. We will call you back shortly.'
  }

  // Save AI response to history
  history.push({ role: 'assistant', content: aiText })

  // Keep history from growing too long (last 10 exchanges)
  if (history.length > 20) history.splice(0, 2)

  const shouldTransfer = aiText.includes('[TRANSFER]')
  const shouldEnd      = aiText.includes('[END]')
  const cleanText      = aiText.replace(/\[TRANSFER\]|\[END\]/g, '').trim()

  console.log(`[Demo AI] Slot:${slotId} | Q:"${speechText}" | A:"${cleanText}"`)

  // ── Convert to speech ───────────────────────────────────────────────────────
  const voice    = detectedLang === 'ar' ? 'Polly.Zeina'   : 'Polly.Joanna'
  const langAttr = detectedLang === 'ar' ? 'ar-SA'          : 'en-US'

  // Try ElevenLabs first, fall back to Twilio Polly
  let playTag: string

  if (process.env.ELEVENLABS_API_KEY) {
    try {
      const audioBuffer = await textToSpeech(cleanText, detectedLang)
      demoAudioCache.set(histKey, audioBuffer)
      const audioUrl = `${baseUrl}/api/twilio/demo-audio?key=${encodeURIComponent(histKey)}&t=${Date.now()}`
      playTag = `<Play>${audioUrl}</Play>`
    } catch {
      playTag = `<Say voice="${voice}" language="${langAttr}">${esc(cleanText)}</Say>`
    }
  } else {
    playTag = `<Say voice="${voice}" language="${langAttr}">${esc(cleanText)}</Say>`
  }

  // ── Build TwiML response ────────────────────────────────────────────────────
  if (shouldTransfer) {
    histories.delete(histKey)
    const transferTo = process.env.TRANSFER_PHONE_NUMBER ?? ''
    const twiml = `<?xml version="1.0" encoding="UTF-8"?>
<Response>
  ${playTag}
  ${transferTo ? `<Dial>${transferTo}</Dial>` : '<Say voice="Polly.Joanna" language="en-US">No transfer number configured. Goodbye.</Say>'}
  <Hangup/>
</Response>`
    return new NextResponse(twiml, { headers: { 'Content-Type': 'text/xml' } })
  }

  if (shouldEnd) {
    histories.delete(histKey)
    const twiml = `<?xml version="1.0" encoding="UTF-8"?>
<Response>
  ${playTag}
  <Hangup/>
</Response>`
    return new NextResponse(twiml, { headers: { 'Content-Type': 'text/xml' } })
  }

  // Continue the conversation loop
  const twiml = `<?xml version="1.0" encoding="UTF-8"?>
<Response>
  ${playTag}
  <Gather
    input="speech"
    action="${baseUrl}/api/twilio/demo-respond?slot=${slotId}&amp;sid=${callSid}"
    method="POST"
    timeout="6"
    speechTimeout="auto"
    language="ar-SA en-US"
    enhanced="true"
  >
    <Pause length="1"/>
  </Gather>
  <Redirect method="POST">${baseUrl}/api/twilio/demo-respond?slot=${slotId}&amp;sid=${callSid}&amp;empty=1</Redirect>
</Response>`

  return new NextResponse(twiml, { headers: { 'Content-Type': 'text/xml' } })
}

// Audio cache for ElevenLabs audio
export const demoAudioCache = new Map<string, Buffer>()
