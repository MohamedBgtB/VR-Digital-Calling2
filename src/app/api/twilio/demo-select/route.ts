/**
 * POST /api/twilio/demo-select
 *
 * Caller pressed a digit (1–5).
 * Load that demo slot and play the business greeting,
 * then hand off to the AI conversation loop.
 */
import { NextRequest, NextResponse } from 'next/server'
import { getSlot } from '@/lib/demo-store'

function esc(s: string) {
  return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
}

export async function POST(req: NextRequest) {
  const body    = await req.formData()
  const digits  = body.get('Digits')?.toString()?.trim()
  const speech  = body.get('SpeechResult')?.toString()?.toLowerCase() ?? ''
  const callSid = body.get('CallSid')?.toString() ?? ''

  const baseUrl = process.env.NEXT_PUBLIC_APP_URL ?? `https://${req.headers.get('host')}`

  // Map spoken numbers too
  const spokenMap: Record<string, string> = {
    one:'1', two:'2', three:'3', four:'4', five:'5',
    'واحد':'1', 'اثنين':'2', 'ثلاثة':'3', 'أربعة':'4', 'خمسة':'5',
  }
  const slotId = digits || spokenMap[speech] || speech.match(/\d/)?.[0] || '1'
  const slot   = getSlot(slotId)

  if (!slot || !slot.context || slot.context.includes('demo slot')) {
    const twiml = `<?xml version="1.0" encoding="UTF-8"?>
<Response>
  <Say voice="Polly.Joanna" language="en-US">
    Sorry, that demo slot has not been configured yet. 
    Please visit the dashboard and upload business information for slot ${slotId}.
    Returning to the main menu.
  </Say>
  <Redirect method="POST">${baseUrl}/api/twilio/voice</Redirect>
</Response>`
    return new NextResponse(twiml, { headers: { 'Content-Type': 'text/xml' } })
  }

  // Determine voice settings from slot language
  const voice    = slot.language === 'en' ? 'Polly.Joanna' : 'Polly.Zeina'
  const langAttr = slot.language === 'en' ? 'en-US' : 'ar-SA'

  const twiml = `<?xml version="1.0" encoding="UTF-8"?>
<Response>
  <Say voice="${voice}" language="${langAttr}">${esc(slot.greeting)}</Say>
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
  <Say voice="${voice}" language="${langAttr}">
    ${slot.language !== 'en' ? 'لم أسمعك. هل يمكنك الإعادة؟' : "I didn't hear you. Could you repeat that?"}
  </Say>
  <Redirect method="POST">${baseUrl}/api/twilio/demo-select?Digits=${slotId}</Redirect>
</Response>`

  return new NextResponse(twiml, { headers: { 'Content-Type': 'text/xml' } })
}
