/**
 * POST /api/numbers
 *
 * Adds a phone number and automatically:
 * 1. Creates/reuses a Telnyx app
 * 2. Assigns the number to that app via Telnyx API
 * 3. Saves to Supabase
 *
 * Customer only needs their Telnyx API key in env vars.
 * No manual webhook configuration needed.
 */
import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase-server'
import { provisionNumber } from '@/lib/telnyx-provisioner'

export async function POST(req: NextRequest) {
  try {
    const sb = await createClient()
    const { data: { user } } = await sb.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const {
      number, carrier, business_id, agent_id,
      forward_to, mode, status,
    } = await req.json()

    if (!number?.trim()) {
      return NextResponse.json({ error: 'Phone number is required' }, { status: 400 })
    }

    // ── Auto-provision on Telnyx ──────────────────────────────────────────────
    let provisionStatus = 'manual'
    let provisionError  = null
    let telnyxAppId     = null

    if (process.env.TELNYX_API_KEY && carrier === 'Telnyx') {
      console.log(`[Numbers API] Auto-provisioning ${number}...`)
      const result = await provisionNumber(number)

      if (result.success) {
        provisionStatus = 'auto'
        telnyxAppId     = result.appId ?? null
        console.log(`[Numbers API] Provisioned successfully — appId: ${result.appId}`)
      } else {
        // Don't block saving — just flag it so UI can show the error
        provisionError = result.error
        console.warn(`[Numbers API] Auto-provision failed: ${result.error}`)
      }
    }

    // ── Save to Supabase ──────────────────────────────────────────────────────
    const { data, error } = await sb
      .from('phone_numbers')
      .insert({
        user_id:          user.id,
        number:           number.trim(),
        carrier:          carrier          ?? 'Telnyx',
        business_id:      business_id      ?? null,
        agent_id:         agent_id         ?? null,
        forward_to:       forward_to       ?? null,
        mode:             mode             ?? 'forward',
        status:           provisionError   ? 'pending' : (status ?? 'active'),
        telnyx_app_id:    telnyxAppId,
        provision_status: provisionStatus,
      })
      .select('*, businesses(name), agents(name)')
      .single()

    if (error) throw error

    return NextResponse.json({
      number: data,
      provisioned: provisionStatus === 'auto',
      provision_error: provisionError,
    })
  } catch (e: any) {
    console.error('[Numbers API]', e)
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
}
