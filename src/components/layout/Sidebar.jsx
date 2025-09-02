import React from 'react'
import { 
  LayoutDashboard, 
  Users, 
  Search, 
  FileText, 
  BarChart3, 
  Target,
  PenTool,
  Settings
} from 'lucide-react'

const Sidebar = ({ activeView, onViewChange, userProfile }) => {
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'clients', label: 'Clients', icon: Users },
    { id: 'audits', label: 'Site Audits', icon: Search },
    { id: 'keywords', label: 'Keywords', icon: Target },
    { id: 'competitors', label: 'Competitors', icon: BarChart3 },
    { id: 'content-plans', label: 'Content Plans', icon: FileText },
    { id: 'content-generator', label: 'AI Content', icon: PenTool },
  ]

  // Add settings for admin users
  if (userProfile?.role === 'admin') {
    menuItems.push({ id: 'settings', label: 'Settings', icon: Settings })
  }

  return (
    <aside className="w-64 bg-white shadow-sm border-r border-gray-200 min-h-screen">
      <nav className="mt-8">
        <div className="px-4 space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon
            const isActive = activeView === item.id
            
            return (
              <button
                key={item.id}
                onClick={() => onViewChange(item.id)}
                className={`w-full flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-colors ${
                  isActive
                    ? 'bg-indigo-100 text-indigo-700 border-r-2 border-indigo-700'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                }`}
              >
                <Icon className="mr-3 h-5 w-5" />
                {item.label}
              </button>
            )
          })}
        </div>
      </nav>
    </aside>
  )
}

export default Sidebar