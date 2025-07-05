'use client'

import React, { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'
import { 
  ArrowLeftIcon,
  PencilIcon,
  TrashIcon,
  ExclamationTriangleIcon,
  CheckCircleIcon,
  TagIcon,
  CurrencyDollarIcon,
  CubeIcon
} from '@heroicons/react/24/outline'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card'
import { Dialog, Transition } from '@headlessui/react'
import { Fragment } from 'react'

interface ViewMenuItemPageProps {
  params: { id: string }
}

interface MenuItem {
  id: string
  name: string
  description: string | null
  price: number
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

export default function ViewMenuItemPage({ params }: ViewMenuItemPageProps) {
  const { data: session, status } = useSession()
  const router = useRouter()
  
  const [menuItem, setMenuItem] = useState<MenuItem | null>(null)
  const [loading, setLoading] = useState(true)
  const [deleteLoading, setDeleteLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [showDeleteModal, setShowDeleteModal] = useState(false)

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/signin')
    }
  }, [status, router])

  useEffect(() => {
    const loadMenuItem = async () => {
      try {
        const response = await fetch(`/api/menu-items/${params.id}`)
        if (!response.ok) {
          if (response.status === 404) {
            throw new Error('Article non trouvé')
          }
          throw new Error('Erreur lors du chargement')
        }
        const item = await response.json()
        setMenuItem(item)
      } catch (error) {
        console.error('Erreur lors du chargement:', error)
        setError(error instanceof Error ? error.message : 'Impossible de charger les données de l\'article')
      } finally {
        setLoading(false)
      }
    }

    if (params.id) {
      loadMenuItem()
    }
  }, [params.id])

  const handleDelete = async () => {
    if (!menuItem) return

    setDeleteLoading(true)
    try {
      const response = await fetch(`/api/menu-items/${menuItem.id}`, {
        method: 'DELETE',
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Erreur lors de la suppression')
      }

      router.push('/menu')
    } catch (error) {
      console.error('Erreur:', error)
      setError(error instanceof Error ? error.message : 'Erreur lors de la suppression de l\'article')
    } finally {
      setDeleteLoading(false)
      setShowDeleteModal(false)
    }
  }

  const formatCurrency = (amount: number) => {
    return (amount || 0).toLocaleString('fr-FR') + ' CFA'
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('fr-FR')
  }

  const getStockStatus = () => {
    if (!menuItem) return { color: 'gray', text: 'Inconnu' }
    
    if (menuItem.stockLevel <= 0) {
      return { color: 'red', text: 'Rupture de stock' }
    } else if (menuItem.stockLevel <= menuItem.minStockLevel) {
      return { color: 'yellow', text: 'Stock faible' }
    } else {
      return { color: 'green', text: 'En stock' }
    }
  }

  if (status === 'loading' || loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600 dark:text-gray-400">Chargement...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex items-center justify-center">
        <div className="text-center">
          <ExclamationTriangleIcon className="h-12 w-12 text-red-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">
            Erreur de chargement
          </h3>
          <p className="text-gray-600 dark:text-gray-400 mb-4">{error}</p>
          <button
            onClick={() => router.push('/menu')}
            className="btn-primary"
          >
            Retour au menu
          </button>
        </div>
      </div>
    )
  }

  if (!menuItem) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600 dark:text-gray-400">Article non trouvé</p>
          <button
            onClick={() => router.push('/menu')}
            className="btn-primary mt-4"
          >
            Retour au menu
          </button>
        </div>
      </div>
    )
  }

  const stockStatus = getStockStatus()

  return (
    <>
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
        {/* Header */}
        <div className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <button
                  onClick={() => router.back()}
                  className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                >
                  <ArrowLeftIcon className="h-6 w-6 text-gray-600 dark:text-gray-400" />
                </button>
                <div>
                  <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                    {menuItem.name}
                  </h1>
                  <p className="mt-2 text-gray-600 dark:text-gray-400">
                    Détails du plat
                  </p>
                </div>
              </div>
              <div className="flex items-center space-x-4">
                <button
                  onClick={() => router.push(`/menu/${menuItem.id}/edit`)}
                  className="btn-secondary flex items-center space-x-2"
                >
                  <PencilIcon className="h-4 w-4" />
                  <span>Modifier</span>
                </button>
                <button
                  onClick={() => setShowDeleteModal(true)}
                  className="btn-danger flex items-center space-x-2"
                >
                  <TrashIcon className="h-4 w-4" />
                  <span>Supprimer</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-6">
              {/* Basic Information */}
              <Card>
                <CardHeader>
                  <CardTitle>Informations générales</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <label className="text-sm font-medium text-gray-500 dark:text-gray-400">Nom</label>
                    <p className="text-lg font-semibold text-gray-900 dark:text-gray-100">{menuItem.name}</p>
                  </div>
                  {menuItem.description && (
                    <div>
                      <label className="text-sm font-medium text-gray-500 dark:text-gray-400">Description</label>
                      <p className="text-gray-700 dark:text-gray-300">{menuItem.description}</p>
                    </div>
                  )}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-medium text-gray-500 dark:text-gray-400">Catégorie</label>
                      <div className="flex items-center mt-1">
                        <TagIcon className="h-4 w-4 text-gray-400 mr-2" />
                        <span className="text-gray-900 dark:text-gray-100">{menuItem.category.name}</span>
                      </div>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-500 dark:text-gray-400">Prix</label>
                      <div className="flex items-center mt-1">
                        <CurrencyDollarIcon className="h-4 w-4 text-gray-400 mr-2" />
                        <span className="text-lg font-semibold text-green-600 dark:text-green-400">
                          {formatCurrency(menuItem.price)}
                        </span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Stock Information */}
              <Card>
                <CardHeader>
                  <CardTitle>Gestion du stock</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div>
                      <label className="text-sm font-medium text-gray-500 dark:text-gray-400">Stock actuel</label>
                      <div className="flex items-center mt-1">
                        <CubeIcon className="h-4 w-4 text-gray-400 mr-2" />
                        <span className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                          {menuItem.stockLevel} {menuItem.unit}
                        </span>
                      </div>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-500 dark:text-gray-400">Stock minimum</label>
                      <p className="text-gray-900 dark:text-gray-100 mt-1">
                        {menuItem.minStockLevel} {menuItem.unit}
                      </p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-500 dark:text-gray-400">Stock maximum</label>
                      <p className="text-gray-900 dark:text-gray-100 mt-1">
                        {menuItem.maxStockLevel} {menuItem.unit}
                      </p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-500 dark:text-gray-400">Statut</label>
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium mt-1 ${
                        stockStatus.color === 'green' 
                          ? 'bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200'
                          : stockStatus.color === 'yellow'
                          ? 'bg-yellow-100 dark:bg-yellow-900 text-yellow-800 dark:text-yellow-200'
                          : 'bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200'
                      }`}>
                        {stockStatus.text}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Status */}
              <Card>
                <CardHeader>
                  <CardTitle>Statut</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <label className="text-sm font-medium text-gray-500 dark:text-gray-400">Disponibilité</label>
                      <div className="mt-1">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          menuItem.isAvailable
                            ? 'bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200'
                            : 'bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200'
                        }`}>
                          {menuItem.isAvailable ? 'Disponible' : 'Indisponible'}
                        </span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Metadata */}
              <Card>
                <CardHeader>
                  <CardTitle>Informations système</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <label className="text-sm font-medium text-gray-500 dark:text-gray-400">Créé le</label>
                    <p className="text-sm text-gray-700 dark:text-gray-300">
                      {formatDate(menuItem.createdAt)}
                    </p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500 dark:text-gray-400">Modifié le</label>
                    <p className="text-sm text-gray-700 dark:text-gray-300">
                      {formatDate(menuItem.updatedAt)}
                    </p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500 dark:text-gray-400">ID</label>
                    <p className="text-xs text-gray-500 dark:text-gray-400 font-mono">
                      {menuItem.id}
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      <Transition appear show={showDeleteModal} as={Fragment}>
        <Dialog as="div" className="relative z-50" onClose={() => setShowDeleteModal(false)}>
          <Transition.Child
            as={Fragment}
            enter="ease-out duration-300"
            enterFrom="opacity-0"
            enterTo="opacity-100"
            leave="ease-in duration-200"
            leaveFrom="opacity-100"
            leaveTo="opacity-0"
          >
            <div className="fixed inset-0 bg-black bg-opacity-25" />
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
                <Dialog.Panel className="w-full max-w-md transform overflow-hidden rounded-2xl bg-white dark:bg-gray-900 p-6 text-left align-middle shadow-xl transition-all">
                  <Dialog.Title
                    as="h3"
                    className="text-lg font-medium leading-6 text-gray-900 dark:text-gray-100"
                  >
                    Confirmer la suppression
                  </Dialog.Title>
                  <div className="mt-2">
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      Êtes-vous sûr de vouloir supprimer "{menuItem.name}" ? Cette action est irréversible.
                    </p>
                  </div>

                  <div className="mt-4 flex space-x-2">
                    <button
                      type="button"
                      className="btn-secondary"
                      onClick={() => setShowDeleteModal(false)}
                      disabled={deleteLoading}
                    >
                      Annuler
                    </button>
                    <button
                      type="button"
                      className="btn-danger"
                      onClick={handleDelete}
                      disabled={deleteLoading}
                    >
                      {deleteLoading ? 'Suppression...' : 'Supprimer'}
                    </button>
                  </div>
                </Dialog.Panel>
              </Transition.Child>
            </div>
          </div>
        </Dialog>
      </Transition>
    </>
  )
}