import React, { useState } from 'react'
import { Sparkles, Save, Globe } from 'lucide-react'
import { createClientRecord } from '../../lib/supabase'
import { validateUrl, extractDomain } from '../../lib/utils'

const ClientForm = ({ onSuccess, onCancel }) => {
  const [formData, setFormData] = useState({
    company_name: '',
    website_url: '',
    industry: '',
    description: '',
    contact_person: '',
    contact_email: '',
    contact_phone: '',
    location: '',
    company_size: '',
    target_audience: '',
    main_competitors: '',
    business_goals: ''
  })
  
  const [loading, setLoading] = useState(false)
  const [autoFilling, setAutoFilling] = useState(false)
  const [error, setError] = useState('')

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const autoFillWithAI = async () => {
    if (!formData.website_url) {
      setError('Please enter a website URL first')
      return
    }

    if (!validateUrl(formData.website_url)) {
      setError('Please enter a valid website URL')
      return
    }

    setAutoFilling(true)
    setError('')

    try {
      const response = await fetch('/api/analyze-client', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ website_url: formData.website_url })
      })

      if (!response.ok) {
        throw new Error('Failed to analyze website')
      }

      const analysis = await response.json()
      
      setFormData(prev => ({
        ...prev,
        company_name: analysis.company_name || prev.company_name,
        industry: analysis.industry || prev.industry,
        description: analysis.description || prev.description,
        location: analysis.location || prev.location,
        company_size: analysis.company_size || prev.company_size,
        target_audience: analysis.target_audience || prev.target_audience,
        main_competitors: analysis.main_competitors || prev.main_competitors,
        business_goals: analysis.business_goals || prev.business_goals
      }))
    } catch (err) {
      setError('Failed to auto-fill client details. Please fill manually.')
      console.error('Auto-fill error:', err)
    } finally {
      setAutoFilling(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      if (!validateUrl(formData.website_url)) {
        throw new Error('Please enter a valid website URL')
      }

      const clientData = {
        ...formData,
        website_url: formData.website_url.startsWith('http') 
          ? formData.website_url 
          : `https://${formData.website_url}`,
        main_competitors: formData.main_competitors 
          ? formData.main_competitors.split(',').map(c => c.trim()).filter(c => c)
          : []
      }

      await createClientRecord(clientData)
      onSuccess()
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto p-6">
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">Add New Client</h2>
          <p className="text-sm text-gray-600 mt-1">
            Enter the website URL and use AI to auto-fill client details
          </p>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Website URL with Auto-fill */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Website URL *
            </label>
            <div className="flex space-x-2">
              <div className="flex-1 relative">
                <Globe className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                <input
                  type="url"
                  name="website_url"
                  value={formData.website_url}
                  onChange={handleInputChange}
                  placeholder="https://example.com"
                  className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  required
                />
              </div>
              <button
                type="button"
                onClick={autoFillWithAI}
                disabled={autoFilling || !formData.website_url}
                className="px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
              >
                <Sparkles className="h-4 w-4 mr-2" />
                {autoFilling ? 'Analyzing...' : 'Auto-fill'}
              </button>
            </div>
          </div>

          {/* Company Name */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Company Name *
            </label>
            <input
              type="text"
              name="company_name"
              value={formData.company_name}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              required
            />
          </div>

          {/* Industry */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Industry
            </label>
            <input
              type="text"
              name="industry"
              value={formData.industry}
              onChange={handleInputChange}
              placeholder="e.g., Technology, Healthcare, E-commerce"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Description
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              rows={3}
              placeholder="Brief description of the company and what they do"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            />
          </div>

          {/* Contact Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Contact Person
              </label>
              <input
                type="text"
                name="contact_person"
                value={formData.contact_person}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Contact Email
              </label>
              <input
                type="email"
                name="contact_email"
                value={formData.contact_email}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Phone
              </label>
              <input
                type="tel"
                name="contact_phone"
                value={formData.contact_phone}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Location
              </label>
              <input
                type="text"
                name="location"
                value={formData.location}
                onChange={handleInputChange}
                placeholder="City, Country"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>
          </div>

          {/* Company Size */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Company Size
            </label>
            <select
              name="company_size"
              value={formData.company_size}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            >
              <option value="">Select company size</option>
              <option value="1-10">1-10 employees</option>
              <option value="11-50">11-50 employees</option>
              <option value="51-200">51-200 employees</option>
              <option value="201-500">201-500 employees</option>
              <option value="501-1000">501-1000 employees</option>
              <option value="1000+">1000+ employees</option>
            </select>
          </div>

          {/* Target Audience */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Target Audience
            </label>
            <textarea
              name="target_audience"
              value={formData.target_audience}
              onChange={handleInputChange}
              rows={2}
              placeholder="Describe the target audience and customer base"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            />
          </div>

          {/* Main Competitors */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Main Competitors
            </label>
            <input
              type="text"
              name="main_competitors"
              value={formData.main_competitors}
              onChange={handleInputChange}
              placeholder="competitor1.com, competitor2.com, competitor3.com"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            />
            <p className="text-xs text-gray-500 mt-1">Separate multiple competitors with commas</p>
          </div>

          {/* Business Goals */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Business Goals
            </label>
            <textarea
              name="business_goals"
              value={formData.business_goals}
              onChange={handleInputChange}
              rows={2}
              placeholder="What are the main business objectives and SEO goals?"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            />
          </div>

          {error && (
            <div className="text-red-600 text-sm">{error}</div>
          )}

          {/* Action Buttons */}
          <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200">
            <button
              type="button"
              onClick={onCancel}
              className="px-4 py-2 text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
            >
              <Save className="h-4 w-4 mr-2" />
              {loading ? 'Saving...' : 'Save Client'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default ClientForm