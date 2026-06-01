import { NextRequest, NextResponse } from 'next/server'
import { createAgent } from '@/lib/db'

export async function POST(req: NextRequest) {
  try {
    const body  = await req.json()
    const agent = await createAgent(body)
    return NextResponse.json({ agent })
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
}
