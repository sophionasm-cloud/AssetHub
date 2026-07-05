<template>
  <div class="min-h-screen bg-background overflow-hidden">
    <!-- Hero Section -->
    <section class="relative min-h-screen flex items-center justify-center px-4">
      <!-- Animated Background -->
      <div class="absolute inset-0 overflow-hidden">
        <div class="absolute top-1/4 left-1/4 w-96 h-96 bg-accent/5 rounded-full blur-3xl animate-pulse"></div>
        <div class="absolute bottom-1/4 right-1/4 w-80 h-80 bg-accent/3 rounded-full blur-3xl animate-pulse" style="animation-delay: 1s;"></div>
      </div>

      <div class="relative z-10 text-center max-w-4xl mx-auto">
        <div class="mb-6 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-surface border border-accent/20 text-sm text-accent">
          <Sparkles class="w-4 h-4" />
          <span>Ethiopia's Premier Stock Platform</span>
        </div>

        <h1 class="text-5xl sm:text-7xl font-bold text-white mb-6 leading-tight">
          Invest Smart,<br />
          <span class="text-accent text-glow">Track Growth</span>
        </h1>

        <p class="text-xl text-text-secondary mb-10 max-w-2xl mx-auto">
          Manage your Ethiopian stocks portfolio with real-time analytics, seamless trading, and powerful insights.
        </p>

        <div class="flex flex-col sm:flex-row gap-4 justify-center">
          <router-link to="/register" class="btn-primary text-lg px-8 py-4">
            Get Started
            <ArrowRight class="w-5 h-5 inline ml-2" />
          </router-link>
          <router-link to="/login" class="btn-secondary text-lg px-8 py-4">
            Sign In
          </router-link>
        </div>

        <!-- Stats -->
        <div class="mt-16 grid grid-cols-3 gap-8 max-w-lg mx-auto">
          <div>
            <div class="text-2xl font-bold text-white">10K+</div>
            <div class="text-sm text-text-secondary">Investors</div>
          </div>
          <div>
            <div class="text-2xl font-bold text-white">50+</div>
            <div class="text-sm text-text-secondary">Stocks</div>
          </div>
          <div>
            <div class="text-2xl font-bold text-white">ETB 2B+</div>
            <div class="text-sm text-text-secondary">Traded</div>
          </div>
        </div>
      </div>
    </section>

    <!-- Features Section -->
    <section class="py-24 px-4">
      <div class="max-w-6xl mx-auto">
        <h2 class="text-3xl sm:text-4xl font-bold text-center mb-4">Why AssetHub?</h2>
        <p class="text-text-secondary text-center mb-16 max-w-xl mx-auto">
          Everything you need to invest in Ethiopian stocks, all in one place.
        </p>

        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div
            v-for="(feature, i) in features"
            :key="feature.title"
            class="glass-card p-6 hover:shadow-glow transition-all duration-500 hover:-translate-y-2 group"
            data-aos="fade-up"
            :data-aos-delay="i * 100"
          >
            <div class="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center mb-4 group-hover:bg-accent/20 transition-colors">
              <component :is="feature.icon" class="w-6 h-6 text-accent" />
            </div>
            <h3 class="text-lg font-semibold mb-2">{{ feature.title }}</h3>
            <p class="text-sm text-text-secondary">{{ feature.description }}</p>
          </div>
        </div>
      </div>
    </section>

    <!-- Footer -->
    <footer class="border-t border-white/5 py-8 px-4">
      <div class="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
        <div class="flex items-center gap-2">
          <div class="w-8 h-8 rounded-lg bg-accent flex items-center justify-center">
            <TrendingUp class="w-4 h-4 text-black" />
          </div>
          <span class="font-bold">AssetHub</span>
        </div>
        <p class="text-sm text-text-secondary">
          © 2024 AssetHub. All rights reserved.
        </p>
      </div>
    </footer>
  </div>
</template>

<script setup>
import { onMounted } from 'vue'
import AOS from 'aos'
import {
  Sparkles, ArrowRight, TrendingUp,
  ShoppingCart, LineChart, Eye, Zap
} from 'lucide-vue-next'

const features = [
  { icon: ShoppingCart, title: 'Buy Stocks', description: 'Purchase shares from top Ethiopian companies with a few clicks.' },
  { icon: LineChart, title: 'Track Portfolio', description: 'Monitor your investments with real-time portfolio analytics.' },
  { icon: Eye, title: 'View Analytics', description: 'Deep insights into market trends and stock performance.' },
  { icon: Zap, title: 'Smart Trading', description: 'AI-powered recommendations and smart order execution.' },
]

onMounted(() => {
  AOS.init({ duration: 800, once: true, offset: 100 })
})
</script>