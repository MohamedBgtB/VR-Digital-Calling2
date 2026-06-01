import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

export async function POST(req: NextRequest) {
  const body = await req.json()
  const { name, phone, greeting_ar, greeting_en, language, ai_context } = body

  if (!name || !phone) {
    return NextResponse.json({ error: 'name and phone are required' }, { status: 400 })
  }

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  )

  const { data, error } = await supabase
    .from('businesses')
    .upsert(
      { name, phone, greeting_ar, greeting_en, language, ai_context },
      { onConflict: 'phone' }
    )
    .select()
    .single()

  if (error) {
    console.error('[Save Business]', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json({ success: true, business: data })
}
