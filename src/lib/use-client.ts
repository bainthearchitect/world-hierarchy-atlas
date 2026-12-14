'use client';

import { useSyncExternalStore } from 'react';

const subscribe = () => () => {};

/**
 * False during static prerender and hydration, true afterwards. Components key their stateful
 * children on this value so that state derived from browser-only sources (URL, localStorage)
 * is initialised once on the client without hydration mismatches or setState-in-effect.
 */
export function useIsClient(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
}
