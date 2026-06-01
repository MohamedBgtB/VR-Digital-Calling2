import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase-server'
import { deprovisionNumber } from '@/lib/telnyx-provisioner'

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id }  = await params
    const sb      = await createClient()
    const updates = await req.json()
    const { error } = await sb.from('phone_numbers').update(updates).eq('id', id)
    if (error) throw error
    return NextResponse.json({ success: true })
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const sb     = await createClient()

    // Get number before deleting so we can deprovision
    const { data: numRow } = await sb
      .from('phone_numbers')
      .select('number, carrier')
      .eq('id', id)
      .single()

    const { error } = await sb.from('phone_numbers').delete().eq('id', id)
    if (error) throw error

    // Auto-deprovision from Telnyx if applicable
    if (numRow?.number && numRow?.carrier === 'Telnyx' && process.env.TELNYX_API_KEY) {
      deprovisionNumber(numRow.number).catch(console.error)
    }

    return NextResponse.json({ success: true })
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
}
