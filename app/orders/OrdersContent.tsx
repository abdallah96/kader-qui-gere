'use client'

import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import { 
  PlusIcon,
  EyeIcon,
  CheckCircleIcon,
  XCircleIcon,
  ClockIcon,
  MagnifyingGlassIcon,
  FunnelIcon,
  ArrowPathIcon,
  ExclamationTriangleIcon,
  PrinterIcon
} from '@heroicons/react/24/outline'
import { Dialog, Transition } from '@headlessui/react'
import { Fragment } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card'
import { useOrders } from '@/lib/api'

interface OrderItem {
  id: string
  name: string
  quantity: number
  price: number
  total: number
}

interface Order {
  id: string
  orderNumber: string
  items: OrderItem[]
  total: number
  status: 'PENDING' | 'PREPARING' | 'READY' | 'COMPLETED' | 'CANCELLED'
  createdAt: string
  updatedAt: string
  tableNumber?: number
  customerName?: string
  notes?: string
}

interface OrderDetailsModalProps {
  isOpen: boolean
  onClose: () => void
  order: Order | null
  onStatusUpdate: (orderId: string, status: Order['status']) => void
}

function OrderDetailsModal({ isOpen, onClose, order, onStatusUpdate }: OrderDetailsModalProps) {
  const getStatusColor = (status: Order['status']) => {
    switch (status) {
      case 'PENDING': return 'text-yellow-600 dark:text-yellow-400'
      case 'PREPARING': return 'text-blue-600 dark:text-blue-400'
      case 'READY': return 'text-green-600 dark:text-green-400'
      case 'COMPLETED': return 'text-gray-600 dark:text-gray-400'
      case 'CANCELLED': return 'text-red-600 dark:text-red-400'
      default: return 'text-gray-600 dark:text-gray-400'
    }
  }

  const getStatusText = (status: Order['status']) => {
    switch (status) {
      case 'PENDING': return 'En attente'
      case 'PREPARING': return 'En préparation'
      case 'READY': return 'Prêt'
      case 'COMPLETED': return 'Terminé'
      case 'CANCELLED': return 'Annulé'
      default: return status
    }
  }

  const getNextStatus = (currentStatus: Order['status']): Order['status'] | null => {
    switch (currentStatus) {
      case 'PENDING': return 'PREPARING'
      case 'PREPARING': return 'READY'
      case 'READY': return 'COMPLETED'
      default: return null
    }
  }

  const getPreviousStatus = (currentStatus: Order['status']): Order['status'] | null => {
    switch (currentStatus) {
      case 'PREPARING': return 'PENDING'
      case 'READY': return 'PREPARING'
      case 'COMPLETED': return 'READY'
      default: return null
    }
  }

  if (!order) return null

  const printTicket = () => {
    const printWindow = window.open('', '_blank')
    if (!printWindow) return

    const printContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>Ticket - Commande #${order.orderNumber}</title>
          <style>
            body {
              font-family: 'Courier New', monospace;
              font-size: 12px;
              line-height: 1.4;
              margin: 0;
              padding: 20px;
              max-width: 300px;
            }
            .header {
              text-align: center;
              border-bottom: 2px dashed #000;
              padding-bottom: 10px;
              margin-bottom: 15px;
            }
            .restaurant-name {
              font-size: 18px;
              font-weight: bold;
              margin-bottom: 5px;
            }
            .order-info {
              margin-bottom: 15px;
            }
            .order-number {
              font-size: 14px;
              font-weight: bold;
            }
            .items {
              margin-bottom: 15px;
            }
            .item {
              display: flex;
              justify-content: space-between;
              margin-bottom: 5px;
            }
            .item-name {
              flex: 1;
            }
            .item-quantity {
              margin: 0 10px;
            }
            .item-price {
              text-align: right;
            }
            .total {
              border-top: 1px solid #000;
              padding-top: 10px;
              font-weight: bold;
              text-align: right;
            }
            .footer {
              text-align: center;
              margin-top: 20px;
              border-top: 2px dashed #000;
              padding-top: 10px;
              font-size: 10px;
            }
            @media print {
              body { margin: 0; }
            }
          </style>
        </head>
        <body>
          <div class="header">
            <div class="restaurant-name">K-Gère</div>
            <div>Restaurant Africain</div>
            <div>${new Date().toLocaleDateString('fr-FR')} - ${new Date().toLocaleTimeString('fr-FR')}</div>
          </div>
          
          <div class="order-info">
            <div class="order-number">Commande #${order.orderNumber}</div>
            ${order.tableNumber ? `<div>Table #${order.tableNumber}</div>` : ''}
            ${order.customerName ? `<div>Client: ${order.customerName}</div>` : ''}
            <div>Statut: ${getStatusText(order.status)}</div>
          </div>
          
          <div class="items">
            ${order.items.map(item => `
              <div class="item">
                <span class="item-name">${item.name}</span>
                <span class="item-quantity">${item.quantity}x</span>
                <span class="item-price">${(item.price || 0).toLocaleString('fr-FR')} CFA</span>
              </div>
            `).join('')}
          </div>
          
          <div class="total">
            Total: ${order.total.toLocaleString('fr-FR')} CFA
          </div>
          
          ${order.notes ? `
            <div style="margin-top: 15px; padding: 10px; border: 1px solid #000;">
              <strong>Notes:</strong><br>
              ${order.notes}
            </div>
          ` : ''}
          
          <div class="footer">
            Merci pour votre commande!<br>
            Bon appétit!
          </div>
        </body>
      </html>
    `

    printWindow.document.write(printContent)
    printWindow.document.close()
    printWindow.focus()
    printWindow.print()
    printWindow.close()
  }

  const nextStatus = getNextStatus(order.status)
  const previousStatus = getPreviousStatus(order.status)

  return (
    <Transition appear show={isOpen} as={Fragment}>
      <Dialog as="div" className="relative z-50" onClose={onClose}>
        <Transition.Child
          as={Fragment}
          enter="ease-out duration-300"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in duration-200"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 bg-black/25 backdrop-blur-sm" />
        </Transition.Child>

        <div className="fixed inset-0 overflow-y-auto">
          <div className="flex min-h-full items-center justify-center p-4 text-center">
            <Transition.Child
              as={Fragment}
              enter="ease-out duration-300"
              enterFrom="opacity-0 scale-95"
              enterTo="opacity-100 scale-100"
              leave="ease-in duration-200"
              leaveFrom="opacity-100 scale-100"
              leaveTo="opacity-0 scale-95"
            >
              <Dialog.Panel className="w-full max-w-2xl transform overflow-hidden rounded-2xl bg-white dark:bg-gray-900 p-6 text-left align-middle shadow-xl transition-all">
                <Dialog.Title
                  as="h3"
                  className="text-lg font-medium leading-6 text-gray-900 dark:text-gray-100 mb-4"
                >
                  Commande #{order.orderNumber}
                </Dialog.Title>
                
                <div className="space-y-6">
                  {/* Order Info */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Statut</p>
                      <p className={`font-medium ${getStatusColor(order.status)}`}>
                        {getStatusText(order.status)}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Total</p>
                      <p className="font-medium text-gray-900 dark:text-gray-100">
                        {order.total.toLocaleString('fr-FR')} CFA
                      </p>
                    </div>
                    {order.tableNumber && (
                      <div>
                        <p className="text-sm text-gray-600 dark:text-gray-400">Table</p>
                        <p className="font-medium text-gray-900 dark:text-gray-100">
                          #{order.tableNumber}
                        </p>
                      </div>
                    )}
                    {order.customerName && (
                      <div>
                        <p className="text-sm text-gray-600 dark:text-gray-400">Client</p>
                        <p className="font-medium text-gray-900 dark:text-gray-100">
                          {order.customerName}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Order Items */}
                  <div>
                    <h4 className="font-medium text-gray-900 dark:text-gray-100 mb-3">Articles</h4>
                    <div className="space-y-2">
                      {order.items.map((item, index) => (
                        <div key={index} className="flex justify-between items-center py-2 border-b border-gray-200 dark:border-gray-700 last:border-b-0">
                          <div className="flex-1">
                            <p className="font-medium text-gray-900 dark:text-gray-100">{item.name}</p>
                            <p className="text-sm text-gray-600 dark:text-gray-400">
                              {item.quantity} x {(item.price || 0).toLocaleString('fr-FR')} CFA
                            </p>
                          </div>
                          <p className="font-medium text-gray-900 dark:text-gray-100">
                            {(item.total || 0).toLocaleString('fr-FR')} CFA
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Notes */}
                  {order.notes && (
                    <div>
                      <h4 className="font-medium text-gray-900 dark:text-gray-100 mb-2">Notes</h4>
                      <p className="text-sm text-gray-600 dark:text-gray-400 bg-gray-50 dark:bg-gray-800 p-3 rounded-lg">
                        {order.notes}
                      </p>
                    </div>
                  )}

                  {/* Status Actions */}
                  <div className="flex justify-between items-center pt-4 border-t border-gray-200 dark:border-gray-700">
                    <div className="text-sm text-gray-600 dark:text-gray-400">
                      Créé le {new Date(order.createdAt).toLocaleString('fr-FR')}
                    </div>
                    <div className="flex space-x-2">
                      <button
                        onClick={printTicket}
                        className="btn-secondary text-sm flex items-center space-x-1"
                      >
                        <PrinterIcon className="h-4 w-4" />
                        <span>Imprimer</span>
                      </button>
                      {previousStatus && (
                        <button
                          onClick={() => onStatusUpdate(order.id, previousStatus)}
                          className="btn-secondary text-sm"
                        >
                          Précédent
                        </button>
                      )}
                      {nextStatus && (
                        <button
                          onClick={() => onStatusUpdate(order.id, nextStatus)}
                          className="btn-primary text-sm"
                        >
                          Suivant
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </div>
      </Dialog>
    </Transition>
  )
}

export default function OrdersContent() {
  const router = useRouter()

  const [selectedStatus, setSelectedStatus] = useState<string>('ALL')
  const [searchTerm, setSearchTerm] = useState('')
  const [showDetailsModal, setShowDetailsModal] = useState(false)
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [updatingStatus, setUpdatingStatus] = useState<string | null>(null)

  // Use the orders hook
  const { data: orders, loading, error: hookError } = useOrders()

  const updateOrderStatus = async (orderId: string, status: Order['status']) => {
    setUpdatingStatus(orderId)
    try {
      const response = await fetch(`/api/orders/${orderId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status }),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Erreur lors de la mise à jour du statut')
      }

      // Optimistically update the order in the list
      if (orders) {
        const updatedOrders = orders.map((order: any) => 
          order.id === orderId ? { ...order, status } : order
        )
        // Force a re-render by updating the cache
        router.refresh()
      }
      
      setShowDetailsModal(false)
      setError(null)
    } catch (error) {
      console.error('Erreur:', error)
      setError(error instanceof Error ? error.message : 'Erreur lors de la mise à jour du statut')
    } finally {
      setUpdatingStatus(null)
    }
  }

  const getStatusColor = (status: Order['status']) => {
    switch (status) {
      case 'PENDING': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
      case 'PREPARING': return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
      case 'READY': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
      case 'COMPLETED': return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200'
      case 'CANCELLED': return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200'
    }
  }

  const getStatusText = (status: Order['status']) => {
    switch (status) {
      case 'PENDING': return 'En attente'
      case 'PREPARING': return 'En préparation'
      case 'READY': return 'Prêt'
      case 'COMPLETED': return 'Terminé'
      case 'CANCELLED': return 'Annulé'
      default: return status
    }
  }

  const getStatusIcon = (status: Order['status']) => {
    switch (status) {
      case 'PENDING': return <ClockIcon className="h-4 w-4" />
      case 'PREPARING': return <ExclamationTriangleIcon className="h-4 w-4" />
      case 'READY': return <CheckCircleIcon className="h-4 w-4" />
      case 'COMPLETED': return <CheckCircleIcon className="h-4 w-4" />
      case 'CANCELLED': return <XCircleIcon className="h-4 w-4" />
      default: return <ClockIcon className="h-4 w-4" />
    }
  }

  const filteredOrders = (orders || []).filter((order: any) => {
    const matchesStatus = selectedStatus === 'ALL' || order.status === selectedStatus
    const matchesSearch = (order.orderNumber || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (order.customerName && order.customerName.toLowerCase().includes(searchTerm.toLowerCase()))
    return matchesStatus && matchesSearch
  })

  const statusList = ['ALL', 'PENDING', 'PREPARING', 'READY', 'COMPLETED', 'CANCELLED']

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      {/* Header */}
      <div className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold gradient-text">
                Gestion des Commandes
              </h1>
              <p className="mt-2 text-gray-600 dark:text-gray-400">
                Suivez et gérez vos commandes en temps réel
              </p>
            </div>
            <button
              onClick={() => router.push('/orders/new')}
              className="btn-primary flex items-center space-x-2"
            >
              <PlusIcon className="h-5 w-5" />
              <span>Nouvelle commande</span>
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Filters */}
        <Card className="mb-8">
          <CardContent className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="relative">
                <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Rechercher une commande..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="input-field pl-10"
                />
              </div>
              <div>
                <select
                  value={selectedStatus}
                  onChange={(e) => setSelectedStatus(e.target.value)}
                  className="input-field"
                >
                  {statusList.map(status => (
                    <option key={status} value={status}>
                      {status === 'ALL' ? 'Tous les statuts' : getStatusText(status as Order['status'])}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex items-end">
                <button
                  onClick={() => window.location.reload()}
                  className="btn-secondary w-full flex items-center justify-center space-x-2"
                >
                  <ArrowPathIcon className="h-4 w-4" />
                  <span>Actualiser</span>
                </button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Error Message */}
        {(error || hookError) && (
          <div className="alert alert-error mb-6">
            <div className="flex">
              <ExclamationTriangleIcon className="h-5 w-5 text-red-400" />
              <div className="ml-3">
                <p className="text-sm">{error || hookError}</p>
              </div>
            </div>
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <Card>
            <CardContent className="p-8">
              <div className="text-center">
                <ArrowPathIcon className="h-8 w-8 text-gray-400 mx-auto animate-spin" />
                <p className="mt-2 text-gray-600 dark:text-gray-400">Chargement des commandes...</p>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Orders */}
        {!loading && filteredOrders.length === 0 ? (
          <Card>
            <CardContent className="p-8">
              <div className="text-center">
                <ExclamationTriangleIcon className="h-12 w-12 text-gray-400 mx-auto" />
                <h3 className="mt-4 text-lg font-medium text-gray-900 dark:text-gray-100">Aucune commande trouvée</h3>
                <p className="mt-2 text-gray-600 dark:text-gray-400">
                  {searchTerm || selectedStatus !== 'ALL' 
                    ? 'Aucune commande ne correspond à vos critères de recherche.'
                    : 'Aucune commande pour le moment.'
                  }
                </p>
                {!searchTerm && selectedStatus === 'ALL' && (
                  <button
                    onClick={() => router.push('/orders/new')}
                    className="mt-4 btn-primary"
                  >
                    Créer votre première commande
                  </button>
                )}
              </div>
            </CardContent>
          </Card>
        ) : !loading && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredOrders.map((order: any) => (
              <Card key={order.id} className="hover-lift">
                <CardContent className="p-6">
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-1">
                        Commande #{order.orderNumber}
                      </h3>
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        Créé le {new Date(order.createdAt || new Date()).toLocaleString('fr-FR')}
                      </p>
                    </div>
                    <select
                      value={order.status}
                      onChange={(e) => updateOrderStatus(order.id, e.target.value as Order['status'])}
                      disabled={updatingStatus === order.id}
                      className={`text-xs font-medium px-2 py-1 rounded-full border-0 focus:ring-2 focus:ring-offset-2 focus:ring-orange-500 ${getStatusColor(order.status)} ${updatingStatus === order.id ? 'opacity-50 cursor-not-allowed' : ''}`}
                    >
                      <option value="PENDING">En attente</option>
                      <option value="PREPARING">En préparation</option>
                      <option value="READY">Prêt</option>
                      <option value="COMPLETED">Terminé</option>
                      <option value="CANCELLED">Annulé</option>
                    </select>
                  </div>

                  <div className="space-y-3 mb-4">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600 dark:text-gray-400">Total:</span>
                      <span className="font-semibold text-gray-900 dark:text-gray-100">
                        {(order.total || 0).toLocaleString('fr-FR')} CFA
                      </span>
                    </div>
                    
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600 dark:text-gray-400">Articles:</span>
                      <span className="font-medium text-gray-900 dark:text-gray-100">
                        {order.items.length} article{order.items.length > 1 ? 's' : ''}
                      </span>
                    </div>

                    {order.tableNumber && (
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-gray-600 dark:text-gray-400">Table:</span>
                        <span className="font-medium text-gray-900 dark:text-gray-100">
                          #{order.tableNumber}
                        </span>
                      </div>
                    )}

                    {order.customerName && (
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-gray-600 dark:text-gray-400">Client:</span>
                        <span className="font-medium text-gray-900 dark:text-gray-100">
                          {order.customerName}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="flex space-x-2">
                    <button
                      onClick={() => {
                        setSelectedOrder(order)
                        setShowDetailsModal(true)
                      }}
                      className="flex-1 btn-primary text-sm py-2 flex items-center justify-center space-x-1"
                    >
                      <EyeIcon className="h-4 w-4" />
                      <span>Détails</span>
                    </button>
                    <button
                      onClick={() => {
                        // Quick print function
                        const printWindow = window.open('', '_blank')
                        if (!printWindow) return

                        const printContent = `
                          <!DOCTYPE html>
                          <html>
                            <head>
                              <title>Ticket - Commande #${order.orderNumber}</title>
                              <style>
                                body {
                                  font-family: 'Courier New', monospace;
                                  font-size: 12px;
                                  line-height: 1.4;
                                  margin: 0;
                                  padding: 20px;
                                  max-width: 300px;
                                }
                                .header {
                                  text-align: center;
                                  border-bottom: 2px dashed #000;
                                  padding-bottom: 10px;
                                  margin-bottom: 15px;
                                }
                                .restaurant-name {
                                  font-size: 18px;
                                  font-weight: bold;
                                  margin-bottom: 5px;
                                }
                                .order-info {
                                  margin-bottom: 15px;
                                }
                                .order-number {
                                  font-size: 14px;
                                  font-weight: bold;
                                }
                                .items {
                                  margin-bottom: 15px;
                                }
                                .item {
                                  display: flex;
                                  justify-content: space-between;
                                  margin-bottom: 5px;
                                }
                                .item-name {
                                  flex: 1;
                                }
                                .item-quantity {
                                  margin: 0 10px;
                                }
                                .item-price {
                                  text-align: right;
                                }
                                .total {
                                  border-top: 1px solid #000;
                                  padding-top: 10px;
                                  font-weight: bold;
                                  text-align: right;
                                }
                                .footer {
                                  text-align: center;
                                  margin-top: 20px;
                                  border-top: 2px dashed #000;
                                  padding-top: 10px;
                                  font-size: 10px;
                                }
                                @media print {
                                  body { margin: 0; }
                                }
                              </style>
                            </head>
                            <body>
                              <div class="header">
                                <div class="restaurant-name">K-Gère</div>
                                <div>Restaurant Africain</div>
                                <div>${new Date().toLocaleDateString('fr-FR')} - ${new Date().toLocaleTimeString('fr-FR')}</div>
                              </div>
                              
                              <div class="order-info">
                                <div class="order-number">Commande #${order.orderNumber}</div>
                                ${order.tableNumber ? `<div>Table #${order.tableNumber}</div>` : ''}
                                ${order.customerName ? `<div>Client: ${order.customerName}</div>` : ''}
                                <div>Statut: ${getStatusText(order.status)}</div>
                              </div>
                              
                              <div class="items">
                                ${order.items.map((item: any) => `
                                  <div class="item">
                                    <span class="item-name">${item.name}</span>
                                    <span class="item-quantity">${item.quantity}x</span>
                                    <span class="item-price">${(item.price || 0).toLocaleString('fr-FR')} CFA</span>
                                  </div>
                                `).join('')}
                              </div>
                              
                              <div class="total">
                                Total: ${order.total.toLocaleString('fr-FR')} CFA
                              </div>
                              
                              ${order.notes ? `
                                <div style="margin-top: 15px; padding: 10px; border: 1px solid #000;">
                                  <strong>Notes:</strong><br>
                                  ${order.notes}
                                </div>
                              ` : ''}
                              
                              <div class="footer">
                                Merci pour votre commande!<br>
                                Bon appétit!
                              </div>
                            </body>
                          </html>
                        `

                        printWindow.document.write(printContent)
                        printWindow.document.close()
                        printWindow.focus()
                        printWindow.print()
                        printWindow.close()
                      }}
                      className="btn-secondary text-sm py-2 flex items-center justify-center space-x-1"
                    >
                      <PrinterIcon className="h-4 w-4" />
                      <span>Imprimer</span>
                    </button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Order Details Modal */}
      <OrderDetailsModal
        isOpen={showDetailsModal}
        onClose={() => setShowDetailsModal(false)}
        order={selectedOrder}
        onStatusUpdate={updateOrderStatus}
      />
    </div>
  )
} 