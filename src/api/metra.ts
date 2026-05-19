import { Arrival } from '@/types';

// Metra GTFS-Realtime feed. Requires HTTP Basic auth with a free
// username/password registered at https://metrarail.com/developers.
//
// Phase 1: stub. Phase 2 will fetch and decode protobuf trip updates
// via `protobufjs`, then surface Metra arrivals through the same
// `Arrival` type the CTA client returns.

const BASE = 'https://gtfsapi.metrarail.com/gtfs';

function auth(): string {
  const u = process.env.EXPO_PUBLIC_METRA_USERNAME;
  const p = process.env.EXPO_PUBLIC_METRA_PASSWORD;
  if (!u || !p) {
    throw new Error(
      'Metra credentials missing. Set EXPO_PUBLIC_METRA_USERNAME and EXPO_PUBLIC_METRA_PASSWORD',
    );
  }
  // btoa is available in Hermes; fall back to Buffer in tests.
  if (typeof btoa === 'function') return `Basic ${btoa(`${u}:${p}`)}`;
  return `Basic ${Buffer.from(`${u}:${p}`).toString('base64')}`;
}

export async function getMetraTripUpdatesRaw(): Promise<ArrayBuffer> {
  const res = await fetch(`${BASE}/tripUpdates`, {
    headers: { Authorization: auth() },
  });
  if (!res.ok) throw new Error(`Metra: HTTP ${res.status}`);
  return res.arrayBuffer();
}

export async function getMetraArrivals(_stopId: string): Promise<Arrival[]> {
  // TODO(phase-2): decode GTFS-RT FeedMessage with protobufjs and filter
  // by stopId. Returning empty list keeps the UI alive in the meantime.
  return [];
}
