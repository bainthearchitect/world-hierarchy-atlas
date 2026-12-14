import { entitiesCsv } from '@/data/exports';

export const dynamic = 'force-static';

export function GET() {
  // BOM so spreadsheet software detects UTF-8.
  return new Response('﻿' + entitiesCsv(), { headers: { 'Content-Type': 'text/csv; charset=utf-8' } });
}
