'use client'

import React, { useState } from 'react'
import { signIn, signOut, useSession } from 'next-auth/react'

export default function DebugAuthPage() {
  const { data: session, status } = useSession()
  const [testResult, setTestResult] = useState('')
  const [loading, setLoading] = useState(false)

  const testLogin = async () => {
    setLoading(true)
    setTestResult('')
    
    try {
      const result = await signIn('credentials', {
        email: 'admin@restaurant.com',
        password: 'password123',
        redirect: false,
      })
      
      setTestResult(`Login result: ${JSON.stringify(result, null, 2)}`)
    } catch (error) {
      setTestResult(`Error: ${error}`)
    } finally {
      setLoading(false)
    }
  }

  const testAPIConnection = async () => {
    setLoading(true)
    setTestResult('')
    
    try {
      const response = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          restaurantName: 'Test Restaurant',
          restaurantSlug: 'test-restaurant-' + Date.now(),
          adminName: 'Test Admin',
          adminEmail: 'test@test.com',
          adminPassword: 'password123'
        }),
      })
      
      const data = await response.json()
      setTestResult(`API test result: ${JSON.stringify(data, null, 2)}`)
    } catch (error) {
      setTestResult(`API Error: ${error}`)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-8">Authentication Debug</h1>
        
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">Session Status</h2>
          <div className="space-y-2">
            <p><strong>Status:</strong> {status}</p>
            <p><strong>Session:</strong> {session ? 'Authenticated' : 'Not authenticated'}</p>
            {session && (
              <div>
                <p><strong>User:</strong> {JSON.stringify(session.user, null, 2)}</p>
              </div>
            )}
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">Actions</h2>
          <div className="space-x-4">
            <button
              onClick={testLogin}
              disabled={loading}
              className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded disabled:opacity-50"
            >
              {loading ? 'Testing...' : 'Test Login'}
            </button>
            
            <button
              onClick={testAPIConnection}
              disabled={loading}
              className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded disabled:opacity-50"
            >
              {loading ? 'Testing...' : 'Test API'}
            </button>

            {session && (
              <button
                onClick={() => signOut()}
                className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded"
              >
                Sign Out
              </button>
            )}
          </div>
        </div>

        {testResult && (
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-semibold mb-4">Test Result</h2>
            <pre className="bg-gray-100 p-4 rounded text-sm overflow-auto">
              {testResult}
            </pre>
          </div>
        )}
      </div>
    </div>
  )
}