'use client'

import { Suspense, ReactNode } from 'react'

interface SuspenseBoundaryProps {
  children: ReactNode
  fallback?: ReactNode
}

function DefaultFallback() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex items-center justify-center">
      <div className="text-center">
        <div className="spinner h-12 w-12 mx-auto"></div>
        <p className="mt-4 text-gray-600 dark:text-gray-400">Chargement...</p>
      </div>
    </div>
  )
}

export default function SuspenseBoundary({ 
  children, 
  fallback = <DefaultFallback /> 
}: SuspenseBoundaryProps) {
  return (
    <Suspense fallback={fallback}>
      {children}
    </Suspense>
  )
} 