'use client'

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import { useSession } from 'next-auth/react'

interface MenuItem {
  id: string
  name: string
  description: string
  price: number
  category: {
    id: string
    name: string
  }
  isAvailable: boolean
  stockLevel: number
  image?: string
}

interface Category {
  id: string
  name: string
  description?: string
}

interface MenuContextType {
  menuItems: MenuItem[]
  categories: Category[]
  loading: boolean
  error: string | null
  refreshMenuItems: () => Promise<void>
  refreshCategories: () => Promise<void>
  updateMenuItem: (id: string, updates: Partial<MenuItem>) => Promise<void>
  addMenuItem: (itemData: any) => Promise<void>
  deleteMenuItem: (id: string) => Promise<void>
}

const MenuContext = createContext<MenuContextType | undefined>(undefined)

export function MenuProvider({ children }: { children: ReactNode }) {
  const { data: session } = useSession()
  const [menuItems, setMenuItems] = useState<MenuItem[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchCategories = async () => {
    try {
      const response = await fetch('/api/categories')
      if (!response.ok) throw new Error('Failed to fetch categories')
      const data = await response.json()
      setCategories(data)
    } catch (error) {
      console.error('Error fetching categories:', error)
      setError('Erreur lors du chargement des catégories')
    }
  }

  const fetchMenuItems = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/menu-items')
      if (!response.ok) throw new Error('Failed to fetch menu items')
      const data = await response.json()
      setMenuItems(data)
      setError(null)
    } catch (error) {
      console.error('Error fetching menu items:', error)
      setError('Erreur lors du chargement du menu')
    } finally {
      setLoading(false)
    }
  }

  const refreshMenuItems = async () => {
    await fetchMenuItems()
  }

  const refreshCategories = async () => {
    await fetchCategories()
  }

  const updateMenuItem = async (id: string, updates: Partial<MenuItem>) => {
    try {
      const response = await fetch(`/api/menu-items/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updates),
      })
      
      if (!response.ok) throw new Error('Failed to update menu item')
      
      // Update local state immediately for better UX
      setMenuItems(prevItems => 
        prevItems.map(item => 
          item.id === id ? { ...item, ...updates } : item
        )
      )
      
      // Refresh from server to ensure consistency
      await fetchMenuItems()
    } catch (error) {
      console.error('Error updating menu item:', error)
      setError('Erreur lors de la modification de l\'article')
      throw error
    }
  }

  const addMenuItem = async (itemData: any) => {
    try {
      if (!session?.user?.restaurantId) {
        throw new Error('Restaurant ID not found in session')
      }

      const response = await fetch('/api/menu-items', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...itemData,
          restaurantId: session.user.restaurantId
        }),
      })
      
      if (!response.ok) throw new Error('Failed to create menu item')
      
      await fetchMenuItems()
    } catch (error) {
      console.error('Error creating menu item:', error)
      setError('Erreur lors de la création de l\'article')
      throw error
    }
  }

  const deleteMenuItem = async (id: string) => {
    try {
      const response = await fetch(`/api/menu-items/${id}`, {
        method: 'DELETE',
      })
      
      if (!response.ok) throw new Error('Failed to delete menu item')
      
      // Update local state immediately
      setMenuItems(prevItems => prevItems.filter(item => item.id !== id))
    } catch (error) {
      console.error('Error deleting menu item:', error)
      setError('Erreur lors de la suppression de l\'article')
      throw error
    }
  }

  useEffect(() => {
    if (session?.user) {
      // Only fetch if we don't have data already
      if (categories.length === 0) {
        fetchCategories()
      }
      if (menuItems.length === 0) {
        fetchMenuItems()
      }
    }
  }, [session, categories.length, menuItems.length])

  const value: MenuContextType = {
    menuItems,
    categories,
    loading,
    error,
    refreshMenuItems,
    refreshCategories,
    updateMenuItem,
    addMenuItem,
    deleteMenuItem
  }

  return (
    <MenuContext.Provider value={value}>
      {children}
    </MenuContext.Provider>
  )
}

export function useMenu() {
  const context = useContext(MenuContext)
  if (context === undefined) {
    throw new Error('useMenu must be used within a MenuProvider')
  }
  return context
} 