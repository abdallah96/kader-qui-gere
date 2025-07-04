import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// Force dynamic rendering to prevent build-time database access
export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const period = searchParams.get('period') || 'week'

    // Calculate date range based on period
    const now = new Date()
    let startDate = new Date()

    switch (period) {
      case 'week':
        startDate.setDate(now.getDate() - 7)
        break
      case 'month':
        startDate.setMonth(now.getMonth() - 1)
        break
      case 'quarter':
        startDate.setMonth(now.getMonth() - 3)
        break
      case 'year':
        startDate.setFullYear(now.getFullYear() - 1)
        break
      default:
        startDate.setDate(now.getDate() - 7)
    }

    // Get orders in date range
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
      }
    })

    // Calculate metrics
    const totalRevenue = orders.reduce((sum, order) => sum + order.total, 0)
    const totalOrders = orders.length
    const totalItems = orders.reduce((sum, order) => 
      sum + order.orderItems.reduce((itemSum, item) => itemSum + item.quantity, 0), 0
    )
    const averageOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0

    // Get top selling items
    const itemSales = new Map<string, { name: string; quantity: number; revenue: number }>()
    
    orders.forEach(order => {
      order.orderItems.forEach(item => {
        const key = item.menuItem.id
        const existing = itemSales.get(key) || { 
          name: item.menuItem.name, 
          quantity: 0, 
          revenue: 0 
        }
        
        itemSales.set(key, {
          name: item.menuItem.name,
          quantity: existing.quantity + item.quantity,
          revenue: existing.revenue + (item.price * item.quantity)
        })
      })
    })

    const topItems = Array.from(itemSales.values())
      .sort((a, b) => b.quantity - a.quantity)
      .slice(0, 5)

    // Get category breakdown
    const categorySales = new Map<string, { name: string; revenue: number; quantity: number }>()
    
    orders.forEach(order => {
      order.orderItems.forEach(item => {
        const categoryName = item.menuItem.category.name
        const existing = categorySales.get(categoryName) || { 
          name: categoryName, 
          revenue: 0, 
          quantity: 0 
        }
        
        categorySales.set(categoryName, {
          name: categoryName,
          revenue: existing.revenue + (item.price * item.quantity),
          quantity: existing.quantity + item.quantity
        })
      })
    })

    const categoryBreakdown = Array.from(categorySales.values())
      .map(category => ({
        ...category,
        percentage: totalRevenue > 0 ? (category.revenue / totalRevenue) * 100 : 0
      }))
      .sort((a, b) => b.revenue - a.revenue)

    // Get daily sales data
    const dailySales = new Map<string, { date: string; total: number; orders: number; items: number }>()
    
    orders.forEach(order => {
      const date = order.createdAt.toISOString().split('T')[0]
      const existing = dailySales.get(date) || { 
        date, 
        total: 0, 
        orders: 0, 
        items: 0 
      }
      
      dailySales.set(date, {
        date,
        total: existing.total + order.total,
        orders: existing.orders + 1,
        items: existing.items + order.orderItems.reduce((sum, item) => sum + item.quantity, 0)
      })
    })

    const salesData = Array.from(dailySales.values())
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())

    return NextResponse.json({
      metrics: {
        totalRevenue,
        totalOrders,
        totalItems,
        averageOrderValue
      },
      topItems,
      categoryBreakdown,
      salesData
    })
  } catch (error) {
    console.error('Error fetching analytics:', error)
    return NextResponse.json(
      { error: 'Failed to fetch analytics' },
      { status: 500 }
    )
  }
} 