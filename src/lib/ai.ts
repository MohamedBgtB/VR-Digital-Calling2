/**
 * ai.ts
 * Core AI logic — takes conversation history + business context,
 * returns the AI's next response as plain text.
 */

export interface Message {
  role: 'system' | 'user' | 'assistant'
  content: string
}

export interface BusinessContext {
  name: string
  greeting_ar: string
  greeting_en: string
  language: 'arabic' | 'english' | 'both'
  ai_context: string // everything about the business
}

/**
 * Build the system prompt from the business's uploaded info.
 * This is what makes the AI "know" about the specific business.
 */
export function buildSystemPrompt(biz: BusinessContext, detectedLang: 'ar' | 'en'): string {
  const langInstruction = detectedLang === 'ar'
    ? 'You MUST respond ONLY in Arabic (Gulf dialect). Keep responses short, natural, conversational — max 2-3 sentences.'
    : 'You MUST respond ONLY in English. Keep responses short, natural, conversational — max 2-3 sentences.'

  return `You are an AI receptionist and customer service agent for "${biz.name}".
Your job is to answer customer calls exactly as a professional, friendly human receptionist would.

${langInstruction}

IMPORTANT RULES:
- You are speaking on a phone call — keep answers SHORT (2-3 sentences max)
- Never say you are an AI or a bot
- If you don't know something, say you'll pass the message to the team
- Be warm, professional, and helpful
- For appointments/bookings, confirm details and say the team will follow up
- If the caller wants to speak to a human, say "Let me transfer you now" and end with: [TRANSFER]
- If the conversation is complete, end with: [END]

BUSINESS INFORMATION:
${biz.ai_context}

Remember: You are ${biz.name}'s receptionist. Every answer must be based on the business info above.`
}

/**
 * Send the conversation to OpenAI and get the AI's response.
 */
export async function getAIResponse(
  messages: Message[],
  systemPrompt: string
): Promise<string> {
  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
    },
    body: JSON.stringify({
      model: 'gpt-4o-mini',          // fast + cheap, perfect for real-time calls
      max_tokens: 150,               // keep phone responses short
      temperature: 0.7,
      messages: [
        { role: 'system', content: systemPrompt },
        ...messages,
      ],
    }),
  })

  if (!response.ok) {
    const err = await response.text()
    console.error('[OpenAI Error]', err)
    throw new Error('OpenAI request failed')
  }

  const data = await response.json()
  return data.choices[0].message.content.trim()
}

/**
 * Detect language from caller's speech.
 * Simple heuristic — check for Arabic Unicode characters.
 */
export function detectLanguage(text: string): 'ar' | 'en' {
  const arabicPattern = /[\u0600-\u06FF\u0750-\u077F]/
  return arabicPattern.test(text) ? 'ar' : 'en'
}

/**
 * Convert AI text response to speech using ElevenLabs.
 * Returns a publicly accessible audio URL.
 */
export async function textToSpeech(
  text: string,
  language: 'ar' | 'en'
): Promise<Buffer> {
  // Choose voice based on language
  const voiceId = language === 'ar'
    ? (process.env.ELEVENLABS_VOICE_ID_AR ?? 'jBpfuIE2acCO8z3wKNLl') // Arabic voice
    : (process.env.ELEVENLABS_VOICE_ID_EN ?? 'EXAVITQu4vr4xnSDxMaL') // English voice

  const response = await fetch(
    `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}/stream`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'xi-api-key': process.env.ELEVENLABS_API_KEY ?? '',
      },
      body: JSON.stringify({
        text,
        model_id: 'eleven_multilingual_v2', // supports Arabic
        voice_settings: {
          stability: 0.5,
          similarity_boost: 0.75,
          style: 0.0,
          use_speaker_boost: true,
        },
      }),
    }
  )

  if (!response.ok) {
    const err = await response.text()
    console.error('[ElevenLabs Error]', err)
    throw new Error('ElevenLabs TTS failed')
  }

  const arrayBuffer = await response.arrayBuffer()
  return Buffer.from(arrayBuffer)
}
