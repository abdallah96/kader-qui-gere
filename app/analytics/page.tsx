'use client'
export const dynamic = "force-dynamic";

import { Suspense } from 'react'
import AnalyticsContent from './AnalyticsContent'
import LoadingSpinner from '../components/LoadingSpinner'

export default function AnalyticsPage() {
  return (
    <Suspense fallback={<LoadingSpinner />}>
      <AnalyticsContent />
    </Suspense>
  )
} 