import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const timeRange = searchParams.get('timeRange') || '7d'
    
    // Calculate date range
    const now = new Date()
    const days = timeRange === 'today' ? 1 : 
                 timeRange === '7d' ? 7 : 
                 timeRange === '30d' ? 30 : 90
    
    const startDate = new Date(now.getTime() - (days * 24 * 60 * 60 * 1000))

    // Get orders in the date range
    const orders = await prisma.order.findMany({
      where: {
        createdAt: {
          gte: startDate,
          lte: now
        },
        status: {
          not: 'CANCELLED'
        }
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
      },
      orderBy: {
        createdAt: 'asc'
      }
    })

    // Calculate sales data by date
    const salesByDate = new Map<string, { revenue: number; orders: number }>()
    
    orders.forEach(order => {
      const date = order.createdAt.toISOString().split('T')[0]
      const existing = salesByDate.get(date) || { revenue: 0, orders: 0 }
      existing.revenue += order.total
      existing.orders += 1
      salesByDate.set(date, existing)
    })

    const salesData = Array.from(salesByDate.entries()).map(([date, data]) => ({
      date,
      revenue: data.revenue,
      orders: data.orders,
      averageOrderValue: data.orders > 0 ? data.revenue / data.orders : 0
    }))

    // Calculate top products
    const productSales = new Map<string, { name: string; quantity: number; revenue: number; category: string }>()
    
    orders.forEach(order => {
      order.orderItems.forEach((item: any) => {
        const key = item.menuItem.id
        const existing = productSales.get(key) || {
          name: item.menuItem.name,
          quantity: 0,
          revenue: 0,
          category: item.menuItem.category.name
        }
        existing.quantity += item.quantity
        existing.revenue += item.price * item.quantity
        productSales.set(key, existing)
      })
    })

    const topProducts = Array.from(productSales.values())
      .sort((a, b) => b.quantity - a.quantity)
      .slice(0, 10)

    // Calculate category performance
    const categorySales = new Map<string, { revenue: number; orders: number }>()
    
    orders.forEach(order => {
      const categoriesInOrder = new Set<string>()
      order.orderItems.forEach((item: any) => {
        const category = item.menuItem.category.name
        categoriesInOrder.add(category)
        const existing = categorySales.get(category) || { revenue: 0, orders: 0 }
        existing.revenue += item.price * item.quantity
        categorySales.set(category, existing)
      })
      
      // Count orders per category
      categoriesInOrder.forEach(category => {
        const existing = categorySales.get(category)!
        existing.orders += 1
      })
    })

    const totalRevenue = Array.from(categorySales.values()).reduce((sum, cat) => sum + cat.revenue, 0)
    
    const categoryPerformance = Array.from(categorySales.entries()).map(([name, data]) => ({
      name,
      revenue: data.revenue,
      orders: data.orders,
      percentage: totalRevenue > 0 ? (data.revenue / totalRevenue) * 100 : 0
    })).sort((a, b) => b.revenue - a.revenue)

    // Calculate summary metrics
    const totalOrders = orders.length
    const totalRevenueOverall = orders.reduce((sum, order) => sum + order.total, 0)
    const averageOrderValue = totalOrders > 0 ? totalRevenueOverall / totalOrders : 0

    return NextResponse.json({
      salesData,
      topProducts,
      categoryPerformance,
      summary: {
        totalRevenue: totalRevenueOverall,
        totalOrders,
        averageOrderValue,
        averageDailyRevenue: salesData.length > 0 ? totalRevenueOverall / salesData.length : 0
      }
    })
  } catch (error) {
    console.error('Error fetching analytics data:', error)
    return NextResponse.json(
      { error: 'Failed to fetch analytics data' },
      { status: 500 }
    )
  }
} 