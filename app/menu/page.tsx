'use client'
export const dynamic = "force-dynamic";

import { Suspense } from 'react'
import MenuContent from './MenuContent'
import LoadingSpinner from '../components/LoadingSpinner'

export default function MenuPage() {
  return (
    <Suspense fallback={<LoadingSpinner />}>
      <MenuContent />
    </Suspense>
  )
} 