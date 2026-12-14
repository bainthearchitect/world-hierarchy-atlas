import { buildSearchDocs } from '@/data/queries';

export const dynamic = 'force-static';

export function GET() {
  return new Response(JSON.stringify(buildSearchDocs()), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
}
