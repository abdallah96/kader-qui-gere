'use client'

import { SessionProvider } from 'next-auth/react'
import { MenuProvider } from './MenuContext'
import { Suspense } from 'react'

function LoadingSpinner() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex items-center justify-center">
      <div className="text-center">
        <div className="spinner h-12 w-12 mx-auto"></div>
        <p className="mt-4 text-gray-600 dark:text-gray-400">Chargement...</p>
      </div>
    </div>
  )
}

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <Suspense fallback={<LoadingSpinner />}>
        <MenuProvider>
          {children}
        </MenuProvider>
      </Suspense>
    </SessionProvider>
  )
} 