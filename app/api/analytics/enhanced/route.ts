import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

// Force dynamic rendering for this route
export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
      include: { restaurant: true }
    });

    if (!user?.restaurantId) {
      return NextResponse.json({ error: 'Restaurant non trouvé' }, { status: 404 });
    }

    const { searchParams } = new URL(request.url);
    const period = searchParams.get('period') || '7d'; // 7d, 30d, 90d, 1y
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');

    // Calculate date range
    const now = new Date();
    let start: Date;
    let end: Date = now;

    if (startDate && endDate) {
      start = new Date(startDate);
      end = new Date(endDate);
    } else {
      switch (period) {
        case '7d':
          start = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
          break;
        case '30d':
          start = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
          break;
        case '90d':
          start = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
          break;
        case '1y':
          start = new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000);
          break;
        default:
          start = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      }
    }

    // Get orders in date range
    const orders = await prisma.order.findMany({
      where: {
        restaurantId: user.restaurantId,
        createdAt: {
          gte: start,
          lte: end
        },
        status: 'COMPLETED'
      },
      include: {
        orderItems: {
          include: {
            menuItem: {
              include: {
                category: true
              }
            }
          }
        }
      }
    });

    // Calculate analytics
    const totalRevenue = orders.reduce((sum, order) => sum + (order.total || 0), 0);
    const totalOrders = orders.length;
    const averageOrderValue = totalOrders > 0 ? Math.round(totalRevenue / totalOrders) : 0;

    // Top selling items
    const itemSales: { [key: string]: { name: string; quantity: number; revenue: number; category: string } } = {};
    orders.forEach(order => {
      order.orderItems.forEach(item => {
        const key = item.menuItemId;
        if (!itemSales[key]) {
          itemSales[key] = {
            name: item.menuItem.name,
            quantity: 0,
            revenue: 0,
            category: item.menuItem.category.name
          };
        }
        itemSales[key].quantity += item.quantity;
        itemSales[key].revenue += item.quantity * item.price;
      });
    });

    const topSellingItems = Object.values(itemSales)
      .sort((a, b) => b.quantity - a.quantity)
      .slice(0, 10);

    // Category sales
    const categorySales: { [key: string]: { name: string; revenue: number; quantity: number } } = {};
    orders.forEach(order => {
      order.orderItems.forEach(item => {
        const categoryName = item.menuItem.category.name;
        if (!categorySales[categoryName]) {
          categorySales[categoryName] = {
            name: categoryName,
            revenue: 0,
            quantity: 0
          };
        }
        categorySales[categoryName].revenue += item.quantity * item.price;
        categorySales[categoryName].quantity += item.quantity;
      });
    });

    // Stock alerts
    const lowStockItems = await prisma.menuItem.findMany({
      where: {
        restaurantId: user.restaurantId,
        stockLevel: {
          lte: 10 // Default min stock level
        }
      },
      include: {
        category: true
      }
    });

    // Recent stock movements (placeholder for now)
    const recentStockMovements: any[] = [];

    // Daily revenue for chart
    const dailyRevenue = await prisma.order.groupBy({
      by: ['createdAt'],
      where: {
        restaurantId: user.restaurantId,
        createdAt: { gte: start, lte: end },
        status: 'COMPLETED'
      },
      _sum: {
        total: true
      }
    });

    const chartData = dailyRevenue.map(day => ({
      date: day.createdAt.toISOString().split('T')[0],
      revenue: day._sum.total || 0
    }));

    return NextResponse.json({
      summary: {
        totalRevenue,
        totalOrders,
        averageOrderValue,
        period: { start, end }
      },
      topSellingItems,
      categorySales: Object.values(categorySales),
      stockAlerts: {
        lowStockItems: lowStockItems.map(item => ({
          id: item.id,
          name: item.name,
          category: item.category.name,
          currentStock: item.stockLevel,
          minStock: 10, // Default value
          unit: 'pièces' // Default value
        }))
      },
      recentStockMovements,
      chartData
    });

  } catch (error) {
    console.error('Erreur lors de la récupération des analytics:', error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
} 