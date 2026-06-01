import { NextRequest, NextResponse } from 'next/server'
import { extractTextFromPdf } from '@/lib/pdf-parser'
import { createClient } from '@/lib/supabase-server'

export async function POST(req: NextRequest) {
  try {
    const sb      = await createClient()
    const { data: { user } } = await sb.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const fd          = await req.formData()
    const file        = fd.get('file') as File
    const business_id = fd.get('business_id')?.toString()
    if (!file) return NextResponse.json({ error: 'No file' }, { status: 400 })

    const buffer  = Buffer.from(await file.arrayBuffer())
    let content   = ''
    if (file.name.endsWith('.pdf')) {
      content = await extractTextFromPdf(buffer)
    } else {
      content = buffer.toString('utf-8')
    }

    const { data, error } = await sb.from('knowledge_docs').insert({
      user_id:     user.id,
      business_id: business_id || null,
      file_name:   file.name,
      file_size_kb: Math.round(file.size / 1024),
      content:     content.slice(0, 10000),
      status:      'trained',
    }).select().single()

    if (error) throw error
    return NextResponse.json({ doc: data })
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
}
