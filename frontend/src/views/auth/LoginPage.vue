<template>
  <div class="min-h-screen flex items-center justify-center px-4 bg-background relative overflow-hidden">
    <!-- Background glow -->
    <div class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-accent/5 rounded-full blur-3xl"></div>

    <div class="relative z-10 w-full max-w-md">
      <!-- Logo -->
      <div class="text-center mb-8">
        <div class="w-14 h-14 rounded-2xl bg-accent flex items-center justify-center mx-auto mb-4 shadow-glow">
          <TrendingUp class="w-7 h-7 text-black" />
        </div>
        <h1 class="text-2xl font-bold text-white">{{ $t('auth.loginTitle') }}</h1>
        <p class="text-text-secondary mt-1">Sign in to your account</p>
      </div>

      <!-- Form Card -->
      <div class="glass-card p-8">
        <form @submit.prevent="handleSubmit" class="space-y-5">
          <div>
            <label class="text-sm text-text-secondary mb-1.5 block">{{ $t('auth.email') }}</label>
            <input
              v-model="form.email"
              type="email"
              required
              class="input-field"
              placeholder="you@example.com"
            />
          </div>

          <div>
            <label class="text-sm text-text-secondary mb-1.5 block">{{ $t('auth.password') }}</label>
            <input
              v-model="form.password"
              type="password"
              required
              class="input-field"
              placeholder="••••••••"
            />
          </div>

          <div class="flex items-center justify-between">
            <label class="flex items-center gap-2 cursor-pointer">
              <input v-model="form.remember" type="checkbox" class="w-4 h-4 rounded border-white/20 bg-surface accent-accent" />
              <span class="text-sm text-text-secondary">{{ $t('auth.rememberMe') }}</span>
            </label>
            <a href="#" class="text-sm text-accent hover:text-accent/80 transition-colors">
              {{ $t('auth.forgotPassword') }}
            </a>
          </div>

          <button
            type="submit"
            :disabled="loading"
            class="w-full btn-primary py-3.5 text-base disabled:opacity-50"
          >
            <Loader2 v-if="loading" class="w-5 h-5 animate-spin inline mr-2" />
            {{ $t('auth.loginBtn') }}
          </button>
        </form>

        <div class="mt-6 text-center">
          <span class="text-text-secondary text-sm">{{ $t('auth.noAccount') }}</span>
          <router-link to="/register" class="text-accent hover:text-accent/80 text-sm font-medium ml-1 transition-colors">
            {{ $t('auth.registerBtn') }}
          </router-link>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { reactive } from 'vue'
import { useAuth } from '@/composables/useAuth'
import { TrendingUp, Loader2 } from 'lucide-vue-next'

const { handleLogin, loading } = useAuth()

const form = reactive({
  email: '',
  password: '',
  remember: false,
})

function handleSubmit() {
  handleLogin({
    email: form.email,
    password: form.password,
  })
}
</script>