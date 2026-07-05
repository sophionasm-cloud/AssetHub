<template>
  <div class="min-h-screen flex items-center justify-center px-4 bg-background relative overflow-hidden">
    <div class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-accent/5 rounded-full blur-3xl"></div>

    <div class="relative z-10 w-full max-w-md">
      <div class="text-center mb-8">
        <div class="w-14 h-14 rounded-2xl bg-accent flex items-center justify-center mx-auto mb-4 shadow-glow">
          <TrendingUp class="w-7 h-7 text-black" />
        </div>
        <h1 class="text-2xl font-bold text-white">{{ $t('auth.registerTitle') }}</h1>
        <p class="text-text-secondary mt-1">Create your free account</p>
      </div>

      <div class="glass-card p-8">
        <form @submit.prevent="handleSubmit" class="space-y-5">
          <div>
            <label class="text-sm text-text-secondary mb-1.5 block">{{ $t('auth.name') }}</label>
            <input v-model="form.name" type="text" required class="input-field" placeholder="John Doe" />
          </div>

          <div>
            <label class="text-sm text-text-secondary mb-1.5 block">{{ $t('auth.email') }}</label>
            <input v-model="form.email" type="email" required class="input-field" placeholder="you@example.com" />
          </div>

          <div>
            <label class="text-sm text-text-secondary mb-1.5 block">{{ $t('auth.password') }}</label>
            <input v-model="form.password" type="password" required class="input-field" placeholder="••••••••" />
          </div>

          <div>
            <label class="text-sm text-text-secondary mb-1.5 block">{{ $t('auth.confirmPassword') }}</label>
            <input v-model="form.confirmPassword" type="password" required class="input-field" placeholder="••••••••" />
          </div>

          <div v-if="passwordMismatch" class="text-error text-sm flex items-center gap-1.5 animate-shake">
            <AlertCircle class="w-4 h-4" />
            Passwords do not match
          </div>

          <label class="flex items-start gap-2 cursor-pointer">
            <input v-model="form.agree" type="checkbox" required class="w-4 h-4 mt-0.5 rounded border-white/20 bg-surface accent-accent" />
            <span class="text-sm text-text-secondary">{{ $t('auth.agreeTerms') }}</span>
          </label>

          <button type="submit" :disabled="loading || passwordMismatch" class="w-full btn-primary py-3.5 text-base disabled:opacity-50">
            <Loader2 v-if="loading" class="w-5 h-5 animate-spin inline mr-2" />
            {{ $t('auth.registerBtn') }}
          </button>
        </form>

        <div class="mt-6 text-center">
          <span class="text-text-secondary text-sm">{{ $t('auth.hasAccount') }}</span>
          <router-link to="/login" class="text-accent hover:text-accent/80 text-sm font-medium ml-1 transition-colors">
            {{ $t('auth.loginBtn') }}
          </router-link>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { reactive, computed } from 'vue'
import { useAuth } from '@/composables/useAuth'
import { TrendingUp, Loader2, AlertCircle } from 'lucide-vue-next'

const { handleRegister, loading } = useAuth()

const form = reactive({
  name: '',
  email: '',
  password: '',
  confirmPassword: '',
  agree: false,
})

const passwordMismatch = computed(() => {
  return form.confirmPassword && form.password !== form.confirmPassword
})

function handleSubmit() {
  if (passwordMismatch.value) return
  handleRegister({
    name: form.name,
    email: form.email,
    password: form.password,
  })
}
</script>