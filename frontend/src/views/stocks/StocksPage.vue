<template>
  <div class="page-container">
    <!-- Header -->
    <div class="mb-8" data-aos="fade-up">
      <h1 class="text-3xl font-bold text-white mb-2">{{ $t('stocks.title') }}</h1>
      <p class="text-text-secondary">Browse and invest in Ethiopian stocks</p>
    </div>

    <!-- Search & Filter -->
    <div class="glass-card p-4 mb-6" data-aos="fade-up" data-aos-delay="100">
      <div class="flex flex-col sm:flex-row gap-4">
        <div class="flex-1 relative">
          <Search class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-secondary" />
          <input
            v-model="stocksStore.searchQuery"
            type="text"
            class="input-field pl-10"
            :placeholder="$t('stocks.search')"
          />
        </div>
        <select v-model="stocksStore.filterCategory" class="input-field sm:w-44">
          <option value="all">{{ $t('stocks.allCategories') }}</option>
          <option v-for="cat in stocksStore.categories.filter(c => c !== 'all')" :key="cat" :value="cat">
            {{ cat }}
          </option>
        </select>
        <select v-model="stocksStore.sortBy" class="input-field sm:w-36">
          <option value="name">{{ $t('stocks.sort') }}: Name</option>
          <option value="price">{{ $t('stocks.sort') }}: Price</option>
          <option value="change">{{ $t('stocks.sort') }}: Change</option>
        </select>
      </div>
    </div>

    <!-- Stock Grid -->
    <LoadingSpinner v-if="stocksStore.loading" />

    <div v-else class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      <div
        v-for="(stock, i) in stocksStore.filteredStocks"
        :key="stock.id"
        class="glass-card p-6 hover:shadow-glow transition-all duration-300 hover:-translate-y-1 group cursor-pointer"
        data-aos="fade-up"
        :data-aos-delay="i * 50"
        @click="$router.push(`/stocks/${stock.id}`)"
      >
        <div class="flex items-start justify-between mb-4">
          <div>
            <div class="text-2xl font-bold font-mono">{{ stock.code }}</div>
            <div class="text-sm text-text-secondary">{{ stock.name }}</div>
          </div>
          <button
            @click.stop="toggleWatch(stock.id)"
            class="p-2 rounded-lg hover:bg-white/5 transition-colors"
          >
            <Star
              class="w-5 h-5 transition-colors"
              :class="isWatched(stock.id) ? 'text-accent fill-accent' : 'text-text-secondary'"
            />
          </button>
        </div>

        <div class="flex items-end justify-between mb-4">
          <div>
            <div class="text-xs text-text-secondary mb-1">{{ $t('stocks.currentPrice') }}</div>
            <div class="text-xl font-bold font-mono">{{ formatCurrency(stock.current_price) }}</div>
          </div>
          <div
            class="flex items-center gap-1 px-2.5 py-1 rounded-full text-sm font-semibold"
            :class="stock.change_percent >= 0 ? 'bg-gain/10 text-gain' : 'bg-loss/10 text-loss'"
          >
            <ArrowUp v-if="stock.change_percent >= 0" class="w-3.5 h-3.5" />
            <ArrowDown v-else class="w-3.5 h-3.5" />
            {{ Math.abs(stock.change_percent) }}%
          </div>
        </div>

        <!-- Mini Sparkline -->
        <div class="h-10 opacity-50 group-hover:opacity-100 transition-opacity">
          <svg viewBox="0 0 100 30" class="w-full h-full" preserveAspectRatio="none">
            <polyline
              fill="none"
              :stroke="stock.change_percent >= 0 ? '#00ff00' : '#ff3333'"
              stroke-width="1.5"
              :points="generateSparkline(stock.change_percent)"
            />
          </svg>
        </div>

        <div class="mt-4 pt-4 border-t border-white/5 flex items-center justify-between">
          <span class="text-xs text-text-secondary">{{ stock.category }}</span>
          <span class="text-accent text-sm font-medium group-hover:underline">
            {{ $t('stocks.viewDetails') }} →
          </span>
        </div>
      </div>
    </div>

    <!-- Empty State -->
    <div v-if="!stocksStore.loading && stocksStore.filteredStocks.length === 0" class="text-center py-16">
      <Search class="w-12 h-12 text-text-secondary mx-auto mb-3" />
      <p class="text-text-secondary">No stocks found matching your search.</p>
    </div>
  </div>
</template>

<script setup>
import { onMounted } from 'vue'
import { useStocksStore } from '@/stores/stocks'
import { useFormat } from '@/composables/useFormat'
import LoadingSpinner from '@/components/ui/LoadingSpinner.vue'
import AOS from 'aos'
import { Search, Star, ArrowUp, ArrowDown } from 'lucide-vue-next'

const stocksStore = useStocksStore()
const { formatCurrency } = useFormat()

function generateSparkline(changePercent) {
  const points = []
  let y = 15
  const trend = changePercent >= 0 ? -1 : 1
  for (let i = 0; i < 20; i++) {
    y += (Math.random() - 0.5) * 10 + trend * 0.5
    y = Math.max(2, Math.min(28, y))
    points.push(`${i * 5},${y}`)
  }
  return points.join(' ')
}

function isWatched(stockId) {
  return stocksStore.isInWatchlist(stockId)
}

function toggleWatch(stockId) {
  stocksStore.toggleWatchlist(stockId)
}

onMounted(() => {
  AOS.init({ duration: 600, once: true })
  stocksStore.fetchStocks()
})
</script>