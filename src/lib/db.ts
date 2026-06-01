/**
 * db.ts
 * All database operations — called from API routes and Server Components.
 * Uses the server-side Supabase client (reads cookies for auth).
 */
import { createClient } from './supabase-server'

// ─── Businesses ───────────────────────────────────────────────────────────────

export async function getBusinesses() {
  const sb = await createClient()
  const { data, error } = await sb.from('businesses').select('*').order('created_at', { ascending: false })
  if (error) throw error
  return data ?? []
}

export async function upsertBusiness(payload: {
  name: string; phone?: string; greeting_ar?: string
  greeting_en?: string; language?: string; ai_context?: string
}) {
  const sb = await createClient()
  const { data: { user } } = await sb.auth.getUser()
  if (!user) throw new Error('Not authenticated')

  const { data, error } = await sb
    .from('businesses')
    .upsert({ ...payload, user_id: user.id }, { onConflict: 'phone' })
    .select().single()
  if (error) throw error
  return data
}

// ─── Agents ───────────────────────────────────────────────────────────────────

export async function getAgents() {
  const sb = await createClient()
  const { data, error } = await sb
    .from('agents')
    .select('*, businesses(name)')
    .order('created_at', { ascending: false })
  if (error) throw error
  return data ?? []
}

export async function createAgent(payload: {
  name: string; business_id?: string; voice?: string
  languages?: string[]; greeting?: string; status?: string
}) {
  const sb = await createClient()
  const { data: { user } } = await sb.auth.getUser()
  if (!user) throw new Error('Not authenticated')
  const { data, error } = await sb.from('agents').insert({ ...payload, user_id: user.id }).select().single()
  if (error) throw error
  return data
}

export async function updateAgentStatus(id: string, status: 'active' | 'paused') {
  const sb = await createClient()
  const { error } = await sb.from('agents').update({ status }).eq('id', id)
  if (error) throw error
}

// ─── Call Logs ────────────────────────────────────────────────────────────────

export async function getCallLogs(limit = 50) {
  const sb = await createClient()
  const { data, error } = await sb
    .from('call_logs')
    .select('*, businesses(name), agents(name)')
    .order('created_at', { ascending: false })
    .limit(limit)
  if (error) throw error
  return data ?? []
}

export async function insertCallLog(payload: {
  business_id?: string; agent_id?: string; call_sid?: string
  caller?: string; language?: string; duration_sec?: number
  status?: string; transcript?: object[]; recording_url?: string
}) {
  const sb = await createClient()
  const { data: { user } } = await sb.auth.getUser()
  if (!user) throw new Error('Not authenticated')
  const { data, error } = await sb.from('call_logs').insert({ ...payload, user_id: user.id }).select().single()
  if (error) throw error
  return data
}

// ─── Knowledge ────────────────────────────────────────────────────────────────

export async function getKnowledgeDocs() {
  const sb = await createClient()
  const { data, error } = await sb
    .from('knowledge_docs')
    .select('*, businesses(name)')
    .order('created_at', { ascending: false })
  if (error) throw error
  return data ?? []
}

export async function getFaqs() {
  const sb = await createClient()
  const { data, error } = await sb
    .from('faqs')
    .select('*, businesses(name)')
    .order('created_at', { ascending: false })
  if (error) throw error
  return data ?? []
}

export async function insertFaq(question: string, answer: string, business_id?: string) {
  const sb = await createClient()
  const { data: { user } } = await sb.auth.getUser()
  if (!user) throw new Error('Not authenticated')
  const { data, error } = await sb.from('faqs').insert({ question, answer, business_id, user_id: user.id }).select().single()
  if (error) throw error
  return data
}

export async function deleteFaq(id: string) {
  const sb = await createClient()
  const { error } = await sb.from('faqs').delete().eq('id', id)
  if (error) throw error
}

// ─── Phone Numbers ────────────────────────────────────────────────────────────

export async function getPhoneNumbers() {
  const sb = await createClient()
  const { data, error } = await sb
    .from('phone_numbers')
    .select('*, businesses(name), agents(name)')
    .order('created_at', { ascending: false })
  if (error) throw error
  return data ?? []
}

export async function insertPhoneNumber(payload: {
  number: string; carrier?: string; business_id?: string; agent_id?: string
}) {
  const sb = await createClient()
  const { data: { user } } = await sb.auth.getUser()
  if (!user) throw new Error('Not authenticated')
  const { data, error } = await sb.from('phone_numbers').insert({ ...payload, user_id: user.id }).select().single()
  if (error) throw error
  return data
}

// ─── Analytics ────────────────────────────────────────────────────────────────

export async function getAnalytics(days = 7) {
  const sb = await createClient()
  const from = new Date(); from.setDate(from.getDate() - days)
  const { data, error } = await sb
    .from('analytics_daily')
    .select('*')
    .gte('date', from.toISOString().split('T')[0])
    .order('date', { ascending: true })
  if (error) throw error
  return data ?? []
}

export async function upsertAnalyticsDay(date: string, increment: {
  total?: number; resolved?: number; transferred?: number; missed?: number
}) {
  const sb = await createClient()
  const { data: { user } } = await sb.auth.getUser()
  if (!user) return

  // Try update first
  const { data: existing } = await sb.from('analytics_daily').select('*').eq('user_id', user.id).eq('date', date).single()
  if (existing) {
    await sb.from('analytics_daily').update({
      total_calls:  (existing.total_calls  ?? 0) + (increment.total      ?? 0),
      resolved:     (existing.resolved     ?? 0) + (increment.resolved   ?? 0),
      transferred:  (existing.transferred  ?? 0) + (increment.transferred ?? 0),
      missed:       (existing.missed       ?? 0) + (increment.missed     ?? 0),
    }).eq('id', existing.id)
  } else {
    await sb.from('analytics_daily').insert({
      user_id: user.id, date,
      total_calls: increment.total ?? 0,
      resolved:    increment.resolved ?? 0,
      transferred: increment.transferred ?? 0,
      missed:      increment.missed ?? 0,
    })
  }
}

// ─── Subscription ─────────────────────────────────────────────────────────────

export async function getSubscription() {
  const sb = await createClient()
  const { data, error } = await sb.from('subscriptions').select('*').single()
  if (error) return null
  return data
}

// ─── Overview stats ───────────────────────────────────────────────────────────

export async function getOverviewStats() {
  const sb = await createClient()
  const today = new Date().toISOString().split('T')[0]

  const [{ count: totalToday }, { count: resolvedToday }, { count: missedToday }, agents, subscription] =
    await Promise.all([
      sb.from('call_logs').select('*', { count: 'exact', head: true }).gte('created_at', today),
      sb.from('call_logs').select('*', { count: 'exact', head: true }).gte('created_at', today).eq('status', 'Resolved'),
      sb.from('call_logs').select('*', { count: 'exact', head: true }).gte('created_at', today).eq('status', 'Missed'),
      sb.from('agents').select('id, name, calls_total, calls_resolved, status').order('calls_total', { ascending: false }).limit(5),
      getSubscription(),
    ])

  return {
    totalToday:    totalToday    ?? 0,
    resolvedToday: resolvedToday ?? 0,
    missedToday:   missedToday   ?? 0,
    resolutionRate: totalToday ? Math.round(((resolvedToday ?? 0) / totalToday) * 100) : 0,
    topAgents:      agents.data  ?? [],
    subscription,
  }
}
