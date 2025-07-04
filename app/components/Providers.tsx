'use client'

import { SessionProvider } from 'next-auth/react'
import { MenuProvider } from './MenuContext'

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <MenuProvider>
        {children}
      </MenuProvider>
    </SessionProvider>
  )
} 