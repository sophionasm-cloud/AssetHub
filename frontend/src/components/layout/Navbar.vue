<template>
  <nav class="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-xl border-b border-white/5">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="flex items-center justify-between h-16">
        <!-- Logo -->
        <router-link to="/dashboard" class="flex items-center gap-3 group">
          <div class="w-9 h-9 rounded-xl bg-accent flex items-center justify-center shadow-glow">
            <TrendingUp class="w-5 h-5 text-black" />
          </div>
          <div class="hidden sm:block">
            <span class="text-lg font-bold text-white">AssetHub</span>
            <span class="block text-[10px] text-text-secondary -mt-1">{{ $t('nav.tagline') }}</span>
          </div>
        </router-link>

        <!-- Center: Portfolio Value (desktop only) -->
        <div v-if="isAuthenticated" class="hidden md:flex items-center gap-4">
          <div class="text-center">
            <span class="text-xs text-text-secondary">{{ $t('dashboard.totalValue') }}</span>
            <div class="text-sm font-bold font-mono text-glow-subtle">{{ formatCurrency(totalValue) }}</div>
          </div>
          <div class="text-center">
            <span class="text-xs text-text-secondary">{{ $t('dashboard.gainLoss') }}</span>
            <div class="text-sm font-bold font-mono" :class="totalGainLoss >= 0 ? 'text-gain' : 'text-loss'">
              {{ formatPercent(totalGainLoss) }}
            </div>
          </div>
        </div>

        <!-- Right Side -->
        <div class="flex items-center gap-3">
          <!-- Language Toggle -->
          <button
            @click="toggleLanguage"
            class="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface border border-white/10 text-sm hover:border-accent/30 transition-all"
          >
            <Globe class="w-4 h-4 text-accent" />
            <span class="font-medium">{{ currentLang === 'en' ? 'EN' : 'አማ' }}</span>
          </button>

          <!-- User Menu (desktop) -->
          <div v-if="isAuthenticated" class="hidden md:flex items-center gap-3">
            <router-link
              v-if="isAdmin"
              to="/admin"
              class="px-3 py-1.5 rounded-lg bg-surface border border-white/10 text-sm hover:border-accent/30 transition-all"
            >
              {{ $t('nav.admin') }}
            </router-link>
            <button
              @click="handleLogout"
              class="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface border border-white/10 text-sm hover:border-error/50 hover:text-error transition-all"
            >
              <LogOut class="w-4 h-4" />
              <span>{{ $t('nav.logout') }}</span>
            </button>
          </div>

          <!-- Mobile Menu Button -->
          <button
            @click="mobileMenuOpen = !mobileMenuOpen"
            class="md:hidden p-2 rounded-lg bg-surface border border-white/10"
          >
            <Menu v-if="!mobileMenuOpen" class="w-5 h-5" />
            <X v-else class="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>

    <!-- Mobile Menu -->
    <transition
      enter-active-class="transition-all duration-300 ease-out"
      enter-from-class="opacity-0 -translate-y-2"
      enter-to-class="opacity-100 translate-y-0"
      leave-active-class="transition-all duration-200 ease-in"
      leave-from-class="opacity-100 translate-y-0"
      leave-to-class="opacity-0 -translate-y-2"
    >
      <div v-if="mobileMenuOpen" class="md:hidden bg-surface border-t border-white/5">
        <div class="px-4 py-3 space-y-2">
          <router-link
            v-for="item in navItems"
            :key="item.path"
            :to="item.path"
            @click="mobileMenuOpen = false"
            class="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm hover:bg-white/5 transition-colors"
            :class="route.path === item.path ? 'text-accent bg-accent/10' : 'text-text-primary'"
          >
            <component :is="item.icon" class="w-5 h-5" />
            {{ $t(item.label) }}
          </router-link>
          <button
            v-if="isAuthenticated"
            @click="handleLogout"
            class="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-error hover:bg-error/10 transition-colors w-full"
          >
            <LogOut class="w-5 h-5" />
            {{ $t('nav.logout') }}
          </button>
        </div>
      </div>
    </transition>
  </nav>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useAuth } from '@/composables/useAuth'
import { usePortfolioStore } from '@/stores/portfolio'
import { useFormat } from '@/composables/useFormat'
import {
  TrendingUp, Globe, LogOut, Menu, X,
  LayoutDashboard, BarChart3, Briefcase, History, Star, Shield
} from 'lucide-vue-next'

const route = useRoute()
const router = useRouter()
const { locale } = useI18n()
const { isAuthenticated, isAdmin, handleLogout } = useAuth()
const portfolioStore = usePortfolioStore()
const { formatCurrency, formatPercent } = useFormat()

const mobileMenuOpen = ref(false)
const currentLang = computed(() => locale.value)

const totalValue = computed(() => portfolioStore.totalValue + portfolioStore.cashBalance)
const totalGainLoss = computed(() => portfolioStore.totalGainLoss)

const navItems = computed(() => {
  const items = [
    { path: '/dashboard', label: 'nav.dashboard', icon: LayoutDashboard },
    { path: '/stocks', label: 'nav.stocks', icon: BarChart3 },
    { path: '/portfolio', label: 'nav.portfolio', icon: Briefcase },
    { path: '/transactions', label: 'nav.transactions', icon: History },
    { path: '/watchlist', label: 'nav.watchlist', icon: Star },
  ]
  if (isAdmin.value) {
    items.push({ path: '/admin', label: 'nav.admin', icon: Shield })
  }
  return items
})

function toggleLanguage() {
  const newLang = locale.value === 'en' ? 'am' : 'en'
  locale.value = newLang
  localStorage.setItem('lang', newLang)
}
</script>