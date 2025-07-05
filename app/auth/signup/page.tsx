'use client'

import React, { useState, useEffect } from 'react'
import { signIn, useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { UserIcon, LockClosedIcon, EnvelopeIcon, BuildingOfficeIcon } from '@heroicons/react/24/outline'

export default function SignUpPage() {
  const [formData, setFormData] = useState({
    restaurantName: '',
    restaurantSlug: '',
    adminName: '',
    adminEmail: '',
    adminPassword: '',
    confirmPassword: ''
  })
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const { data: session, status } = useSession()
  const router = useRouter()

  useEffect(() => {
    if (status === 'authenticated' && session) {
      router.push('/')
    }
  }, [status, session, router])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError('')

    if (formData.adminPassword !== formData.confirmPassword) {
      setError('Les mots de passe ne correspondent pas')
      setIsLoading(false)
      return
    }

    try {
      const response = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          restaurantName: formData.restaurantName,
          restaurantSlug: formData.restaurantSlug,
          adminName: formData.adminName,
          adminEmail: formData.adminEmail,
          adminPassword: formData.adminPassword,
        }),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Erreur lors de la création du compte')
      }

      // Auto sign in after successful signup
      const result = await signIn('credentials', {
        email: formData.adminEmail,
        password: formData.adminPassword,
        redirect: false,
      })

      if (result?.error) {
        setError('Restaurant créé mais erreur de connexion')
      } else {
        router.push('/')
      }
    } catch (error: any) {
      setError(error.message || 'Une erreur est survenue')
    } finally {
      setIsLoading(false)
    }
  }

  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-amber-50 to-orange-100">
        <div className="text-center">
          <div className="animate-spin rounded-full border-4 border-amber-200 border-t-orange-500 h-12 w-12 mx-auto"></div>
          <p className="mt-4 text-amber-700">Chargement...</p>
        </div>
      </div>
    )
  }

  if (status === 'authenticated') {
    return null
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-amber-50 via-orange-50 to-amber-100">
      <div className="max-w-md w-full space-y-8 p-8">
        <div className="text-center">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-orange-600 via-amber-600 to-orange-700 bg-clip-text text-transparent mb-2">
            Kader Qui Gère
          </h1>
          <p className="text-amber-700 font-medium">Créer votre restaurant</p>
        </div>
        
        <div className="bg-white rounded-xl shadow-2xl p-8 border-2 border-amber-100">
          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <div className="bg-red-50 border-2 border-red-200 text-red-700 px-4 py-3 rounded-lg">
                {error}
              </div>
            )}
            
            <div>
              <label htmlFor="restaurantName" className="block text-sm font-medium text-amber-800 mb-2">
                Nom du restaurant
              </label>
              <div className="relative">
                <BuildingOfficeIcon className="h-5 w-5 text-amber-400 absolute left-3 top-3" />
                <input
                  id="restaurantName"
                  type="text"
                  value={formData.restaurantName}
                  onChange={(e) => setFormData({...formData, restaurantName: e.target.value})}
                  required
                  className="pl-10 w-full px-4 py-3 border-2 border-amber-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 text-gray-900 bg-white transition-all duration-200"
                  placeholder="Nom de votre restaurant"
                />
              </div>
            </div>

            <div>
              <label htmlFor="restaurantSlug" className="block text-sm font-medium text-amber-800 mb-2">
                Identifiant unique
              </label>
              <div className="relative">
                <BuildingOfficeIcon className="h-5 w-5 text-amber-400 absolute left-3 top-3" />
                <input
                  id="restaurantSlug"
                  type="text"
                  value={formData.restaurantSlug}
                  onChange={(e) => setFormData({...formData, restaurantSlug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '')})}
                  required
                  className="pl-10 w-full px-4 py-3 border-2 border-amber-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 text-gray-900 bg-white transition-all duration-200"
                  placeholder="mon-restaurant"
                />
              </div>
              <p className="text-xs text-amber-600 mt-1">Lettres, chiffres et tirets uniquement</p>
            </div>
            
            <div>
              <label htmlFor="adminName" className="block text-sm font-medium text-amber-800 mb-2">
                Nom de l'administrateur
              </label>
              <div className="relative">
                <UserIcon className="h-5 w-5 text-amber-400 absolute left-3 top-3" />
                <input
                  id="adminName"
                  type="text"
                  value={formData.adminName}
                  onChange={(e) => setFormData({...formData, adminName: e.target.value})}
                  required
                  className="pl-10 w-full px-4 py-3 border-2 border-amber-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 text-gray-900 bg-white transition-all duration-200"
                  placeholder="Votre nom complet"
                />
              </div>
            </div>
            
            <div>
              <label htmlFor="adminEmail" className="block text-sm font-medium text-amber-800 mb-2">
                Email de l'administrateur
              </label>
              <div className="relative">
                <EnvelopeIcon className="h-5 w-5 text-amber-400 absolute left-3 top-3" />
                <input
                  id="adminEmail"
                  type="email"
                  value={formData.adminEmail}
                  onChange={(e) => setFormData({...formData, adminEmail: e.target.value})}
                  required
                  className="pl-10 w-full px-4 py-3 border-2 border-amber-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 text-gray-900 bg-white transition-all duration-200"
                  placeholder="admin@restaurant.com"
                />
              </div>
            </div>
            
            <div>
              <label htmlFor="adminPassword" className="block text-sm font-medium text-amber-800 mb-2">
                Mot de passe
              </label>
              <div className="relative">
                <LockClosedIcon className="h-5 w-5 text-amber-400 absolute left-3 top-3" />
                <input
                  id="adminPassword"
                  type="password"
                  value={formData.adminPassword}
                  onChange={(e) => setFormData({...formData, adminPassword: e.target.value})}
                  required
                  minLength={6}
                  className="pl-10 w-full px-4 py-3 border-2 border-amber-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 text-gray-900 bg-white transition-all duration-200"
                  placeholder="••••••••"
                />
              </div>
            </div>
            
            <div>
              <label htmlFor="confirmPassword" className="block text-sm font-medium text-amber-800 mb-2">
                Confirmer le mot de passe
              </label>
              <div className="relative">
                <LockClosedIcon className="h-5 w-5 text-amber-400 absolute left-3 top-3" />
                <input
                  id="confirmPassword"
                  type="password"
                  value={formData.confirmPassword}
                  onChange={(e) => setFormData({...formData, confirmPassword: e.target.value})}
                  required
                  minLength={6}
                  className="pl-10 w-full px-4 py-3 border-2 border-amber-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 text-gray-900 bg-white transition-all duration-200"
                  placeholder="••••••••"
                />
              </div>
            </div>
            
            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-orange-500 hover:bg-orange-600 disabled:opacity-50 disabled:cursor-not-allowed text-white font-medium py-3 px-6 rounded-lg transition-all duration-200 shadow-md hover:shadow-lg transform hover:-translate-y-0.5"
            >
              {isLoading ? 'Création...' : 'Créer mon restaurant'}
            </button>
          </form>
          
          <div className="mt-6 text-center">
            <p className="text-sm text-amber-600">
              Déjà un compte ?{' '}
              <button
                onClick={() => router.push('/auth/signin')}
                className="text-orange-600 hover:text-orange-700 font-medium transition-colors duration-200"
              >
                Se connecter
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
} 