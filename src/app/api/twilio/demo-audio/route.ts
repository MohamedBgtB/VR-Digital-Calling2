/**
 * GET /api/twilio/demo-audio?key=xxx
 * Serves ElevenLabs audio buffer to Twilio <Play> tag.
 */
import { NextRequest, NextResponse } from 'next/server'
import { demoAudioCache } from '../demo-respond/route'

export async function GET(req: NextRequest) {
  const key   = req.nextUrl.searchParams.get('key') ?? ''
  const audio = demoAudioCache.get(key)

  if (!audio) {
    return new NextResponse('Not found', { status: 404 })
  }

  demoAudioCache.delete(key)

  return new NextResponse(audio, {
    headers: {
      'Content-Type':   'audio/mpeg',
      'Content-Length': audio.length.toString(),
      'Cache-Control':  'no-cache',
    },
  })
}
