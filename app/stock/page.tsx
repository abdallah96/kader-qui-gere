'use client'
export const dynamic = "force-dynamic";

import { Suspense } from 'react'
import StockContent from './StockContent'
import LoadingSpinner from '../components/LoadingSpinner'

export default function StockPage() {
  return (
    <Suspense fallback={<LoadingSpinner />}>
      <StockContent />
    </Suspense>
  )
}