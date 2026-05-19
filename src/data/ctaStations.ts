import { Station } from '@/types';

// Phase-1 starter catalog. Mapids are the canonical CTA Train Tracker
// station identifiers (the "parent_station" ids in the GTFS feed).
//
// TODO(phase-2): Replace this with a full import from the CTA GTFS feed
// (https://www.transitchicago.com/downloads/sch_data/google_transit.zip),
// bundled at build time or downloaded on first launch. There are ~145
// L stations and this list is intentionally a curated subset.
export const CTA_STATIONS: Station[] = [
  // Red Line
  { mapid: '40900', name: 'Howard', lines: ['Red', 'P', 'Y'] },
  { mapid: '41320', name: 'Belmont', lines: ['Red', 'Brn', 'P'] },
  { mapid: '41220', name: 'Fullerton', lines: ['Red', 'Brn', 'P'] },
  { mapid: '41450', name: 'Chicago (State)', lines: ['Red'] },
  { mapid: '40330', name: 'Grand', lines: ['Red'] },
  { mapid: '41660', name: 'Lake', lines: ['Red'] },
  { mapid: '41090', name: 'Monroe', lines: ['Red'] },
  { mapid: '40560', name: 'Jackson', lines: ['Red'] },
  { mapid: '41400', name: 'Roosevelt', lines: ['Red', 'Org', 'G'] },
  { mapid: '40190', name: 'Sox-35th', lines: ['Red'] },
  { mapid: '40990', name: '95th/Dan Ryan', lines: ['Red'] },

  // Blue Line
  { mapid: '40890', name: "O'Hare", lines: ['Blue'] },
  { mapid: '40820', name: 'Rosemont', lines: ['Blue'] },
  { mapid: '40670', name: 'Jefferson Park', lines: ['Blue'] },
  { mapid: '41280', name: 'Belmont (Blue)', lines: ['Blue'] },
  { mapid: '41330', name: 'Logan Square', lines: ['Blue'] },
  { mapid: '40350', name: 'Division', lines: ['Blue'] },
  { mapid: '40590', name: 'Damen', lines: ['Blue'] },
  { mapid: '41160', name: 'Washington (Blue)', lines: ['Blue'] },
  { mapid: '40070', name: 'Forest Park', lines: ['Blue'] },

  // Loop / multi-line
  { mapid: '40380', name: 'Clark/Lake', lines: ['Blue', 'Brn', 'G', 'Org', 'P', 'Pink'] },
  { mapid: '40260', name: 'State/Lake', lines: ['Brn', 'G', 'Org', 'P', 'Pink'] },
  { mapid: '40850', name: 'Washington/Wells', lines: ['Brn', 'Org', 'P', 'Pink'] },

  // Brown Line
  { mapid: '41290', name: 'Kimball', lines: ['Brn'] },
  { mapid: '41310', name: 'Western (Brown)', lines: ['Brn'] },
  { mapid: '41480', name: 'Southport', lines: ['Brn'] },

  // Green Line
  { mapid: '40020', name: 'Harlem/Lake', lines: ['G'] },
  { mapid: '41170', name: '35th-Bronzeville-IIT', lines: ['G'] },
  { mapid: '40720', name: 'Garfield (Green)', lines: ['G'] },
  { mapid: '40610', name: 'Ashland/63rd', lines: ['G'] },
  { mapid: '41140', name: 'Cottage Grove', lines: ['G'] },

  // Orange Line
  { mapid: '40930', name: 'Midway', lines: ['Org'] },
  { mapid: '40180', name: 'Pulaski (Orange)', lines: ['Org'] },

  // Pink Line
  { mapid: '40580', name: '54th/Cermak', lines: ['Pink'] },

  // Purple Line
  { mapid: '41050', name: 'Linden', lines: ['P'] },
  { mapid: '40400', name: 'Davis', lines: ['P'] },
];

export function findStation(mapid: string): Station | undefined {
  return CTA_STATIONS.find((s) => s.mapid === mapid);
}

export function searchStations(query: string): Station[] {
  const q = query.trim().toLowerCase();
  if (!q) return CTA_STATIONS;
  return CTA_STATIONS.filter(
    (s) =>
      s.name.toLowerCase().includes(q) ||
      s.lines.some((l) => l.toLowerCase().includes(q)),
  );
}
