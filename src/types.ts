export type Agency = 'cta-train' | 'cta-bus' | 'metra';

export type LineCode =
  | 'Red'
  | 'Blue'
  | 'Brn'
  | 'G'
  | 'Org'
  | 'P'
  | 'Pink'
  | 'Y';

export interface Station {
  mapid: string;
  name: string;
  lines: LineCode[];
  lat?: number;
  lon?: number;
}

export interface Arrival {
  id: string;
  agency: Agency;
  route: string;
  routeLabel: string;
  destination: string;
  runNumber?: string;
  arrivalTime: Date;
  predictionTime: Date;
  isApproaching: boolean;
  isDelayed: boolean;
  isScheduled: boolean;
}

export interface Favorite {
  id: string;
  agency: Agency;
  stationId: string;
  name: string;
  routeFilter?: string;
  addedAt: number;
}
