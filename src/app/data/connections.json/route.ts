import { connectionsJson } from '@/data/exports';

export const dynamic = 'force-static';

export function GET() {
  return new Response(JSON.stringify(connectionsJson(), null, 2), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
}
