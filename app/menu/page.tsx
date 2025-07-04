'use client'

import React, { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { formatCurrency } from '@/lib/utils'
import { 
  ArrowLeftIcon,
  PlusIcon,
  PencilIcon,
  TrashIcon,
  EyeIcon,
  EyeSlashIcon
} from '@heroicons/react/24/outline'
import { useSession } from "next-auth/react"

interface MenuItem {
  id: string
  name: string
  description: string
  price: number
  category: string
  isAvailable: boolean
  stockLevel: number
  image?: string
}

interface Category {
  id: string
  name: string
  description?: string
}

// Mock data
const mockCategories: Category[] = [
  { id: '1', name: 'Entrées', description: 'Entrées et apéritifs' },
  { id: '2', name: 'Plats', description: 'Plats principaux' },
  { id: '3', name: 'Desserts', description: 'Desserts et pâtisseries' },
  { id: '4', name: 'Boissons', description: 'Boissons et rafraîchissements' }
]

const mockMenuItems: MenuItem[] = [
  {
    id: '1',
    name: 'Salade César',
    description: 'Laitue romaine, parmesan, croûtons, sauce césar',
    price: 12.50,
    category: 'Entrées',
    isAvailable: true,
    stockLevel: 20
  },
  {
    id: '2',
    name: 'Steak Frites',
    description: 'Steak de bœuf, frites maison, sauce au poivre',
    price: 24.00,
    category: 'Plats',
    isAvailable: true,
    stockLevel: 15
  },
  {
    id: '3',
    name: 'Poulet Rôti',
    description: 'Poulet fermier rôti, légumes de saison',
    price: 18.50,
    category: 'Plats',
    isAvailable: true,
    stockLevel: 12
  },
  {
    id: '4',
    name: 'Tiramisu',
    description: 'Dessert italien classique',
    price: 8.50,
    category: 'Desserts',
    isAvailable: true,
    stockLevel: 10
  },
  {
    id: '5',
    name: 'Eau Minérale',
    description: 'Eau minérale naturelle 50cl',
    price: 3.50,
    category: 'Boissons',
    isAvailable: true,
    stockLevel: 50
  },
  {
    id: '6',
    name: 'Vin Rouge',
    description: 'Verre de vin rouge de la maison',
    price: 6.00,
    category: 'Boissons',
    isAvailable: true,
    stockLevel: 30
  }
]

export default function MenuPage() {
  const { data: session, status } = useSession()
  const router = useRouter()

  // Move all useState hooks to the top before any conditional returns
  const [menuItems, setMenuItems] = useState<MenuItem[]>(mockMenuItems)
  const [categories, setCategories] = useState<Category[]>(mockCategories)
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL')
  const [searchTerm, setSearchTerm] = useState('')
  const [showAddModal, setShowAddModal] = useState(false)
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null)

  useEffect(() => {
    if (status === "unauthenticated") {
      router.replace("/auth/signin")
    }
  }, [status, router])

  if (status === "loading") {
    return <div className="min-h-screen flex items-center justify-center">Chargement...</div>
  }
  if (!session?.user) {
    return null
  }

  const filteredItems = menuItems.filter(item => {
    const matchesCategory = selectedCategory === 'ALL' || item.category === selectedCategory
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.description.toLowerCase().includes(searchTerm.toLowerCase())
    return matchesCategory && matchesSearch
  })

  const addMenuItem = (item: Omit<MenuItem, 'id'>) => {
    const newItem: MenuItem = {
      ...item,
      id: Date.now().toString()
    }
    setMenuItems([...menuItems, newItem])
    setShowAddModal(false)
  }

  const updateMenuItem = (id: string, updates: Partial<MenuItem>) => {
    setMenuItems(menuItems.map(item =>
      item.id === id ? { ...item, ...updates } : item
    ))
    setEditingItem(null)
  }

  const deleteMenuItem = (id: string) => {
    if (confirm('Êtes-vous sûr de vouloir supprimer cet article ?')) {
      setMenuItems(menuItems.filter(item => item.id !== id))
    }
  }

  const toggleAvailability = (id: string) => {
    setMenuItems(menuItems.map(item =>
      item.id === id ? { ...item, isAvailable: !item.isAvailable } : item
    ))
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => router.push('/')}
                className="text-gray-400 hover:text-gray-600"
              >
                <ArrowLeftIcon className="h-6 w-6" />
              </button>
              <h1 className="text-xl font-semibold text-gray-900">Gestion du Menu</h1>
            </div>
            <button
              onClick={() => setShowAddModal(true)}
              className="btn-primary"
            >
              <PlusIcon className="h-4 w-4 inline mr-2" />
              Ajouter un Article
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          {/* Filters */}
          <div className="mb-6 space-y-4">
            <input
              type="text"
              placeholder="Rechercher un article..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="input-field max-w-md"
            />
            
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setSelectedCategory('ALL')}
                className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                  selectedCategory === 'ALL'
                    ? 'bg-primary-600 text-white'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                Tous
              </button>
              {categories.map(category => (
                <button
                  key={category.id}
                  onClick={() => setSelectedCategory(category.name)}
                  className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                    selectedCategory === category.name
                      ? 'bg-primary-600 text-white'
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
                >
                  {category.name}
                </button>
              ))}
            </div>
          </div>

          {/* Menu Items Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredItems.map(item => (
              <div key={item.id} className="bg-white rounded-lg shadow p-6">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex-1">
                    <h3 className="text-lg font-medium text-gray-900">{item.name}</h3>
                    <p className="text-sm text-gray-600 mt-1">{item.description}</p>
                    <p className="text-lg font-semibold text-primary-600 mt-2">
                      {formatCurrency(item.price)}
                    </p>
                  </div>
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => toggleAvailability(item.id)}
                      className={`p-2 rounded-full ${
                        item.isAvailable 
                          ? 'text-green-600 hover:bg-green-50' 
                          : 'text-red-600 hover:bg-red-50'
                      }`}
                    >
                      {item.isAvailable ? (
                        <EyeIcon className="h-5 w-5" />
                      ) : (
                        <EyeSlashIcon className="h-5 w-5" />
                      )}
                    </button>
                    <button
                      onClick={() => setEditingItem(item)}
                      className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-50 rounded-full"
                    >
                      <PencilIcon className="h-5 w-5" />
                    </button>
                    <button
                      onClick={() => deleteMenuItem(item.id)}
                      className="p-2 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-full"
                    >
                      <TrashIcon className="h-5 w-5" />
                    </button>
                  </div>
                </div>
                
                <div className="flex justify-between items-center text-sm text-gray-500">
                  <span>Catégorie: {item.category}</span>
                  <span>Stock: {item.stockLevel}</span>
                </div>
                
                <div className={`mt-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                  item.isAvailable 
                    ? 'bg-green-100 text-green-800' 
                    : 'bg-red-100 text-red-800'
                }`}>
                  {item.isAvailable ? 'Disponible' : 'Indisponible'}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
} 