/**
 * GET  /api/demo-sessions/slots       → list all slots
 * POST /api/demo-sessions/slots       → update a slot with text content
 */
import { NextRequest, NextResponse } from 'next/server'
import { getAllSlots, updateSlot } from '@/lib/demo-store'

export async function GET() {
  return NextResponse.json({ slots: getAllSlots() })
}

export async function POST(req: NextRequest) {
  const body = await req.json()
  const { id, name, greeting, language, context } = body

  if (!id || !context?.trim()) {
    return NextResponse.json({ error: 'id and context are required' }, { status: 400 })
  }

  const updated = updateSlot(id, {
    name:     name     || `Demo ${id}`,
    greeting: greeting || 'مرحباً، كيف يمكنني مساعدتكم؟',
    language: language || 'both',
    context:  context.trim(),
  })

  return NextResponse.json({ success: true, slot: updated })
}
