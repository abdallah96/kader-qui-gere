'use client'
export const dynamic = "force-dynamic";

import React, { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { ArrowLeftIcon, PencilIcon } from '@heroicons/react/24/outline'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../../components/ui/card'
import { useCategories } from '@/lib/api'

export default function EditStockItemPage() {
  const router = useRouter()
  const params = useParams()
  const itemId = params.id as string
  
  const { data: categories = [], loading: categoriesLoading } = useCategories()
  
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    categoryId: '',
    stockLevel: '',
    minStockLevel: '',
    maxStockLevel: '',
    unit: 'pièces',
    isAvailable: true
  })
  
  const [loading, setLoading] = useState(false)
  const [fetching, setFetching] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Fetch item data on component mount
  useEffect(() => {
    const fetchItem = async () => {
      try {
        const response = await fetch(`/api/menu-items/${itemId}`)
        if (!response.ok) {
          throw new Error('Produit non trouvé')
        }
        
        const item = await response.json()
        setFormData({
          name: item.name || '',
          description: item.description || '',
          price: item.price?.toString() || '',
          categoryId: item.categoryId || '',
          stockLevel: item.stockLevel?.toString() || '',
          minStockLevel: item.minStockLevel?.toString() || '',
          maxStockLevel: item.maxStockLevel?.toString() || '',
          unit: item.unit || 'pièces',
          isAvailable: item.isAvailable ?? true
        })
      } catch (error) {
        console.error('Erreur:', error)
        setError(error instanceof Error ? error.message : 'Erreur lors du chargement du produit')
      } finally {
        setFetching(false)
      }
    }

    if (itemId) {
      fetchItem()
    }
  }, [itemId])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    try {
      const response = await fetch(`/api/menu-items/${itemId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: formData.name,
          description: formData.description,
          price: parseFloat(formData.price),
          categoryId: formData.categoryId,
          stockLevel: parseInt(formData.stockLevel),
          minStockLevel: parseInt(formData.minStockLevel),
          maxStockLevel: parseInt(formData.maxStockLevel),
          unit: formData.unit,
          isAvailable: formData.isAvailable
        }),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Erreur lors de la mise à jour du produit')
      }

      router.push('/stock')
    } catch (error) {
      console.error('Erreur:', error)
      setError(error instanceof Error ? error.message : 'Erreur lors de la mise à jour du produit')
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value
    }))
  }

  if (fetching) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-600 mx-auto"></div>
          <p className="mt-2 text-gray-600 dark:text-gray-400">Chargement du produit...</p>
        </div>
      </div>
    )
  }

  if (error && !fetching) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-center space-x-4 mb-8">
            <button
              onClick={() => router.back()}
              className="btn-secondary flex items-center space-x-2"
            >
              <ArrowLeftIcon className="h-4 w-4" />
              <span>Retour</span>
            </button>
          </div>
          
          <Card>
            <CardContent className="p-8">
              <div className="text-center">
                <div className="text-red-400 mb-4">
                  <PencilIcon className="h-12 w-12 mx-auto" />
                </div>
                <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">
                  Erreur
                </h3>
                <p className="text-gray-600 dark:text-gray-400">{error}</p>
                <button
                  onClick={() => router.push('/stock')}
                  className="mt-4 btn-primary"
                >
                  Retour à la liste
                </button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      {/* Header */}
      <div className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => router.back()}
                className="btn-secondary flex items-center space-x-2"
              >
                <ArrowLeftIcon className="h-4 w-4" />
                <span>Retour</span>
              </button>
              <div>
                <h1 className="text-3xl font-bold gradient-text">
                  Modifier le produit
                </h1>
                <p className="mt-2 text-gray-600 dark:text-gray-400">
                  Modifiez les informations du produit
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Card>
          <CardHeader>
            <CardTitle>Informations du produit</CardTitle>
            <CardDescription>
              Modifiez les informations du produit selon vos besoins
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Error Message */}
              {error && (
                <div className="alert alert-error">
                  <div className="flex">
                    <div className="ml-3">
                      <p className="text-sm">{error}</p>
                    </div>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Name */}
                <div>
                  <label htmlFor="name" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Nom du produit *
                  </label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                    className="input-field"
                    placeholder="Ex: Poulet Yassa"
                  />
                </div>

                {/* Category */}
                <div>
                  <label htmlFor="categoryId" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Catégorie *
                  </label>
                  <select
                    id="categoryId"
                    name="categoryId"
                    value={formData.categoryId}
                    onChange={handleChange}
                    required
                    className="input-field"
                    disabled={categoriesLoading}
                  >
                    <option value="">Sélectionner une catégorie</option>
                    {categories.map((category: any) => (
                      <option key={category.id} value={category.id}>
                        {category.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Price */}
                <div>
                  <label htmlFor="price" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Prix (CFA) *
                  </label>
                  <input
                    type="number"
                    id="price"
                    name="price"
                    value={formData.price}
                    onChange={handleChange}
                    required
                    min="0"
                    step="100"
                    className="input-field"
                    placeholder="2500"
                  />
                </div>

                {/* Unit */}
                <div>
                  <label htmlFor="unit" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Unité *
                  </label>
                  <select
                    id="unit"
                    name="unit"
                    value={formData.unit}
                    onChange={handleChange}
                    required
                    className="input-field"
                  >
                    <option value="pièces">Pièces</option>
                    <option value="portions">Portions</option>
                    <option value="kg">Kilogrammes</option>
                    <option value="litres">Litres</option>
                    <option value="boites">Boîtes</option>
                  </select>
                </div>

                {/* Stock Level */}
                <div>
                  <label htmlFor="stockLevel" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Stock actuel *
                  </label>
                  <input
                    type="number"
                    id="stockLevel"
                    name="stockLevel"
                    value={formData.stockLevel}
                    onChange={handleChange}
                    required
                    min="0"
                    className="input-field"
                    placeholder="15"
                  />
                </div>

                {/* Min Stock Level */}
                <div>
                  <label htmlFor="minStockLevel" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Stock minimum *
                  </label>
                  <input
                    type="number"
                    id="minStockLevel"
                    name="minStockLevel"
                    value={formData.minStockLevel}
                    onChange={handleChange}
                    required
                    min="0"
                    className="input-field"
                    placeholder="10"
                  />
                </div>

                {/* Max Stock Level */}
                <div>
                  <label htmlFor="maxStockLevel" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Stock maximum
                  </label>
                  <input
                    type="number"
                    id="maxStockLevel"
                    name="maxStockLevel"
                    value={formData.maxStockLevel}
                    onChange={handleChange}
                    min="0"
                    className="input-field"
                    placeholder="100"
                  />
                </div>
              </div>

              {/* Description */}
              <div>
                <label htmlFor="description" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Description
                </label>
                <textarea
                  id="description"
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  rows={3}
                  className="input-field"
                  placeholder="Description détaillée du produit..."
                />
              </div>

              {/* Available */}
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="isAvailable"
                  name="isAvailable"
                  checked={formData.isAvailable}
                  onChange={handleChange}
                  className="rounded border-gray-300 text-orange-600 focus:ring-orange-500"
                />
                <label htmlFor="isAvailable" className="ml-2 text-sm text-gray-700 dark:text-gray-300">
                  Produit disponible à la vente
                </label>
              </div>

              {/* Submit Button */}
              <div className="flex justify-end space-x-4">
                <button
                  type="button"
                  onClick={() => router.back()}
                  className="btn-secondary"
                  disabled={loading}
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="btn-primary flex items-center space-x-2"
                >
                  {loading ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      <span>Mise à jour...</span>
                    </>
                  ) : (
                    <>
                      <PencilIcon className="h-4 w-4" />
                      <span>Mettre à jour</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
} 