import { NextRequest, NextResponse } from 'next/server'
import { insertFaq } from '@/lib/db'
export async function POST(req: NextRequest) {
  try {
    const { question, answer, business_id } = await req.json()
    const faq = await insertFaq(question, answer, business_id)
    return NextResponse.json({ faq })
  } catch (e: any) { return NextResponse.json({ error: e.message }, { status: 500 }) }
}
