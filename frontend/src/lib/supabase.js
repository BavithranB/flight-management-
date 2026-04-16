import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    // Force login each app load; do not keep stale sessions.
    persistSession: false,
    detectSessionInUrl: true,
    storageKey: 'skyflow-auth-v2'
  }
})

// Axios instance for backend communication
import axios from 'axios'

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000/api',
})

// Add a request interceptor to include the JWT token
api.interceptors.request.use(async (config) => {
  const { data: { session } } = await supabase.auth.getSession()
  console.log('API Request Interceptor - Session User ID:', session?.user?.id);
  if (session?.user?.id) {
    config.headers['X-User-Id'] = session.user.id
  }
  return config
}, (error) => {
  return Promise.reject(error)
})
