/**
 * supabase.ts
 * Database helpers for businesses and call sessions.
 */
import { createClient } from '@supabase/supabase-js'
import type { BusinessContext, Message } from './ai'

// Server-side client (uses service role for full access)
export function getSupabaseServer() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  )
}

/**
 * Look up a business by the Twilio number that was dialled.
 * e.g. caller dials +97444440000 → returns Al Mourjan restaurant context
 */
export async function getBusinessByPhone(phone: string): Promise<BusinessContext | null> {
  const supabase = getSupabaseServer()
  const { data, error } = await supabase
    .from('businesses')
    .select('*')
    .eq('phone', phone)
    .single()

  if (error || !data) {
    console.error('[Supabase] Business not found for phone:', phone, error)
    return null
  }

  return data as BusinessContext
}

/**
 * Get or create a call session — stores the full conversation history.
 */
export async function getOrCreateSession(callSid: string, businessId: string, caller: string) {
  const supabase = getSupabaseServer()

  const { data: existing } = await supabase
    .from('call_sessions')
    .select('*')
    .eq('call_sid', callSid)
    .single()

  if (existing) return existing

  const { data: created, error } = await supabase
    .from('call_sessions')
    .insert({ call_sid: callSid, business_id: businessId, caller, messages: [] })
    .select()
    .single()

  if (error) throw new Error('Failed to create session: ' + error.message)
  return created
}

/**
 * Append a message to the session's conversation history.
 */
export async function appendMessage(callSid: string, message: Message) {
  const supabase = getSupabaseServer()

  const { data: session } = await supabase
    .from('call_sessions')
    .select('messages')
    .eq('call_sid', callSid)
    .single()

  const messages: Message[] = session?.messages ?? []
  messages.push(message)

  await supabase
    .from('call_sessions')
    .update({ messages, language: message.role === 'user' ? undefined : undefined })
    .eq('call_sid', callSid)
}

/**
 * Get the full message history for a call.
 */
export async function getMessages(callSid: string): Promise<Message[]> {
  const supabase = getSupabaseServer()
  const { data } = await supabase
    .from('call_sessions')
    .select('messages')
    .eq('call_sid', callSid)
    .single()

  return (data?.messages as Message[]) ?? []
}

/**
 * Mark call as ended.
 */
export async function endSession(callSid: string, status = 'completed') {
  const supabase = getSupabaseServer()
  await supabase
    .from('call_sessions')
    .update({ status })
    .eq('call_sid', callSid)
}
