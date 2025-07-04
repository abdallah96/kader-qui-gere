'use client'

import React, { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { formatCurrency } from '@/lib/utils'
import { 
  ArrowLeftIcon,
  PlusIcon,
  MinusIcon,
  TrashIcon,
  PrinterIcon,
  CheckIcon
} from '@heroicons/react/24/outline'

interface MenuItem {
  id: string
  name: string
  description: string
  price: number
  category: string
  isAvailable: boolean
  stockLevel: number
}

interface OrderItem {
  id: string
  name: string
  price: number
  quantity: number
  notes: string
}

// Mock data - in real app this would come from API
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

const categories = ['Tous', 'Entrées', 'Plats', 'Desserts', 'Boissons']

export default function NewOrderPage() {
  const [selectedCategory, setSelectedCategory] = useState('Tous')
  const [orderItems, setOrderItems] = useState<OrderItem[]>([])
  const [tableNumber, setTableNumber] = useState('')
  const [customerName, setCustomerName] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const [showSuccessModal, setShowSuccessModal] = useState(false)
  const [submittedOrder, setSubmittedOrder] = useState<any>(null)
  const router = useRouter()

  const filteredItems = mockMenuItems.filter(item => {
    const matchesCategory = selectedCategory === 'Tous' || item.category === selectedCategory
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.description.toLowerCase().includes(searchTerm.toLowerCase())
    return matchesCategory && matchesSearch && item.isAvailable
  })

  const addToOrder = (item: MenuItem) => {
    const existingItem = orderItems.find(orderItem => orderItem.id === item.id)
    
    if (existingItem) {
      setOrderItems(orderItems.map(orderItem =>
        orderItem.id === item.id
          ? { ...orderItem, quantity: orderItem.quantity + 1 }
          : orderItem
      ))
    } else {
      setOrderItems([...orderItems, {
        id: item.id,
        name: item.name,
        price: item.price,
        quantity: 1,
        notes: ''
      }])
    }
  }

  const updateQuantity = (itemId: string, newQuantity: number) => {
    if (newQuantity <= 0) {
      removeFromOrder(itemId)
    } else {
      setOrderItems(orderItems.map(item =>
        item.id === itemId ? { ...item, quantity: newQuantity } : item
      ))
    }
  }

  const removeFromOrder = (itemId: string) => {
    setOrderItems(orderItems.filter(item => item.id !== itemId))
  }

  const updateNotes = (itemId: string, notes: string) => {
    setOrderItems(orderItems.map(item =>
      item.id === itemId ? { ...item, notes } : item
    ))
  }

  const total = orderItems.reduce((sum, item) => sum + (item.price * item.quantity), 0)

  const handleSubmitOrder = () => {
    if (orderItems.length === 0) {
      alert('Veuillez ajouter au moins un article à la commande')
      return
    }

    // In a real app, this would send to API
    const order = {
      id: Date.now().toString(),
      tableNumber: tableNumber ? parseInt(tableNumber) : null,
      customerName,
      items: orderItems,
      total,
      status: 'PENDING',
      createdAt: new Date()
    }

    console.log('Order submitted:', order)
    setSubmittedOrder(order)
    setShowSuccessModal(true)
  }

  const printReceipt = () => {
    const receipt = `
      KADER QUI GÈRE
      ================
      ${new Date().toLocaleString('fr-FR')}
      
      ${tableNumber ? `Table: ${tableNumber}` : ''}
      ${customerName ? `Client: ${customerName}` : ''}
      
      ARTICLES:
      ${orderItems.map(item => 
        `${item.name} x${item.quantity} - ${formatCurrency(item.price * item.quantity)}`
      ).join('\n')}
      
      ${orderItems.map(item => item.notes ? `Notes: ${item.notes}` : '').filter(note => note).join('\n')}
      
      TOTAL: ${formatCurrency(total)}
      ================
      Merci de votre visite!
    `
    
    const printWindow = window.open('', '_blank')
    printWindow?.document.write(`<pre>${receipt}</pre>`)
    printWindow?.print()
  }

  const handleBackToHome = () => {
    router.push('/')
  }

  const handleNewOrder = () => {
    setOrderItems([])
    setTableNumber('')
    setCustomerName('')
    setShowSuccessModal(false)
    setSubmittedOrder(null)
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              <button
                onClick={handleBackToHome}
                className="text-gray-400 hover:text-gray-600"
              >
                <ArrowLeftIcon className="h-6 w-6" />
              </button>
              <h1 className="text-xl font-semibold text-gray-900">Nouvelle Commande</h1>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Menu Section */}
            <div className="lg:col-span-2">
              <div className="bg-white rounded-lg shadow p-6">
                <h2 className="text-lg font-medium text-gray-900 mb-4">Menu</h2>
                
                {/* Search and Filter */}
                <div className="mb-6 space-y-4">
                  <input
                    type="text"
                    placeholder="Rechercher un plat..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="input-field"
                  />
                  
                  <div className="flex flex-wrap gap-2">
                    {categories.map(category => (
                      <button
                        key={category}
                        onClick={() => setSelectedCategory(category)}
                        className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                          selectedCategory === category
                            ? 'bg-primary-600 text-white'
                            : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                        }`}
                      >
                        {category}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Menu Items Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {filteredItems.map(item => (
                    <div
                      key={item.id}
                      className="border rounded-lg p-4 hover:shadow-md transition-shadow cursor-pointer"
                      onClick={() => addToOrder(item)}
                    >
                      <div className="flex justify-between items-start mb-2">
                        <h3 className="font-medium text-gray-900">{item.name}</h3>
                        <span className="text-lg font-semibold text-primary-600">
                          {formatCurrency(item.price)}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600 mb-3">{item.description}</p>
                      <div className="flex justify-between items-center">
                        <span className="text-xs text-gray-500">
                          Stock: {item.stockLevel}
                        </span>
                        <button className="btn-primary text-sm py-1 px-3">
                          <PlusIcon className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Order Summary */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-lg shadow p-6 sticky top-6">
                <h2 className="text-lg font-medium text-gray-900 mb-4">Commande</h2>
                
                {/* Order Details */}
                <div className="space-y-4 mb-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Numéro de Table
                    </label>
                    <input
                      type="number"
                      value={tableNumber}
                      onChange={(e) => setTableNumber(e.target.value)}
                      className="input-field"
                      placeholder="Ex: 5"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Nom du Client
                    </label>
                    <input
                      type="text"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      className="input-field"
                      placeholder="Nom du client"
                    />
                  </div>
                </div>

                {/* Order Items */}
                <div className="space-y-3 mb-6">
                  {orderItems.map(item => (
                    <div key={item.id} className="border rounded-lg p-3">
                      <div className="flex justify-between items-start mb-2">
                        <div className="flex-1">
                          <h4 className="font-medium text-gray-900">{item.name}</h4>
                          <p className="text-sm text-gray-600">
                            {formatCurrency(item.price)} x {item.quantity}
                          </p>
                        </div>
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={() => updateQuantity(item.id, item.quantity - 1)}
                            className="text-gray-400 hover:text-gray-600"
                          >
                            <MinusIcon className="h-4 w-4" />
                          </button>
                          <span className="text-sm font-medium">{item.quantity}</span>
                          <button
                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                            className="text-gray-400 hover:text-gray-600"
                          >
                            <PlusIcon className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => removeFromOrder(item.id)}
                            className="text-red-400 hover:text-red-600"
                          >
                            <TrashIcon className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                      
                      <input
                        type="text"
                        value={item.notes}
                        onChange={(e) => updateNotes(item.id, e.target.value)}
                        placeholder="Notes spéciales..."
                        className="input-field text-sm"
                      />
                    </div>
                  ))}
                </div>

                {/* Total */}
                <div className="border-t pt-4 mb-6">
                  <div className="flex justify-between items-center text-lg font-semibold">
                    <span>Total</span>
                    <span>{formatCurrency(total)}</span>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="space-y-3">
                  <button
                    onClick={handleSubmitOrder}
                    disabled={orderItems.length === 0}
                    className="w-full btn-success disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Soumettre la Commande
                  </button>
                  
                  <button
                    onClick={printReceipt}
                    disabled={orderItems.length === 0}
                    className="w-full btn-secondary disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <PrinterIcon className="h-4 w-4 inline mr-2" />
                    Imprimer Reçu
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Success Modal */}
      {showSuccessModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <div className="text-center">
              <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-green-100 mb-4">
                <CheckIcon className="h-6 w-6 text-green-600" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                Commande Soumise!
              </h3>
              <p className="text-sm text-gray-600 mb-6">
                Votre commande a été enregistrée avec succès.
              </p>
              
              <div className="space-y-3">
                <button
                  onClick={printReceipt}
                  className="w-full btn-secondary"
                >
                  <PrinterIcon className="h-4 w-4 inline mr-2" />
                  Imprimer le Reçu
                </button>
                
                <button
                  onClick={handleNewOrder}
                  className="w-full btn-primary"
                >
                  Nouvelle Commande
                </button>
                
                <button
                  onClick={handleBackToHome}
                  className="w-full btn-outline"
                >
                  Retour à l'Accueil
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
} 