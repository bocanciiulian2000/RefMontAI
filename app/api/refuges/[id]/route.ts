import { NextResponse } from 'next/server'
import { getRefugeById } from '@/lib/approved-refuges'

export const runtime = 'nodejs'

interface RefugeRouteContext {
  params: Promise<{ id: string }>
}

export async function GET(_request: Request, context: RefugeRouteContext) {
  const { id } = await context.params
  const refuge = getRefugeById(id)

  if (!refuge) {
    return NextResponse.json({ error: 'Refugiul nu există.' }, { status: 404 })
  }

  return NextResponse.json({ refuge })
}
