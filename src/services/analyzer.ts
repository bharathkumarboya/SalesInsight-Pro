import { format, parseISO, startOfMonth, endOfMonth, eachMonthOfInterval, isWithinInterval } from 'date-fns';

export interface SalesRecord {
  id: string;
  date: string;
  product: string;
  category: string;
  amount: number;
  quantity: number;
  customer: string;
}

export interface MonthlyKPI {
  month: string;
  revenue: number;
  orders: number;
  averageOrderValue: number;
}

export interface ProductPerformance {
  name: string;
  revenue: number;
  quantity: number;
}

export class SalesAnalyzer {
  private data: SalesRecord[];

  constructor(data: SalesRecord[]) {
    this.data = this.preprocess(data);
  }

  private preprocess(data: SalesRecord[]): SalesRecord[] {
    // Clean and validate data
    return data
      .filter(item => item.amount > 0 && item.date)
      .map(item => ({
        ...item,
        amount: Number(item.amount),
        quantity: Number(item.quantity)
      }))
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  }

  public calculateMonthlyKPIs(): MonthlyKPI[] {
    if (this.data.length === 0) return [];

    const start = startOfMonth(new Date(this.data[0].date));
    const end = endOfMonth(new Date(this.data[this.data.length - 1].date));

    const months = eachMonthOfInterval({ start, end });

    return months.map(month => {
      const monthStart = startOfMonth(month);
      const monthEnd = endOfMonth(month);

      const monthData = this.data.filter(item => 
        isWithinInterval(new Date(item.date), { start: monthStart, end: monthEnd })
      );

      const revenue = monthData.reduce((sum, item) => sum + item.amount, 0);
      const orders = monthData.length;

      return {
        month: format(month, 'MMM yyyy'),
        revenue,
        orders,
        averageOrderValue: orders > 0 ? revenue / orders : 0
      };
    });
  }

  public getTopProducts(limit: number = 5): ProductPerformance[] {
    const productMap = new Map<string, { revenue: number; quantity: number }>();

    this.data.forEach(item => {
      const current = productMap.get(item.product) || { revenue: 0, quantity: 0 };
      productMap.set(item.product, {
        revenue: current.revenue + item.amount,
        quantity: current.quantity + item.quantity
      });
    });

    return Array.from(productMap.entries())
      .map(([name, stats]) => ({ name, ...stats }))
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, limit);
  }

  public getCategoryDistribution() {
    const categoryMap = new Map<string, number>();

    this.data.forEach(item => {
      const current = categoryMap.get(item.category) || 0;
      categoryMap.set(item.category, current + item.amount);
    });

    return Array.from(categoryMap.entries()).map(([name, value]) => ({ name, value }));
  }

  public forecastTrends(monthsToForecast: number = 3): MonthlyKPI[] {
    const historical = this.calculateMonthlyKPIs();
    if (historical.length < 2) return historical;

    // Simple linear regression for revenue trend
    const n = historical.length;
    let sumX = 0, sumY = 0, sumXY = 0, sumX2 = 0;
    
    historical.forEach((item, i) => {
      sumX += i;
      sumY += item.revenue;
      sumXY += i * item.revenue;
      sumX2 += i * i;
    });

    const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
    const intercept = (sumY - slope * sumX) / n;

    const lastDate = new Date(this.data[this.data.length - 1].date);
    const forecast: MonthlyKPI[] = [];

    for (let i = 1; i <= monthsToForecast; i++) {
      const forecastMonth = new Date(lastDate);
      forecastMonth.setMonth(lastDate.getMonth() + i);
      
      const predictedRevenue = Math.max(0, slope * (n + i - 1) + intercept);
      
      forecast.push({
        month: format(forecastMonth, "MMM yyyy '(F)'"),
        revenue: predictedRevenue,
        orders: 0, // Simplified
        averageOrderValue: 0
      });
    }

    return [...historical, ...forecast];
  }
}
