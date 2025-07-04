// API utility functions for making requests to our backend

const API_BASE = '/api'

export interface MenuItem {
  id: string
  name: string
  description: string | null
  price: number
  categoryId: string
  category: {
    id: string
    name: string
    description: string | null
  }
  isAvailable: boolean
  stockLevel: number
  image: string | null
}

export interface Category {
  id: string
  name: string
  description: string | null
  _count: {
    items: number
  }
}

export interface OrderItem {
  id: string
  quantity: number
  price: number
  notes: string | null
  menuItem: MenuItem
}

export interface Order {
  id: string
  tableNumber: number | null
  customerName: string | null
  status: string
  total: number
  userId: string
  createdAt: string
  updatedAt: string
  user: {
    name: string
    role: string
  }
  orderItems: OrderItem[]
}

export interface AnalyticsData {
  metrics: {
    totalRevenue: number
    totalOrders: number
    totalItems: number
    averageOrderValue: number
  }
  topItems: Array<{
    name: string
    quantity: number
    revenue: number
  }>
  categoryBreakdown: Array<{
    name: string
    revenue: number
    quantity: number
    percentage: number
  }>
  salesData: Array<{
    date: string
    total: number
    orders: number
    items: number
  }>
}

// Menu Items API
export async function getMenuItems(params?: {
  category?: string
  search?: string
  available?: boolean
}): Promise<MenuItem[]> {
  const searchParams = new URLSearchParams()
  if (params?.category) searchParams.set('category', params.category)
  if (params?.search) searchParams.set('search', params.search)
  if (params?.available) searchParams.set('available', 'true')

  const response = await fetch(`${API_BASE}/menu-items?${searchParams}`)
  if (!response.ok) throw new Error('Failed to fetch menu items')
  return response.json()
}

export async function createMenuItem(data: {
  name: string
  description?: string
  price: number
  categoryId: string
  stockLevel?: number
  isAvailable?: boolean
}): Promise<MenuItem> {
  const response = await fetch(`${API_BASE}/menu-items`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  })
  if (!response.ok) throw new Error('Failed to create menu item')
  return response.json()
}

export async function updateMenuItem(id: string, data: Partial<MenuItem>): Promise<MenuItem> {
  const response = await fetch(`${API_BASE}/menu-items/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  })
  if (!response.ok) throw new Error('Failed to update menu item')
  return response.json()
}

export async function deleteMenuItem(id: string): Promise<void> {
  const response = await fetch(`${API_BASE}/menu-items/${id}`, {
    method: 'DELETE'
  })
  if (!response.ok) throw new Error('Failed to delete menu item')
}

// Categories API
export async function getCategories(): Promise<Category[]> {
  const response = await fetch(`${API_BASE}/categories`)
  if (!response.ok) throw new Error('Failed to fetch categories')
  return response.json()
}

export async function createCategory(data: {
  name: string
  description?: string
}): Promise<Category> {
  const response = await fetch(`${API_BASE}/categories`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  })
  if (!response.ok) throw new Error('Failed to create category')
  return response.json()
}

// Orders API
export async function getOrders(params?: {
  status?: string
  userId?: string
}): Promise<Order[]> {
  const searchParams = new URLSearchParams()
  if (params?.status) searchParams.set('status', params.status)
  if (params?.userId) searchParams.set('userId', params.userId)

  const response = await fetch(`${API_BASE}/orders?${searchParams}`)
  if (!response.ok) throw new Error('Failed to fetch orders')
  return response.json()
}

export async function createOrder(data: {
  tableNumber?: number
  customerName?: string
  items: Array<{
    menuItemId: string
    quantity: number
    price: number
    notes?: string
  }>
  userId: string
}): Promise<Order> {
  const response = await fetch(`${API_BASE}/orders`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  })
  if (!response.ok) throw new Error('Failed to create order')
  return response.json()
}

export async function updateOrderStatus(id: string, status: string): Promise<Order> {
  const response = await fetch(`${API_BASE}/orders/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status })
  })
  if (!response.ok) throw new Error('Failed to update order')
  return response.json()
}

// Analytics API
export async function getAnalytics(period: string = 'week'): Promise<AnalyticsData> {
  const response = await fetch(`${API_BASE}/analytics?period=${period}`)
  if (!response.ok) throw new Error('Failed to fetch analytics')
  return response.json()
} 