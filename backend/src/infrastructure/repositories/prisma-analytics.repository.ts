import { Prisma } from '@prisma/client';
import { PaymentStatus } from '../../domain/enums';
import {
  AnalyticsRepository,
  AnalyticsScope,
  RevenuePoint
} from '../../domain/repositories/analytics.repository';
import { prisma } from '../database/prisma';

type ConfirmedPurchaseForAnalytics = {
  createdAt: Date;
  package: {
    priceNativeToken: Prisma.Decimal;
  };
};

const toMoneyString = (value: number) => value.toFixed(2);

export class PrismaAnalyticsRepository implements AnalyticsRepository {
  async getOwnerAnalytics(scope: AnalyticsScope) {
    const hotspotWhere = this.buildHotspotWhere(scope);
    const purchaseWhere = {
      paymentStatus: PaymentStatus.CONFIRMED,
      package: {
        hotspot: hotspotWhere
      }
    };
    const [totalHotspots, confirmedPurchases, totalSessions, ratingAverage] = await prisma.$transaction([
      prisma.hotspot.count({ where: hotspotWhere }),
      prisma.purchase.findMany({
        where: purchaseWhere,
        select: {
          createdAt: true,
          package: {
            select: {
              priceNativeToken: true
            }
          }
        }
      }),
      prisma.session.count({
        where: {
          hotspot: hotspotWhere
        }
      }),
      prisma.rating.aggregate({
        where: {
          hotspot: hotspotWhere
        },
        _avg: {
          score: true
        }
      })
    ]);
    const totalRevenue = confirmedPurchases.reduce(
      (sum, purchase) => sum + purchase.package.priceNativeToken.toNumber(),
      0
    );

    return {
      totalHotspots,
      totalRevenue: toMoneyString(totalRevenue),
      totalSessions,
      averageRating: Number((ratingAverage._avg.score ?? 0).toFixed(1)),
      revenueSeries: this.buildRevenueSeries(confirmedPurchases)
    };
  }

  private buildHotspotWhere(scope: AnalyticsScope): Prisma.HotspotWhereInput {
    return scope.ownerId ? { ownerId: scope.ownerId } : {};
  }

  private buildRevenueSeries(purchases: ConfirmedPurchaseForAnalytics[]): RevenuePoint[] {
    const totalsByDate = new Map<string, number>();

    for (const purchase of purchases) {
      const date = purchase.createdAt.toISOString().slice(0, 10);
      totalsByDate.set(date, (totalsByDate.get(date) ?? 0) + purchase.package.priceNativeToken.toNumber());
    }

    return Array.from(totalsByDate.entries())
      .sort(([left], [right]) => left.localeCompare(right))
      .map(([date, value]) => ({
        date,
        value: toMoneyString(value)
      }));
  }
}
