import { computed } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { useRouter } from 'vue-router'
import { useToast } from 'vue-toastification'

export function useAuth() {
  const store = useAuthStore()
  const router = useRouter()
  const toast = useToast()

  const isAuthenticated = computed(() => store.isAuthenticated)
  const isAdmin = computed(() => store.isAdmin)
  const user = computed(() => store.user)
  const loading = computed(() => store.loading)
  const error = computed(() => store.error)

  async function handleLogin(credentials) {
    try {
      await store.login(credentials)
      toast.success('Login successful!')
      router.push('/dashboard')
    } catch (err) {
      toast.error(err.message || 'Login failed')
    }
  }

  async function handleRegister(data) {
    try {
      await store.register(data)
      toast.success('Registration successful! Please login.')
      router.push('/login')
    } catch (err) {
      toast.error(err.message || 'Registration failed')
    }
  }

  function handleLogout() {
    store.logout()
    toast.info('Logged out successfully')
    router.push('/login')
  }

  return {
    isAuthenticated,
    isAdmin,
    user,
    loading,
    error,
    handleLogin,
    handleRegister,
    handleLogout,
  }
}