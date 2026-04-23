export type AnalyticsScope = {
  ownerId?: string;
};

export type RevenuePoint = {
  date: string;
  value: string;
};

export type OwnerAnalyticsData = {
  totalHotspots: number;
  totalRevenue: string;
  totalSessions: number;
  averageRating: number;
  revenueSeries: RevenuePoint[];
};

export interface AnalyticsRepository {
  getOwnerAnalytics(scope: AnalyticsScope): Promise<OwnerAnalyticsData>;
}
