'use client'
export const dynamic = "force-dynamic";

import { Suspense } from 'react'
import OrdersContent from './OrdersContent'
import LoadingSpinner from '../components/LoadingSpinner'

export default function OrdersPage() {
  return (
    <Suspense fallback={<LoadingSpinner />}>
      <OrdersContent />
    </Suspense>
  )
} 