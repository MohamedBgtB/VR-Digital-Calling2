/**
 * GET /api/twilio/audio?sid=xxx
 *
 * Serves the ElevenLabs audio buffer to Twilio's <Play> tag.
 * Twilio fetches this URL to play the AI voice to the caller.
 */
import { NextRequest, NextResponse } from 'next/server'
import { audioCache } from '../respond/route'

export async function GET(req: NextRequest) {
  const sid = req.nextUrl.searchParams.get('sid') ?? ''
  const audio = audioCache.get(sid)

  if (!audio) {
    return new NextResponse('Audio not found', { status: 404 })
  }

  // Clean up after serving
  audioCache.delete(sid)

  return new NextResponse(audio, {
    headers: {
      'Content-Type': 'audio/mpeg',
      'Content-Length': audio.length.toString(),
      'Cache-Control': 'no-cache',
    },
  })
}
