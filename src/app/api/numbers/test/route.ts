/**
 * POST /api/numbers/test
 * Triggers a test call via Telnyx to verify the number is set up correctly.
 */
import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase-server'

export async function POST(req: NextRequest) {
  try {
    const sb = await createClient()
    const { data: { user } } = await sb.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { number_id } = await req.json()

    const { data: numRow } = await sb
      .from('phone_numbers')
      .select('*, businesses(*)')
      .eq('id', number_id)
      .single()

    if (!numRow) return NextResponse.json({ error: 'Number not found' }, { status: 404 })

    // Make a real test call via Telnyx
    const res = await fetch('https://api.telnyx.com/v2/calls', {
      method: 'POST',
      headers: {
        'Content-Type':  'application/json',
        'Authorization': `Bearer ${process.env.TELNYX_API_KEY}`,
      },
      body: JSON.stringify({
        connection_id: process.env.TELNYX_APP_ID,
        to:            numRow.number,
        from:          process.env.TELNYX_PHONE_NUMBER ?? numRow.number,
        timeout_secs:  30,
        webhook_url:   `${process.env.NEXT_PUBLIC_APP_URL}/api/telnyx/voice`,
      }),
    })

    if (!res.ok) {
      const err = await res.text()
      console.error('[Test Call] Telnyx error:', err)
      return NextResponse.json({
        error: 'Telnyx call failed. Check TELNYX_API_KEY and TELNYX_APP_ID in your environment variables.',
      }, { status: 500 })
    }

    return NextResponse.json({
      success: true,
      message: `Test call initiated to ${numRow.number}. Your phone should ring in a few seconds.`,
    })
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
}
