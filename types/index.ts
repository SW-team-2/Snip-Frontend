export interface VisitTrendPoint {
  date: string;
  visits: number;
}

export interface ReferrerStat {
  referrer: string;
  visits: number;
  percentage: number;
}

export interface CountryStat {
  country: string;
  visits: number;
}

export interface BrowserStat {
  browser: string;
  visits: number;
}
