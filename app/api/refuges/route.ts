import { NextResponse } from 'next/server'
import { getAllRefuges } from '@/lib/approved-refuges'

export const runtime = 'nodejs'

export async function GET() {
  return NextResponse.json({ refuges: getAllRefuges() })
}
