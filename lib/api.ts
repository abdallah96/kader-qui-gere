// API utility functions for making requests to our backend

'use client'

import { useState, useEffect } from 'react'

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
  minStockLevel: number
  maxStockLevel: number
  unit: string
  image: string | null
  createdAt: string
  updatedAt: string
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

// Simple fetch function
const simpleFetch = async (url: string, options?: RequestInit) => {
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
}

// Custom hooks using traditional useEffect and useState
export function useMenuItems(params?: {
  category?: string
  search?: string
  available?: boolean
}) {
  const [data, setData] = useState<MenuItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true)
        const searchParams = new URLSearchParams()
        if (params?.category) searchParams.set('category', params.category)
        if (params?.search) searchParams.set('search', params.search)
        if (params?.available) searchParams.set('available', 'true')

        const result = await simpleFetch(`${API_BASE}/menu-items?${searchParams}`)
        setData(result)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred')
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [params?.category, params?.search, params?.available])

  return { data, loading, error }
}

export function useCategories() {
  const [data, setData] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true)
        const result = await simpleFetch(`${API_BASE}/categories`)
        setData(result)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred')
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [])

  return { data, loading, error }
}

export function useOrders(params?: {
  status?: string
  userId?: string
}) {
  const [data, setData] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true)
        const searchParams = new URLSearchParams()
        if (params?.status) searchParams.set('status', params.status)
        if (params?.userId) searchParams.set('userId', params.userId)

        const result = await simpleFetch(`${API_BASE}/orders?${searchParams}`)
        setData(result)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred')
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [params?.status, params?.userId])

  return { data, loading, error }
}

export function useAnalytics(timeRange: string = '7d') {
  const [data, setData] = useState<any>({ 
    summary: { totalRevenue: 0, totalOrders: 0, averageOrderValue: 0, period: { start: '', end: '' } },
    topSellingItems: [],
    categorySales: [],
    stockAlerts: { lowStockItems: [] },
    recentStockMovements: [],
    chartData: []
  })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true)
        const result = await simpleFetch(`${API_BASE}/analytics/enhanced?range=${timeRange}`)
        setData(result)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred')
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [timeRange])

  return data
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

  return simpleFetch(`${API_BASE}/menu-items?${searchParams}`)
}

export async function getCategories() {
  return simpleFetch(`${API_BASE}/categories`)
}

export async function getOrders(params?: {
  status?: string
  userId?: string
}) {
  const searchParams = new URLSearchParams()
  if (params?.status) searchParams.set('status', params.status)
  if (params?.userId) searchParams.set('userId', params.userId)

  return simpleFetch(`${API_BASE}/orders?${searchParams}`)
}

export async function getAnalytics(timeRange: string = '7d') {
  return simpleFetch(`${API_BASE}/analytics/enhanced?range=${timeRange}`)
}

 