/**
 * POST /api/demo-sessions/upload
 * Accepts a PDF or TXT file, extracts text, saves to the demo slot.
 */
import { NextRequest, NextResponse } from 'next/server'
import { updateSlot } from '@/lib/demo-store'
import { extractTextFromPdf } from '@/lib/pdf-parser'

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData()
    const file     = formData.get('file') as File | null
    const slotId   = formData.get('slotId')?.toString() ?? '5'
    const name     = formData.get('name')?.toString()   ?? 'Custom Business'
    const greeting = formData.get('greeting')?.toString() ?? 'مرحباً، كيف يمكنني مساعدتكم؟'
    const language = (formData.get('language')?.toString() ?? 'both') as 'ar' | 'en' | 'both'

    if (!file) {
      return NextResponse.json({ error: 'No file uploaded' }, { status: 400 })
    }

    const bytes  = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)
    let context  = ''

    if (file.type === 'application/pdf' || file.name.endsWith('.pdf')) {
      context = await extractTextFromPdf(buffer)
    } else {
      // Plain text / markdown / any text file
      context = buffer.toString('utf-8')
    }

    if (!context.trim()) {
      return NextResponse.json({ error: 'Could not extract text from file' }, { status: 422 })
    }

    // Trim to 8000 chars to stay within OpenAI context window comfortably
    const trimmed = context.slice(0, 8000)

    const updated = updateSlot(slotId, { name, greeting, language, context: trimmed })
    return NextResponse.json({ success: true, slot: updated, charCount: trimmed.length })
  } catch (err: any) {
    console.error('[Upload Error]', err)
    return NextResponse.json({ error: err.message ?? 'Upload failed' }, { status: 500 })
  }
}
