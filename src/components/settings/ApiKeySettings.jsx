import React, { useState, useEffect } from 'react'
import { Eye, EyeOff, Save, TestTube } from 'lucide-react'
import { getApiSettings, saveApiKey } from '../../lib/supabase'

const ApiKeySettings = () => {
  const [semrushKey, setSemrushKey] = useState('')
  const [openaiKey, setOpenaiKey] = useState('')
  const [showSemrush, setShowSemrush] = useState(false)
  const [showOpenai, setShowOpenai] = useState(false)
  const [loading, setLoading] = useState(false)
  const [testing, setTesting] = useState({ semrush: false, openai: false })
  const [message, setMessage] = useState('')

  useEffect(() => {
    loadApiKeys()
  }, [])

  const loadApiKeys = async () => {
    try {
      const settings = await getApiSettings()
      setSemrushKey(settings.SEMRUSH_API_KEY || '')
      setOpenaiKey(settings.OPENAI_API_KEY || '')
    } catch (error) {
      console.error('Error loading API keys:', error)
    }
  }

  const handleSave = async () => {
    setLoading(true)
    setMessage('')
    
    try {
      if (semrushKey) {
        await saveApiKey('SEMRUSH_API_KEY', semrushKey)
      }
      if (openaiKey) {
        await saveApiKey('OPENAI_API_KEY', openaiKey)
      }
      
      setMessage('API keys saved successfully!')
      setTimeout(() => setMessage(''), 3000)
    } catch (error) {
      setMessage('Error saving API keys: ' + error.message)
    } finally {
      setLoading(false)
    }
  }

  const testApiKey = async (type) => {
    setTesting({ ...testing, [type]: true })
    
    try {
      const response = await fetch('/api/test-api-key', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          type, 
          key: type === 'semrush' ? semrushKey : openaiKey 
        })
      })
      
      const result = await response.json()
      
      if (result.success) {
        setMessage(`${type === 'semrush' ? 'Semrush' : 'OpenAI'} API key is valid!`)
      } else {
        setMessage(`${type === 'semrush' ? 'Semrush' : 'OpenAI'} API key test failed: ${result.error}`)
      }
    } catch (error) {
      setMessage(`Error testing ${type === 'semrush' ? 'Semrush' : 'OpenAI'} API key: ${error.message}`)
    } finally {
      setTesting({ ...testing, [type]: false })
      setTimeout(() => setMessage(''), 5000)
    }
  }

  const maskKey = (key) => {
    if (!key) return ''
    return key.length > 8 ? `${'*'.repeat(key.length - 4)}${key.slice(-4)}` : key
  }

  return (
    <div className="max-w-2xl mx-auto p-6">
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">API Configuration</h2>
          <p className="text-sm text-gray-600 mt-1">
            Configure your API keys to enable all features. Keys are stored securely and encrypted.
          </p>
        </div>
        
        <div className="p-6 space-y-6">
          {/* Semrush API Key */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Semrush API Key
            </label>
            <div className="flex space-x-2">
              <div className="flex-1 relative">
                <input
                  type={showSemrush ? 'text' : 'password'}
                  value={showSemrush ? semrushKey : maskKey(semrushKey)}
                  onChange={(e) => setSemrushKey(e.target.value)}
                  placeholder="Enter your Semrush API key"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                />
                <button
                  type="button"
                  onClick={() => setShowSemrush(!showSemrush)}
                  className="absolute right-3 top-2.5 text-gray-400 hover:text-gray-600"
                >
                  {showSemrush ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              <button
                onClick={() => testApiKey('semrush')}
                disabled={!semrushKey || testing.semrush}
                className="px-3 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
              >
                <TestTube className="h-4 w-4 mr-1" />
                {testing.semrush ? 'Testing...' : 'Test'}
              </button>
            </div>
            <p className="text-xs text-gray-500 mt-1">
              Required for site audits, keyword research, and competitor analysis
            </p>
          </div>

          {/* OpenAI API Key */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              OpenAI API Key
            </label>
            <div className="flex space-x-2">
              <div className="flex-1 relative">
                <input
                  type={showOpenai ? 'text' : 'password'}
                  value={showOpenai ? openaiKey : maskKey(openaiKey)}
                  onChange={(e) => setOpenaiKey(e.target.value)}
                  placeholder="Enter your OpenAI API key"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                />
                <button
                  type="button"
                  onClick={() => setShowOpenai(!showOpenai)}
                  className="absolute right-3 top-2.5 text-gray-400 hover:text-gray-600"
                >
                  {showOpenai ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              <button
                onClick={() => testApiKey('openai')}
                disabled={!openaiKey || testing.openai}
                className="px-3 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
              >
                <TestTube className="h-4 w-4 mr-1" />
                {testing.openai ? 'Testing...' : 'Test'}
              </button>
            </div>
            <p className="text-xs text-gray-500 mt-1">
              Required for client auto-fill, content generation, and AI insights
            </p>
          </div>

          {/* Save Button */}
          <div className="flex justify-between items-center pt-4 border-t border-gray-200">
            <div>
              {message && (
                <p className={`text-sm ${message.includes('Error') || message.includes('failed') ? 'text-red-600' : 'text-green-600'}`}>
                  {message}
                </p>
              )}
            </div>
            <button
              onClick={handleSave}
              disabled={loading || (!semrushKey && !openaiKey)}
              className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
            >
              <Save className="h-4 w-4 mr-2" />
              {loading ? 'Saving...' : 'Save Keys'}
            </button>
          </div>
        </div>
      </div>

      {/* API Information */}
      <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h3 className="text-sm font-medium text-blue-900 mb-2">Getting Your API Keys</h3>
        <div className="text-sm text-blue-700 space-y-2">
          <div>
            <strong>Semrush API:</strong> Visit{' '}
            <a href="https://www.semrush.com/api-documentation/" target="_blank" rel="noopener noreferrer" className="underline">
              Semrush API Documentation
            </a>{' '}
            to get your API key
          </div>
          <div>
            <strong>OpenAI API:</strong> Get your key from{' '}
            <a href="https://platform.openai.com/api-keys" target="_blank" rel="noopener noreferrer" className="underline">
              OpenAI Platform
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ApiKeySettings