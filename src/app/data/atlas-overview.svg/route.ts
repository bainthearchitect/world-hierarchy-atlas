import { overviewSvg } from '@/data/exports';

export const dynamic = 'force-static';

export function GET() {
  return new Response(overviewSvg(), { headers: { 'Content-Type': 'image/svg+xml; charset=utf-8' } });
}
