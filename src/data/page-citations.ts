import { TIERS } from './tiers';

/** Sources cited on the methodology and about pages (kept here so validation can check them). */
export const METHODOLOGY_SOURCES = ['barkun-2013', 'hofstadter-1964', 'uscinski-parent-2014', 'olmsted-2009'];
export const ABOUT_SOURCES = ['dlm-letter-2023', 'dlm-dsmp', 'wha-brief'];

export const PAGE_CITED_SOURCE_IDS: string[] = [
  ...new Set([...METHODOLOGY_SOURCES, ...ABOUT_SOURCES, ...TIERS.flatMap((t) => t.interpretiveSources)]),
];
