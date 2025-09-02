import React, { useState, useEffect } from 'react'
import { Users, Search, Target, FileText, BarChart3, TrendingUp } from 'lucide-react'
import { getClients, getSiteAudits, getKeywordResearch, getContentPlans } from '../../lib/supabase'
import { formatNumber } from '../../lib/utils'

const Dashboard = ({ onNavigate }) => {
  const [stats, setStats] = useState({
    totalClients: 0,
    totalAudits: 0,
    totalKeywords: 0,
    totalContentPlans: 0
  })
  const [recentActivity, setRecentActivity] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadDashboardData()
  }, [])

  const loadDashboardData = async () => {
    try {
      setLoading(true)
      
      // Load clients
      const clients = await getClients()
      
      // Load aggregated data for all clients
      let totalAudits = 0
      let totalKeywords = 0
      let totalContentPlans = 0
      const activities = []

      for (const client of clients.slice(0, 5)) { // Limit to first 5 clients for performance
        try {
          const [audits, keywords, contentPlans] = await Promise.all([
            getSiteAudits(client.id),
            getKeywordResearch(client.id),
            getContentPlans(client.id)
          ])

          totalAudits += audits.length
          totalKeywords += keywords.length
          totalContentPlans += contentPlans.length

          // Add recent activities
          audits.slice(0, 2).forEach(audit => {
            activities.push({
              type: 'audit',
              client: client.company_name,
              description: `Site audit completed for ${audit.domain}`,
              date: audit.created_at,
              score: audit.score
            })
          })

          keywords.slice(0, 2).forEach(keyword => {
            activities.push({
              type: 'keyword',
              client: client.company_name,
              description: `Keyword research: "${keyword.keyword}"`,
              date: keyword.created_at,
              volume: keyword.search_volume
            })
          })
        } catch (error) {
          console.error(`Error loading data for client ${client.id}:`, error)
        }
      }

      setStats({
        totalClients: clients.length,
        totalAudits,
        totalKeywords,
        totalContentPlans
      })

      // Sort activities by date and take the most recent
      setRecentActivity(
        activities
          .sort((a, b) => new Date(b.date) - new Date(a.date))
          .slice(0, 10)
      )
    } catch (error) {
      console.error('Error loading dashboard data:', error)
    } finally {
      setLoading(false)
    }
  }

  const statCards = [
    {
      title: 'Total Clients',
      value: stats.totalClients,
      icon: Users,
      color: 'bg-blue-500',
      onClick: () => onNavigate('clients')
    },
    {
      title: 'Site Audits',
      value: stats.totalAudits,
      icon: Search,
      color: 'bg-green-500',
      onClick: () => onNavigate('audits')
    },
    {
      title: 'Keywords Tracked',
      value: stats.totalKeywords,
      icon: Target,
      color: 'bg-purple-500',
      onClick: () => onNavigate('keywords')
    },
    {
      title: 'Content Plans',
      value: stats.totalContentPlans,
      icon: FileText,
      color: 'bg-orange-500',
      onClick: () => onNavigate('content-plans')
    }
  ]

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
      </div>
    )
  }

  return (
    <div className="p-6">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-600">Overview of your SEO management activities</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {statCards.map((stat, index) => {
          const Icon = stat.icon
          return (
            <div
              key={index}
              onClick={stat.onClick}
              className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow cursor-pointer"
            >
              <div className="flex items-center">
                <div className={`${stat.color} rounded-lg p-3`}>
                  <Icon className="h-6 w-6 text-white" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                  <p className="text-2xl font-bold text-gray-900">{formatNumber(stat.value)}</p>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Recent Activity */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">Recent Activity</h2>
        </div>
        <div className="p-6">
          {recentActivity.length === 0 ? (
            <div className="text-center py-8">
              <BarChart3 className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">No recent activity</h3>
              <p className="mt-1 text-sm text-gray-500">
                Start by adding clients and running audits to see activity here
              </p>
              <div className="mt-6">
                <button
                  onClick={() => onNavigate('clients')}
                  className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
                >
                  Add Your First Client
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {recentActivity.map((activity, index) => (
                <div key={index} className="flex items-center space-x-4 p-4 bg-gray-50 rounded-lg">
                  <div className={`p-2 rounded-lg ${
                    activity.type === 'audit' ? 'bg-green-100' :
                    activity.type === 'keyword' ? 'bg-purple-100' :
                    'bg-blue-100'
                  }`}>
                    {activity.type === 'audit' && <Search className="h-4 w-4 text-green-600" />}
                    {activity.type === 'keyword' && <Target className="h-4 w-4 text-purple-600" />}
                    {activity.type === 'content' && <FileText className="h-4 w-4 text-blue-600" />}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900">{activity.client}</p>
                    <p className="text-sm text-gray-600">{activity.description}</p>
                  </div>
                  <div className="text-right">
                    {activity.score && (
                      <p className="text-sm font-medium text-gray-900">Score: {activity.score}</p>
                    )}
                    {activity.volume && (
                      <p className="text-sm font-medium text-gray-900">Vol: {formatNumber(activity.volume)}</p>
                    )}
                    <p className="text-xs text-gray-500">
                      {new Date(activity.date).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg p-6 text-white">
          <h3 className="text-lg font-semibold mb-2">Add New Client</h3>
          <p className="text-blue-100 mb-4">Start managing SEO for a new client</p>
          <button
            onClick={() => onNavigate('clients')}
            className="bg-white text-blue-600 px-4 py-2 rounded-lg hover:bg-blue-50 transition-colors"
          >
            Get Started
          </button>
        </div>

        <div className="bg-gradient-to-r from-green-500 to-green-600 rounded-lg p-6 text-white">
          <h3 className="text-lg font-semibold mb-2">Run Site Audit</h3>
          <p className="text-green-100 mb-4">Analyze website performance and SEO</p>
          <button
            onClick={() => onNavigate('audits')}
            className="bg-white text-green-600 px-4 py-2 rounded-lg hover:bg-green-50 transition-colors"
          >
            Start Audit
          </button>
        </div>

        <div className="bg-gradient-to-r from-purple-500 to-purple-600 rounded-lg p-6 text-white">
          <h3 className="text-lg font-semibold mb-2">Keyword Research</h3>
          <p className="text-purple-100 mb-4">Discover new keyword opportunities</p>
          <button
            onClick={() => onNavigate('keywords')}
            className="bg-white text-purple-600 px-4 py-2 rounded-lg hover:bg-purple-50 transition-colors"
          >
            Research Now
          </button>
        </div>
      </div>
    </div>
  )
}

export default Dashboard