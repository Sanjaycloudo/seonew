import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://kooxzmjqchwymmspyvhr.supabase.co'
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imtvb3h6bWpxY2h3eW1tc3B5dmhyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTUxOTE0MTMsImV4cCI6MjA3MDc2NzQxM30.LhGvYvdJ6FJmOZ8qyMQ3dtQ8M9OKogAfVXZ1dI-dykk'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Helper functions for database operations
export const getClients = async () => {
  const { data, error } = await supabase
    .from('app_be64c0e2f0_clients')
    .select('*')
    .order('created_at', { ascending: false })
  
  if (error) throw error
  return data
}

export const createClientRecord = async (clientData) => {
  const { data: { user } } = await supabase.auth.getUser()
  
  const { data, error } = await supabase
    .from('app_be64c0e2f0_clients')
    .insert([{ ...clientData, created_by: user.id }])
    .select()
    .single()
  
  if (error) throw error
  return data
}

export const getSiteAudits = async (clientId) => {
  const { data, error } = await supabase
    .from('app_be64c0e2f0_site_audits')
    .select('*')
    .eq('client_id', clientId)
    .order('created_at', { ascending: false })
  
  if (error) throw error
  return data
}

export const getKeywordResearch = async (clientId) => {
  const { data, error } = await supabase
    .from('app_be64c0e2f0_keyword_research')
    .select('*')
    .eq('client_id', clientId)
    .order('created_at', { ascending: false })
  
  if (error) throw error
  return data
}

export const getContentPlans = async (clientId) => {
  const { data, error } = await supabase
    .from('app_be64c0e2f0_content_plans')
    .select('*')
    .eq('client_id', clientId)
    .order('created_at', { ascending: false })
  
  if (error) throw error
  return data
}

export const getGeneratedContent = async (clientId) => {
  const { data, error } = await supabase
    .from('app_be64c0e2f0_generated_content')
    .select('*')
    .eq('client_id', clientId)
    .order('created_at', { ascending: false })
  
  if (error) throw error
  return data
}

export const getApiSettings = async () => {
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('User not authenticated')

  const { data, error } = await supabase
    .from('app_be64c0e2f0_settings')
    .select('setting_key, setting_value')
    .eq('user_id', user.id)
    .in('setting_key', ['SEMRUSH_API_KEY', 'OPENAI_API_KEY'])
  
  if (error) throw error
  
  const settings = {}
  data.forEach(item => {
    settings[item.setting_key] = item.setting_value
  })
  
  return settings
}

export const saveApiKey = async (key, value) => {
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('User not authenticated')

  const { error } = await supabase
    .from('app_be64c0e2f0_settings')
    .upsert([
      {
        setting_key: key,
        setting_value: value,
        user_id: user.id,
        is_encrypted: true,
        updated_at: new Date().toISOString()
      }
    ], { onConflict: 'setting_key,user_id' })
  
  if (error) throw error
}

export const getUserProfile = async () => {
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null

  const { data, error } = await supabase
    .from('app_be64c0e2f0_user_profiles')
    .select('*')
    .eq('id', user.id)
    .single()
  
  if (error && error.code !== 'PGRST116') throw error
  return data
}

export const createUserProfile = async (userData) => {
  const { data: { user } } = await supabase.auth.getUser()
  
  const { data, error } = await supabase
    .from('app_be64c0e2f0_user_profiles')
    .upsert([
      {
        id: user.id,
        email: user.email,
        full_name: userData.full_name || '',
        role: userData.role || 'user'
      }
    ])
    .select()
    .single()
  
  if (error) throw error
  return data
}