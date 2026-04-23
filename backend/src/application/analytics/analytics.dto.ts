import { UserRole } from '../../domain/enums';

export type AnalyticsActor = {
  id: string;
  role: UserRole;
};

export type OwnerAnalyticsDto = {
  summary: {
    totalHotspots: number;
    totalRevenue: string;
    totalSessions: number;
    averageRating: number;
  };
  revenueSeries: {
    date: string;
    value: string;
  }[];
};
