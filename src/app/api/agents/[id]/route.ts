import { NextRequest, NextResponse } from 'next/server'
import { updateAgentStatus } from '@/lib/db'

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id }    = await params
    const { status } = await req.json()
    await updateAgentStatus(id, status)
    return NextResponse.json({ success: true })
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
}
