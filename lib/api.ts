// API utility functions for making requests to our backend

import { cache, use } from 'react'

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



// Cache all fetch requests automatically
const cachedFetch = cache(async (url: string, options?: RequestInit) => {
  const response = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
  })
  
  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`)
  }
  
  return response.json()
})

// Custom hooks that use the `use` hook for automatic caching and deduplication
export function useMenuItems(params?: {
  category?: string
  search?: string
  available?: boolean
}) {
  const searchParams = new URLSearchParams()
  if (params?.category) searchParams.set('category', params.category)
  if (params?.search) searchParams.set('search', params.search)
  if (params?.available) searchParams.set('available', 'true')

  return use(cachedFetch(`${API_BASE}/menu-items?${searchParams}`))
}

export function useCategories() {
  return use(cachedFetch(`${API_BASE}/categories`))
}

export function useOrders(params?: {
  status?: string
  userId?: string
}) {
  const searchParams = new URLSearchParams()
  if (params?.status) searchParams.set('status', params.status)
  if (params?.userId) searchParams.set('userId', params.userId)

  return use(cachedFetch(`${API_BASE}/orders?${searchParams}`))
}

export function useAnalytics(timeRange: string = '7d') {
  return use(cachedFetch(`${API_BASE}/analytics/enhanced?range=${timeRange}`))
}

// Legacy functions for non-Suspense components
export async function getMenuItems(params?: {
  category?: string
  search?: string
  available?: boolean
}) {
  const searchParams = new URLSearchParams()
  if (params?.category) searchParams.set('category', params.category)
  if (params?.search) searchParams.set('search', params.search)
  if (params?.available) searchParams.set('available', 'true')

  return cachedFetch(`${API_BASE}/menu-items?${searchParams}`)
}

export async function getCategories() {
  return cachedFetch(`${API_BASE}/categories`)
}

export async function getOrders(params?: {
  status?: string
  userId?: string
}) {
  const searchParams = new URLSearchParams()
  if (params?.status) searchParams.set('status', params.status)
  if (params?.userId) searchParams.set('userId', params.userId)

  return cachedFetch(`${API_BASE}/orders?${searchParams}`)
}

export async function getAnalytics(timeRange: string = '7d') {
  return cachedFetch(`${API_BASE}/analytics/enhanced?range=${timeRange}`)
}

 