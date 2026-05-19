const BASE = 'https://lapi.transitchicago.com/api/1.0';

export interface RouteStatus {
  routeId: string;
  routeName: string;
  routeColorCode: string;
  serviceId: string;
  routeStatus: string;
  routeStatusColor: string;
  routeUrl?: string;
}

interface RoutesResponse {
  CTARoutes: {
    ErrorCode: string;
    ErrorMessage: string | null;
    RouteInfo: Array<{
      ServiceId: string;
      Route: string;
      RouteColorCode: string;
      RouteTextColor: string;
      RouteURL?: string;
      RouteStatus: string;
      RouteStatusColor: string;
    }>;
  };
}

export async function getRouteStatuses(): Promise<RouteStatus[]> {
  const res = await fetch(`${BASE}/routes.aspx?outputType=JSON`);
  if (!res.ok) throw new Error(`CTA routes: HTTP ${res.status}`);
  const data = (await res.json()) as RoutesResponse;
  if (data.CTARoutes.ErrorCode !== '0') {
    throw new Error(data.CTARoutes.ErrorMessage ?? 'unknown error');
  }
  return data.CTARoutes.RouteInfo.map((r) => ({
    routeId: r.ServiceId,
    routeName: r.Route,
    routeColorCode: r.RouteColorCode,
    serviceId: r.ServiceId,
    routeStatus: r.RouteStatus,
    routeStatusColor: r.RouteStatusColor,
    routeUrl: r.RouteURL,
  }));
}

export interface Alert {
  alertId: string;
  headline: string;
  shortDescription: string;
  severityScore: number;
  severityCSS: string;
  impact: string;
  eventStart?: string;
  eventEnd?: string;
  tbd: boolean;
  majorAlert: boolean;
  alertUrl?: string;
  impactedServices: string[];
}

interface AlertsResponse {
  CTAAlerts: {
    ErrorCode: string;
    ErrorMessage: string | null;
    Alert?: Array<{
      AlertId: string;
      Headline: string;
      ShortDescription: string;
      SeverityScore: string;
      SeverityCSS: string;
      Impact: string;
      EventStart?: string;
      EventEnd?: string;
      TBD?: string;
      MajorAlert?: string;
      AlertURL?: string;
      ImpactedService?: { Service: Array<{ ServiceId: string }> };
    }>;
  };
}

export async function getAlerts(opts: {
  activeOnly?: boolean;
  routeIds?: string[];
} = {}): Promise<Alert[]> {
  const params = new URLSearchParams({ outputType: 'JSON' });
  if (opts.activeOnly) params.set('activeonly', 'true');
  if (opts.routeIds?.length) params.set('routeid', opts.routeIds.join(','));
  const res = await fetch(`${BASE}/alerts.aspx?${params}`);
  if (!res.ok) throw new Error(`CTA alerts: HTTP ${res.status}`);
  const data = (await res.json()) as AlertsResponse;
  if (data.CTAAlerts.ErrorCode !== '0') {
    throw new Error(data.CTAAlerts.ErrorMessage ?? 'unknown error');
  }
  return (data.CTAAlerts.Alert ?? []).map((a) => ({
    alertId: a.AlertId,
    headline: a.Headline,
    shortDescription: a.ShortDescription,
    severityScore: Number(a.SeverityScore ?? '0'),
    severityCSS: a.SeverityCSS,
    impact: a.Impact,
    eventStart: a.EventStart,
    eventEnd: a.EventEnd,
    tbd: a.TBD === '1',
    majorAlert: a.MajorAlert === '1',
    alertUrl: a.AlertURL,
    impactedServices:
      a.ImpactedService?.Service.map((s) => s.ServiceId) ?? [],
  }));
}
