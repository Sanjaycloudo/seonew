import React, { useState, useEffect } from 'react'
import { onAuthStateChange, getCurrentUser } from '../lib/auth'
import { getUserProfile, createUserProfile } from '../lib/supabase'
import LoginForm from './components/auth/LoginForm'
import Header from './components/layout/Header'
import Sidebar from './components/layout/Sidebar'
import Dashboard from './components/dashboard/Dashboard'
import ClientList from './components/clients/ClientList'
import ClientForm from './components/clients/ClientForm'
import ApiKeySettings from './components/settings/ApiKeySettings'

function App() {
  const [user, setUser] = useState(null)
  const [userProfile, setUserProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [activeView, setActiveView] = useState('dashboard')
  const [showClientForm, setShowClientForm] = useState(false)
  const [selectedClient, setSelectedClient] = useState(null)

  useEffect(() => {
    // Check initial auth state
    getCurrentUser().then(user => {
      setUser(user)
      if (user) {
        loadUserProfile(user)
      }
      setLoading(false)
    })

    // Listen for auth changes
    const { data: { subscription } } = onAuthStateChange(async (event, session) => {
      setUser(session?.user ?? null)
      if (session?.user) {
        await loadUserProfile(session.user)
      } else {
        setUserProfile(null)
      }
      setLoading(false)
    })

    return () => subscription.unsubscribe()
  }, [])

  const loadUserProfile = async (user) => {
    try {
      let profile = await getUserProfile()
      
      // Create profile if it doesn't exist
      if (!profile) {
        profile = await createUserProfile({
          full_name: user.user_metadata?.full_name || '',
          role: 'user' // Default role, admin can be set manually in database
        })
      }
      
      setUserProfile(profile)
    } catch (error) {
      console.error('Error loading user profile:', error)
    }
  }

  const handleAuthSuccess = () => {
    // Auth state change will be handled by the listener
  }

  const handleViewChange = (view) => {
    setActiveView(view)
    setShowClientForm(false)
    setSelectedClient(null)
  }

  const handleAddClient = () => {
    setShowClientForm(true)
  }

  const handleClientFormSuccess = () => {
    setShowClientForm(false)
    setActiveView('clients')
  }

  const handleClientFormCancel = () => {
    setShowClientForm(false)
  }

  const handleSelectClient = (client) => {
    setSelectedClient(client)
    // Could navigate to client detail view here
    console.log('Selected client:', client)
  }

  const handleSettingsClick = () => {
    setActiveView('settings')
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
      </div>
    )
  }

  if (!user) {
    return <LoginForm onSuccess={handleAuthSuccess} />
  }

  const renderMainContent = () => {
    if (showClientForm) {
      return (
        <ClientForm
          onSuccess={handleClientFormSuccess}
          onCancel={handleClientFormCancel}
        />
      )
    }

    switch (activeView) {
      case 'dashboard':
        return <Dashboard onNavigate={handleViewChange} />
      case 'clients':
        return (
          <ClientList
            onAddClient={handleAddClient}
            onSelectClient={handleSelectClient}
          />
        )
      case 'settings':
        return <ApiKeySettings />
      case 'audits':
        return (
          <div className="p-6">
            <div className="text-center py-12">
              <h2 className="text-xl font-semibold text-gray-900 mb-2">Site Audits</h2>
              <p className="text-gray-600 mb-4">Site audit functionality coming soon</p>
              <p className="text-sm text-gray-500">
                This feature will use Semrush API to analyze website performance, SEO issues, and provide detailed reports.
              </p>
            </div>
          </div>
        )
      case 'keywords':
        return (
          <div className="p-6">
            <div className="text-center py-12">
              <h2 className="text-xl font-semibold text-gray-900 mb-2">Keyword Research</h2>
              <p className="text-gray-600 mb-4">Keyword research functionality coming soon</p>
              <p className="text-sm text-gray-500">
                This feature will use Semrush API to discover keyword opportunities and analyze search volumes.
              </p>
            </div>
          </div>
        )
      case 'competitors':
        return (
          <div className="p-6">
            <div className="text-center py-12">
              <h2 className="text-xl font-semibold text-gray-900 mb-2">Competitor Analysis</h2>
              <p className="text-gray-600 mb-4">Competitor analysis functionality coming soon</p>
              <p className="text-sm text-gray-500">
                This feature will use Semrush API and OpenAI to analyze competitors and provide strategic insights.
              </p>
            </div>
          </div>
        )
      case 'content-plans':
        return (
          <div className="p-6">
            <div className="text-center py-12">
              <h2 className="text-xl font-semibold text-gray-900 mb-2">Content Planning</h2>
              <p className="text-gray-600 mb-4">Content planning functionality coming soon</p>
              <p className="text-sm text-gray-500">
                This feature will use OpenAI to create strategic content plans based on keyword research and competitor analysis.
              </p>
            </div>
          </div>
        )
      case 'content-generator':
        return (
          <div className="p-6">
            <div className="text-center py-12">
              <h2 className="text-xl font-semibold text-gray-900 mb-2">AI Content Generator</h2>
              <p className="text-gray-600 mb-4">AI content generation functionality coming soon</p>
              <p className="text-sm text-gray-500">
                This feature will use OpenAI to generate SEO-optimized content based on your content plans and target keywords.
              </p>
            </div>
          </div>
        )
      default:
        return <Dashboard onNavigate={handleViewChange} />
    }
  }

  return (
    <div className="flex flex-col min-h-screen bg-gray-50">
      <Header 
        user={user} 
        userProfile={userProfile} 
        onSettingsClick={handleSettingsClick}
      />
      <div className="flex flex-1">
        <Sidebar 
          activeView={activeView} 
          onViewChange={handleViewChange}
          userProfile={userProfile}
        />
        <main className="flex-1 overflow-auto">
          {renderMainContent()}
        </main>
      </div>
    </div>
  )
}

export default App