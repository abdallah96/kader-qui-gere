'use client'

import { useSession } from 'next-auth/react'
import Link from 'next/link'

export default function NavBar() {
  const { status } = useSession()
  return (
    <nav className="w-full bg-white border-b shadow-sm py-2 px-4 flex justify-end space-x-4">
      {status === "unauthenticated" && (
        <>
          <Link href="/auth/signin" className="text-primary-600 hover:underline">Se connecter</Link>
          <Link href="/auth/signup" className="text-primary-600 hover:underline">Créer un compte</Link>
        </>
      )}
    </nav>
  )
} 