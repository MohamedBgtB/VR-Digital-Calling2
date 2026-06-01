/**
 * POST /api/twilio/status
 * 
 * Receives call status callbacks and voicemail recordings from Twilio.
 * In production: save to Supabase, send Slack/email alert, etc.
 */
import { NextRequest, NextResponse } from 'next/server'

export async function POST(req: NextRequest) {
  const body = await req.formData()

  const callSid      = body.get('CallSid')?.toString()
  const callStatus   = body.get('CallStatus')?.toString()
  const from         = body.get('From')?.toString()
  const duration     = body.get('CallDuration')?.toString()
  const recordingUrl = body.get('RecordingUrl')?.toString()

  console.log('[Twilio Status]', { callSid, callStatus, from, duration, recordingUrl })

  // TODO: Save to Supabase
  // await supabase.from('call_logs').insert({ call_sid: callSid, status: callStatus, caller: from, duration, recording_url: recordingUrl })

  // TODO: Send notification
  // await sendSlackAlert(`New call from ${from} — status: ${callStatus}`)

  return new NextResponse('OK', { status: 200 })
}
