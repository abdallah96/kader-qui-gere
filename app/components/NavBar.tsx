'use client'

import React, { useState } from 'react'
import { useSession, signOut } from 'next-auth/react'
import { useRouter, usePathname } from 'next/navigation'
import { 
  Bars3Icon, 
  XMarkIcon,
  HomeIcon,
  ClipboardDocumentListIcon,
  ChartBarIcon,
  CubeIcon,
  UserIcon,
  ArrowRightOnRectangleIcon,
  UserGroupIcon,
  Cog6ToothIcon,
  BuildingOfficeIcon
} from '@heroicons/react/24/outline'
import { Menu, Transition } from '@headlessui/react'
import { Fragment } from 'react'

const navigation = [
  { name: 'Tableau de bord', href: '/', icon: HomeIcon },
  { name: 'Menu', href: '/menu', icon: ClipboardDocumentListIcon },
  { name: 'Commandes', href: '/orders', icon: ClipboardDocumentListIcon },
  { name: 'Analytics', href: '/analytics', icon: ChartBarIcon },
  { name: 'Stock', href: '/stock', icon: CubeIcon },
]

const adminNavigation = [
  { name: 'Paramètres', href: '/settings', icon: Cog6ToothIcon },
]

const superAdminNavigation = [
  { name: 'Administration', href: '/settings', icon: Cog6ToothIcon },
]

const profileNavigation = [
  { name: 'Mon profil', href: '/profile', icon: UserIcon },
]

export default function NavBar() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const pathname = usePathname()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  if (status === 'loading') {
    return (
      <nav className="bg-white border-b border-gray-200 dark:bg-gray-950 dark:border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <div className="h-8 w-32 bg-gray-200 dark:bg-gray-800 rounded animate-pulse"></div>
            </div>
            <div className="flex items-center">
              <div className="h-8 w-24 bg-gray-200 dark:bg-gray-800 rounded animate-pulse"></div>
            </div>
          </div>
        </div>
      </nav>
    )
  }

  if (!session) {
    return null
  }

  // Determine role
  const role = session.user?.role

  // Build navigation based on role
  let navLinks: any[] = []
  let adminLinks: any[] = []
  
  // Always show dashboard link
  const dashboardLink = [{ name: 'Tableau de bord', href: '/', icon: HomeIcon }]

  if (role === 'SUPER_ADMIN') {
    navLinks = dashboardLink
    adminLinks = [
      ...superAdminNavigation,
      { name: 'Utilisateurs', href: '/users', icon: UserGroupIcon },
    ]
  } else if (role === 'ADMIN') {
    navLinks = [...dashboardLink, ...navigation.slice(1)]
    adminLinks = adminNavigation
  } else if (role === 'WAITER' || role === 'KITCHEN') {
    navLinks = [...dashboardLink, ...navigation.slice(1)]
  }

  return (
    <>
      {/* Desktop Navigation */}
      <nav className="bg-white/80 backdrop-blur-sm border-b border-gray-200 dark:bg-gray-950/80 dark:border-gray-800 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            {/* Logo and Navigation */}
            <div className="flex items-center">
              <div className="flex-shrink-0 flex items-center">
                <h1 className="text-xl font-bold gradient-text">K-Gère</h1>
              </div>
              
              {/* Desktop Navigation Links */}
              <div className="hidden md:ml-8 md:flex md:space-x-1">
                {/* Operational Links */}
                {navLinks.length > 0 && (
                  <>
                    <span className="text-xs text-gray-400 dark:text-gray-500 px-2 self-center">Opérations</span>
                    {navLinks.map((item) => {
                      const isActive = pathname === item.href
                      return (
                        <button
                          key={item.name}
                          onClick={() => router.push(item.href)}
                          className={`nav-link ${isActive ? 'active' : ''}`}
                        >
                          <item.icon className="h-5 w-5" />
                          {item.name}
                        </button>
                      )
                    })}
                  </>
                )}
                
                {/* Admin Section */}
                {adminLinks.length > 0 && (
                  <>
                    <div className="w-px h-6 bg-gray-300 dark:bg-gray-600 mx-2"></div>
                    <span className="text-xs text-gray-400 dark:text-gray-500 px-2 self-center">Administration</span>
                    {adminLinks.map((item) => {
                      const isActive = pathname === item.href
                      return (
                        <button
                          key={item.name}
                          onClick={() => router.push(item.href)}
                          className={`nav-link ${isActive ? 'active' : ''}`}
                        >
                          <item.icon className="h-5 w-5" />
                          {item.name}
                        </button>
                      )
                    })}
                  </>
                )}
              </div>
            </div>

            {/* User Menu */}
            <div className="flex items-center space-x-4">
              {/* User Profile Menu */}
              <Menu as="div" className="relative">
                <Menu.Button className="flex items-center space-x-2 rounded-lg px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 hover:text-gray-900 dark:text-gray-300 dark:hover:bg-gray-800 dark:hover:text-gray-100 transition-colors">
                  <div className="h-8 w-8 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center">
                    <UserIcon className="h-4 w-4" />
                  </div>
                  <span>{session.user?.name}</span>
                  <span className="text-xs text-gray-500 dark:text-gray-400">
                    {role === 'SUPER_ADMIN' ? 'Super Admin' : 
                     role === 'ADMIN' ? 'Admin' : 
                     role === 'WAITER' ? 'Serveur' : 
                     role === 'KITCHEN' ? 'Cuisine' : role}
                  </span>
                </Menu.Button>
                
                <Transition
                  as={Fragment}
                  enter="transition ease-out duration-100"
                  enterFrom="transform opacity-0 scale-95"
                  enterTo="transform opacity-100 scale-100"
                  leave="transition ease-in duration-75"
                  leaveFrom="transform opacity-100 scale-100"
                  leaveTo="transform opacity-0 scale-95"
                >
                  <Menu.Items className="absolute right-0 mt-2 w-56 origin-top-right rounded-md bg-white dark:bg-gray-900 shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none border border-gray-200 dark:border-gray-800">
                    <div className="py-1">
                      <Menu.Item>
                        {({ active }) => (
                          <div className="px-4 py-2 text-sm text-gray-700 dark:text-gray-300 border-b border-gray-100 dark:border-gray-800">
                            <p className="font-medium">{session.user?.name}</p>
                            <p className="text-gray-500 dark:text-gray-400">{session.user?.email}</p>
                            <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                              {role === 'SUPER_ADMIN' ? 'Super Administrateur' : 
                               role === 'ADMIN' ? 'Administrateur' : 
                               role === 'WAITER' ? 'Serveur' : 
                               role === 'KITCHEN' ? 'Cuisine' : role}
                            </p>
                          </div>
                        )}
                      </Menu.Item>
                      <Menu.Item>
                        {({ active }) => (
                          <button
                            onClick={() => router.push('/profile')}
                            className={`${
                              active ? 'bg-gray-100 dark:bg-gray-800' : ''
                            } flex w-full items-center px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors`}
                          >
                            <UserIcon className="mr-3 h-4 w-4" />
                            Mon profil
                          </button>
                        )}
                      </Menu.Item>
                      <Menu.Item>
                        {({ active }) => (
                          <button
                            onClick={() => signOut({ callbackUrl: '/auth/signin' })}
                            className={`${
                              active ? 'bg-gray-100 dark:bg-gray-800' : ''
                            } flex w-full items-center px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors`}
                          >
                            <ArrowRightOnRectangleIcon className="mr-3 h-4 w-4" />
                            Se déconnecter
                          </button>
                        )}
                      </Menu.Item>
                    </div>
                  </Menu.Items>
                </Transition>
              </Menu>

              {/* Mobile menu button */}
              <button
                type="button"
                className="md:hidden inline-flex items-center justify-center p-2 rounded-md text-gray-400 hover:text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-gray-500"
                onClick={() => setMobileMenuOpen(true)}
              >
                <span className="sr-only">Ouvrir le menu principal</span>
                <Bars3Icon className="block h-6 w-6" />
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Mobile Navigation */}
      <Transition
        show={mobileMenuOpen}
        as={Fragment}
        enter="transition ease-in-out duration-300 transform"
        enterFrom="-translate-x-full"
        enterTo="translate-x-0"
        leave="transition ease-in-out duration-300 transform"
        leaveFrom="translate-x-0"
        leaveTo="-translate-x-full"
      >
        <div className="fixed inset-0 z-50 md:hidden">
          <div className="fixed inset-0 bg-black/20 backdrop-blur-sm" onClick={() => setMobileMenuOpen(false)} />
          
          <div className="fixed inset-y-0 left-0 w-full max-w-xs bg-white dark:bg-gray-900 shadow-xl">
            <div className="flex items-center justify-between h-16 px-4 border-b border-gray-200 dark:border-gray-800">
              <h1 className="text-xl font-bold gradient-text">K-Gère</h1>
              <button
                type="button"
                className="p-2 rounded-md text-gray-400 hover:text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800"
                onClick={() => setMobileMenuOpen(false)}
              >
                <span className="sr-only">Fermer le menu</span>
                <XMarkIcon className="h-6 w-6" />
              </button>
            </div>
            
            <div className="px-2 pt-2 pb-3 space-y-1">
              {/* Operational Links */}
              {navLinks.length > 0 && (
                <>
                  <div className="px-3 py-2 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Opérations
                  </div>
                  {navLinks.map((item) => {
                    const isActive = pathname === item.href
                    return (
                      <button
                        key={item.name}
                        onClick={() => {
                          router.push(item.href)
                          setMobileMenuOpen(false)
                        }}
                        className={`${
                          isActive
                            ? 'bg-gray-100 text-gray-900 dark:bg-gray-800 dark:text-gray-100'
                            : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-gray-100'
                        } group flex items-center px-3 py-2 text-base font-medium rounded-md w-full transition-colors`}
                      >
                        <item.icon className="mr-4 h-6 w-6" />
                        {item.name}
                      </button>
                    )
                  })}
                </>
              )}
              
              {/* Admin-only navigation in mobile */}
              {adminLinks.length > 0 && (
                <>
                  <div className="border-t border-gray-200 dark:border-gray-700 my-2"></div>
                  <div className="px-3 py-2 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Administration
                  </div>
                  {adminLinks.map((item) => {
                    const isActive = pathname === item.href
                    return (
                      <button
                        key={item.name}
                        onClick={() => {
                          router.push(item.href)
                          setMobileMenuOpen(false)
                        }}
                        className={`${
                          isActive
                            ? 'bg-gray-100 text-gray-900 dark:bg-gray-800 dark:text-gray-100'
                            : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-gray-100'
                        } group flex items-center px-3 py-2 text-base font-medium rounded-md w-full transition-colors`}
                      >
                        <item.icon className="mr-4 h-6 w-6" />
                        {item.name}
                      </button>
                    )
                  })}
                </>
              )}
            </div>
          </div>
        </div>
      </Transition>
    </>
  )
} 