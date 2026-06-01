/**
 * openai-realtime.ts
 *
 * Manages a WebSocket connection to OpenAI Realtime API.
 * Handles the full conversation loop:
 *   - Send audio chunks from the caller
 *   - Receive audio chunks back from OpenAI
 *   - Pipe everything through to Telnyx
 *
 * OpenAI Realtime API docs:
 * https://platform.openai.com/docs/guides/realtime
 */

import WebSocket from 'ws'

export interface RealtimeSession {
  ws: WebSocket
  sessionId: string
  send: (audio: Buffer) => void
  close: () => void
}

export interface RealtimeCallbacks {
  onAudioDelta:  (audioBase64: string) => void
  onTranscript:  (text: string, role: 'user' | 'assistant') => void
  onError:       (err: Error) => void
  onClose:       () => void
}

/**
 * Create an OpenAI Realtime session for a call.
 * businessContext = the ai_context string from the business profile.
 */
export function createRealtimeSession(
  businessContext: string,
  businessName: string,
  language: 'ar' | 'en' | 'both',
  callbacks: RealtimeCallbacks
): RealtimeSession {
  const OPENAI_API_KEY = process.env.OPENAI_API_KEY!

  const ws = new WebSocket(
    'wss://api.openai.com/v1/realtime?model=gpt-4o-realtime-preview-2024-10-01',
    {
      headers: {
        'Authorization': `Bearer ${OPENAI_API_KEY}`,
        'OpenAI-Beta':   'realtime=v1',
      },
    }
  )

  const langInstruction =
    language === 'ar'   ? 'Always respond in Arabic (Gulf dialect). Keep replies short — 1-2 sentences max for phone calls.' :
    language === 'en'   ? 'Always respond in English. Keep replies short — 1-2 sentences max for phone calls.' :
    'Detect the caller\'s language and respond in the same language (Arabic or English). Keep replies short — 1-2 sentences.'

  const systemPrompt = `You are an AI receptionist for "${businessName}".
Answer customer calls naturally and helpfully, exactly like a professional human receptionist.
${langInstruction}
Never say you are an AI. If asked, say you are the ${businessName} assistant.
If the caller asks to speak to a human, say you will transfer them and end with [TRANSFER].
If the call is complete, end with [END].

BUSINESS INFORMATION — answer all questions from this:
${businessContext}`

  let sessionId = ''

  ws.on('open', () => {
    // Configure the session
    ws.send(JSON.stringify({
      type: 'session.update',
      session: {
        modalities:         ['text', 'audio'],
        instructions:       systemPrompt,
        voice:              language === 'en' ? 'alloy' : 'shimmer', // shimmer sounds more natural for Arabic
        input_audio_format: 'g711_ulaw',   // Telnyx sends G.711 μ-law
        output_audio_format:'g711_ulaw',   // Send G.711 μ-law back to Telnyx
        input_audio_transcription: { model: 'whisper-1' },
        turn_detection: {
          type:               'server_vad',  // OpenAI detects when caller stops speaking
          threshold:          0.5,
          prefix_padding_ms:  300,
          silence_duration_ms:600,
        },
        temperature: 0.7,
      },
    }))
  })

  ws.on('message', (raw: Buffer) => {
    try {
      const event = JSON.parse(raw.toString())

      switch (event.type) {
        case 'session.created':
          sessionId = event.session.id
          console.log(`[Realtime] Session created: ${sessionId}`)
          break

        case 'response.audio.delta':
          // OpenAI is sending audio back — pipe to Telnyx
          if (event.delta) {
            callbacks.onAudioDelta(event.delta)
          }
          break

        case 'conversation.item.input_audio_transcription.completed':
          // What the caller said (transcribed)
          callbacks.onTranscript(event.transcript, 'user')
          break

        case 'response.audio_transcript.done':
          // What the AI said (transcribed)
          callbacks.onTranscript(event.transcript, 'assistant')
          break

        case 'error':
          console.error('[Realtime] OpenAI error:', event.error)
          callbacks.onError(new Error(event.error?.message ?? 'OpenAI Realtime error'))
          break
      }
    } catch (err) {
      console.error('[Realtime] Parse error:', err)
    }
  })

  ws.on('error', (err) => {
    console.error('[Realtime] WebSocket error:', err)
    callbacks.onError(err)
  })

  ws.on('close', () => {
    console.log(`[Realtime] Session closed: ${sessionId}`)
    callbacks.onClose()
  })

  return {
    ws,
    sessionId,
    send: (audioBuffer: Buffer) => {
      if (ws.readyState !== WebSocket.OPEN) return
      ws.send(JSON.stringify({
        type:  'input_audio_buffer.append',
        audio: audioBuffer.toString('base64'),
      }))
    },
    close: () => {
      if (ws.readyState === WebSocket.OPEN) ws.close()
    },
  }
}
