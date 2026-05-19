import { Arrival } from '@/types';

const BASE = 'https://lapi.transitchicago.com/api/1.0';

function getKey(): string {
  const k = process.env.EXPO_PUBLIC_CTA_TRAIN_KEY;
  if (!k) {
    throw new Error(
      'CTA train API key missing. Set EXPO_PUBLIC_CTA_TRAIN_KEY in .env',
    );
  }
  return k;
}

interface RawEta {
  staId: string;
  stpId: string;
  staNm: string;
  stpDe: string;
  rn: string;
  rt: string;
  destSt: string;
  destNm: string;
  trDr: string;
  prdt: string;
  arrT: string;
  isApp: string;
  isDly: string;
  isSch: string;
  isFlt: string;
  flags: string | null;
  lat?: string;
  lon?: string;
  heading?: string;
}

interface ArrivalsResponse {
  ctatt: {
    tmst: string;
    errCd: string;
    errNm: string | null;
    eta?: RawEta[];
  };
}

function parseCtaDate(s: string): Date {
  // CTA returns "YYYY-MM-DDTHH:MM:SS" in America/Chicago, no offset.
  // We treat it as local time on the device, which is correct in Chicago.
  return new Date(s);
}

function toArrival(raw: RawEta): Arrival {
  return {
    id: `${raw.rn}-${raw.stpId}-${raw.arrT}`,
    agency: 'cta-train',
    route: raw.rt,
    routeLabel: raw.rt,
    destination: raw.destNm,
    runNumber: raw.rn,
    arrivalTime: parseCtaDate(raw.arrT),
    predictionTime: parseCtaDate(raw.prdt),
    isApproaching: raw.isApp === '1',
    isDelayed: raw.isDly === '1',
    isScheduled: raw.isSch === '1',
  };
}

export async function getArrivalsByStation(
  mapid: string,
  opts: { max?: number; route?: string } = {},
): Promise<Arrival[]> {
  const params = new URLSearchParams({
    key: getKey(),
    mapid,
    outputType: 'JSON',
  });
  if (opts.max) params.set('max', String(opts.max));
  if (opts.route) params.set('rt', opts.route);

  const res = await fetch(`${BASE}/ttarrivals.aspx?${params}`);
  if (!res.ok) {
    throw new Error(`CTA arrivals: HTTP ${res.status}`);
  }
  const data = (await res.json()) as ArrivalsResponse;
  if (data.ctatt.errCd !== '0') {
    throw new Error(`CTA arrivals error: ${data.ctatt.errNm ?? 'unknown'}`);
  }
  return (data.ctatt.eta ?? []).map(toArrival);
}

export async function followRun(runNumber: string): Promise<Arrival[]> {
  const params = new URLSearchParams({
    key: getKey(),
    runnumber: runNumber,
    outputType: 'JSON',
  });
  const res = await fetch(`${BASE}/ttfollow.aspx?${params}`);
  if (!res.ok) throw new Error(`CTA follow: HTTP ${res.status}`);
  const data = (await res.json()) as ArrivalsResponse;
  if (data.ctatt.errCd !== '0') {
    throw new Error(`CTA follow error: ${data.ctatt.errNm ?? 'unknown'}`);
  }
  return (data.ctatt.eta ?? []).map(toArrival);
}

export async function getPositions(routes: string[]): Promise<RawEta[]> {
  const params = new URLSearchParams({
    key: getKey(),
    rt: routes.join(','),
    outputType: 'JSON',
  });
  const res = await fetch(`${BASE}/ttpositions.aspx?${params}`);
  if (!res.ok) throw new Error(`CTA positions: HTTP ${res.status}`);
  const data = (await res.json()) as { ctatt: { route?: unknown[] } };
  return (data.ctatt.route ?? []) as RawEta[];
}
