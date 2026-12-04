import { NextRequest, NextResponse } from 'next/server';
import { fetchMotivationQuote } from '../../../utils/quote';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const simulate = request.nextUrl.searchParams.get('simulate');
  const result = await fetchMotivationQuote({ simulate });

  if (!result.ok) {
    return NextResponse.json(
      { error: result.error },
      { status: result.status, headers: { 'Cache-Control': 'no-store' } }
    );
  }

  return NextResponse.json(result.data, {
    status: 200,
    headers: { 'Cache-Control': 'no-store' },
  });
}
