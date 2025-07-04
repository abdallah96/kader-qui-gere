'use client'

import React, { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { formatCurrency, getTimeAgo } from '@/lib/utils'
import { 
  ArrowLeftIcon,
  EyeIcon,
  CheckIcon,
  XMarkIcon,
  ClockIcon
} from '@heroicons/react/24/outline'
import { useSession } from "next-auth/react"

interface Order {
  id: string
  tableNumber: number | null
  customerName: string | null
  status: 'PENDING' | 'PREPARING' | 'READY' | 'SERVED' | 'CANCELLED'
  total: number
  createdAt: string
  items: OrderItem[]
}

interface OrderItem {
  id: string
  name: string
  quantity: number
  price: number
  notes: string | null
}

// Mock data
const mockOrders: Order[] = [
  {
    id: '1',
    tableNumber: 5,
    customerName: 'Jean Dupont',
    status: 'PENDING',
    total: 45.50,
    createdAt: new Date(Date.now() - 1000 * 60 * 15).toISOString(), // 15 minutes ago
    items: [
      { id: '1', name: 'Steak Frites', quantity: 2, price: 24.00, notes: 'Bleu' },
      { id: '2', name: 'Eau Minérale', quantity: 2, price: 3.50, notes: null }
    ]
  },
  {
    id: '2',
    tableNumber: 3,
    customerName: null,
    status: 'PREPARING',
    total: 32.00,
    createdAt: new Date(Date.now() - 1000 * 60 * 8).toISOString(), // 8 minutes ago
    items: [
      { id: '3', name: 'Poulet Rôti', quantity: 1, price: 18.50, notes: 'Sans gluten' },
      { id: '4', name: 'Salade César', quantity: 1, price: 12.50, notes: null },
      { id: '5', name: 'Vin Rouge', quantity: 1, price: 6.00, notes: null }
    ]
  },
  {
    id: '3',
    tableNumber: 7,
    customerName: 'Marie Martin',
    status: 'READY',
    total: 18.50,
    createdAt: new Date(Date.now() - 1000 * 60 * 25).toISOString(), // 25 minutes ago
    items: [
      { id: '6', name: 'Poulet Rôti', quantity: 1, price: 18.50, notes: null }
    ]
  }
]

const statusColors = {
  PENDING: 'bg-yellow-100 text-yellow-800',
  PREPARING: 'bg-blue-100 text-blue-800',
  READY: 'bg-green-100 text-green-800',
  SERVED: 'bg-gray-100 text-gray-800',
  CANCELLED: 'bg-red-100 text-red-800'
}

const statusLabels = {
  PENDING: 'En attente',
  PREPARING: 'En préparation',
  READY: 'Prêt',
  SERVED: 'Servi',
  CANCELLED: 'Annulé'
}

export default function OrdersPage() {
  const { data: session, status } = useSession()
  const router = useRouter()

  // Move all useState hooks to the top before any conditional returns
  const [orders, setOrders] = useState<Order[]>(mockOrders)
  const [selectedStatus, setSelectedStatus] = useState<string>('ALL')
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null)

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

  const filteredOrders = orders.filter(order => 
    selectedStatus === 'ALL' || order.status === selectedStatus
  )

  const updateOrderStatus = (orderId: string, newStatus: Order['status']) => {
    setOrders(orders.map(order =>
      order.id === orderId ? { ...order, status: newStatus } : order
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
              <h1 className="text-xl font-semibold text-gray-900">Commandes</h1>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          {/* Status Filter */}
          <div className="mb-6">
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setSelectedStatus('ALL')}
                className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                  selectedStatus === 'ALL'
                    ? 'bg-primary-600 text-white'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                Toutes
              </button>
              {Object.entries(statusLabels).map(([status, label]) => (
                <button
                  key={status}
                  onClick={() => setSelectedStatus(status)}
                  className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                    selectedStatus === status
                      ? 'bg-primary-600 text-white'
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Orders Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredOrders.map(order => (
              <div key={order.id} className="bg-white rounded-lg shadow p-6">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-lg font-medium text-gray-900">
                      Commande #{order.id}
                    </h3>
                    <p className="text-sm text-gray-500">
                      {order.tableNumber ? `Table ${order.tableNumber}` : 'À emporter'}
                    </p>
                    {order.customerName && (
                      <p className="text-sm text-gray-500">{order.customerName}</p>
                    )}
                  </div>
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${statusColors[order.status]}`}>
                    {statusLabels[order.status]}
                  </span>
                </div>

                <div className="space-y-2 mb-4">
                  {order.items.map(item => (
                    <div key={item.id} className="flex justify-between text-sm">
                      <span>{item.quantity}x {item.name}</span>
                      <span>{formatCurrency(item.price * item.quantity)}</span>
                    </div>
                  ))}
                </div>

                <div className="border-t pt-4 mb-4">
                  <div className="flex justify-between items-center">
                    <span className="font-medium">Total</span>
                    <span className="text-lg font-semibold text-primary-600">
                      {formatCurrency(order.total)}
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    {getTimeAgo(order.createdAt)}
                  </p>
                </div>

                {/* Action Buttons */}
                <div className="flex space-x-2">
                  <button
                    onClick={() => setSelectedOrder(order)}
                    className="flex-1 btn-secondary text-sm"
                  >
                    <EyeIcon className="h-4 w-4 inline mr-1" />
                    Voir
                  </button>
                  
                  {order.status === 'PENDING' && (
                    <button
                      onClick={() => updateOrderStatus(order.id, 'PREPARING')}
                      className="btn-primary text-sm"
                    >
                      <ClockIcon className="h-4 w-4" />
                    </button>
                  )}
                  
                  {order.status === 'PREPARING' && (
                    <button
                      onClick={() => updateOrderStatus(order.id, 'READY')}
                      className="btn-success text-sm"
                    >
                      <CheckIcon className="h-4 w-4" />
                    </button>
                  )}
                  
                  {order.status === 'READY' && (
                    <button
                      onClick={() => updateOrderStatus(order.id, 'SERVED')}
                      className="btn-success text-sm"
                    >
                      Servi
                    </button>
                  )}
                  
                  {['PENDING', 'PREPARING'].includes(order.status) && (
                    <button
                      onClick={() => updateOrderStatus(order.id, 'CANCELLED')}
                      className="btn-danger text-sm"
                    >
                      <XMarkIcon className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          {filteredOrders.length === 0 && (
            <div className="text-center py-12">
              <p className="text-gray-500">Aucune commande trouvée</p>
            </div>
          )}
        </div>
      </div>

      {/* Order Detail Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-md w-full">
            <div className="p-6">
              <div className="flex justify-between items-start mb-4">
                <h2 className="text-xl font-semibold">Commande #{selectedOrder.id}</h2>
                <button
                  onClick={() => setSelectedOrder(null)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <XMarkIcon className="h-6 w-6" />
                </button>
              </div>
              
              <div className="space-y-4">
                <div>
                  <p className="text-sm text-gray-600">Client</p>
                  <p className="font-medium">
                    {selectedOrder.customerName || 'Non spécifié'}
                  </p>
                </div>
                
                <div>
                  <p className="text-sm text-gray-600">Table</p>
                  <p className="font-medium">
                    {selectedOrder.tableNumber ? `Table ${selectedOrder.tableNumber}` : 'À emporter'}
                  </p>
                </div>
                
                <div>
                  <p className="text-sm text-gray-600">Articles</p>
                  <div className="space-y-2">
                    {selectedOrder.items.map(item => (
                      <div key={item.id} className="flex justify-between">
                        <span>{item.quantity}x {item.name}</span>
                        <span>{formatCurrency(item.price * item.quantity)}</span>
                      </div>
                    ))}
                  </div>
                </div>
                
                {selectedOrder.items.some(item => item.notes) && (
                  <div>
                    <p className="text-sm text-gray-600">Notes</p>
                    <div className="space-y-1">
                      {selectedOrder.items.map(item => 
                        item.notes && (
                          <p key={item.id} className="text-sm">
                            <span className="font-medium">{item.name}:</span> {item.notes}
                          </p>
                        )
                      )}
                    </div>
                  </div>
                )}
                
                <div className="border-t pt-4">
                  <div className="flex justify-between items-center">
                    <span className="font-medium">Total</span>
                    <span className="text-lg font-semibold text-primary-600">
                      {formatCurrency(selectedOrder.total)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
} 