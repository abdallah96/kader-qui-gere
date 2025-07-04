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
// interface pour les items du menu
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
  const [menuItems, setMenuItems] = useState<MenuItem[]>(mockMenuItems)
  const [categories, setCategories] = useState<Category[]>(mockCategories)
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL')
  const [searchTerm, setSearchTerm] = useState('')
  const [showAddModal, setShowAddModal] = useState(false)
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null)
  const router = useRouter()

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
                onClick={() => router.back()}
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
                Toutes les catégories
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
                    <p className="text-sm text-gray-600">{item.description}</p>
                    <p className="text-sm text-gray-500 mt-1">{item.category}</p>
                  </div>
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => toggleAvailability(item.id)}
                      className={`p-1 rounded ${
                        item.isAvailable 
                          ? 'text-green-600 hover:text-green-700' 
                          : 'text-red-600 hover:text-red-700'
                      }`}
                    >
                      {item.isAvailable ? (
                        <EyeIcon className="h-4 w-4" />
                      ) : (
                        <EyeSlashIcon className="h-4 w-4" />
                      )}
                    </button>
                    <button
                      onClick={() => setEditingItem(item)}
                      className="text-gray-400 hover:text-gray-600 p-1 rounded"
                    >
                      <PencilIcon className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => deleteMenuItem(item.id)}
                      className="text-red-400 hover:text-red-600 p-1 rounded"
                    >
                      <TrashIcon className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="space-y-2 mb-4">
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Prix</span>
                    <span className="font-medium">{formatCurrency(item.price)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Stock</span>
                    <span className={`font-medium ${
                      item.stockLevel < 5 ? 'text-red-600' : 
                      item.stockLevel < 10 ? 'text-yellow-600' : 'text-green-600'
                    }`}>
                      {item.stockLevel} unités
                    </span>
                  </div>
                </div>

                <div className="flex space-x-2">
                  <button
                    onClick={() => setEditingItem(item)}
                    className="flex-1 btn-secondary text-sm"
                  >
                    Modifier
                  </button>
                  <button
                    onClick={() => updateMenuItem(item.id, { stockLevel: item.stockLevel + 1 })}
                    className="btn-success text-sm"
                  >
                    +1 Stock
                  </button>
                </div>
              </div>
            ))}
          </div>

          {filteredItems.length === 0 && (
            <div className="text-center py-12">
              <p className="text-gray-500">Aucun article trouvé</p>
            </div>
          )}
        </div>
      </div>

      {/* Add/Edit Modal */}
      {(showAddModal || editingItem) && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-md w-full">
            <div className="p-6">
              <h2 className="text-xl font-semibold mb-4">
                {editingItem ? 'Modifier l\'article' : 'Ajouter un article'}
              </h2>
              
              <form onSubmit={(e) => {
                e.preventDefault()
                const formData = new FormData(e.currentTarget)
                const itemData = {
                  name: formData.get('name') as string,
                  description: formData.get('description') as string,
                  price: parseFloat(formData.get('price') as string),
                  category: formData.get('category') as string,
                  stockLevel: parseInt(formData.get('stockLevel') as string),
                  isAvailable: true
                }
                
                if (editingItem) {
                  updateMenuItem(editingItem.id, itemData)
                } else {
                  addMenuItem(itemData)
                }
              }}>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Nom
                    </label>
                    <input
                      type="text"
                      name="name"
                      defaultValue={editingItem?.name}
                      required
                      className="input-field"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Description
                    </label>
                    <textarea
                      name="description"
                      defaultValue={editingItem?.description}
                      rows={3}
                      className="input-field"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Prix (€)
                    </label>
                    <input
                      type="number"
                      name="price"
                      step="0.01"
                      min="0"
                      defaultValue={editingItem?.price}
                      required
                      className="input-field"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Catégorie
                    </label>
                    <select
                      name="category"
                      defaultValue={editingItem?.category}
                      required
                      className="input-field"
                    >
                      {categories.map(category => (
                        <option key={category.id} value={category.name}>
                          {category.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Niveau de stock
                    </label>
                    <input
                      type="number"
                      name="stockLevel"
                      min="0"
                      defaultValue={editingItem?.stockLevel || 0}
                      required
                      className="input-field"
                    />
                  </div>
                </div>
                
                <div className="flex space-x-3 mt-6">
                  <button
                    type="submit"
                    className="flex-1 btn-primary"
                  >
                    {editingItem ? 'Modifier' : 'Ajouter'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowAddModal(false)
                      setEditingItem(null)
                    }}
                    className="flex-1 btn-secondary"
                  >
                    Annuler
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  )
} 