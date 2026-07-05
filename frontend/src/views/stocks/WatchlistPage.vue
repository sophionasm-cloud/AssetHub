<template>
  <div class="page-container">
    <div class="mb-8" data-aos="fade-up">
      <h1 class="text-3xl font-bold text-white mb-2">{{ $t('watchlist.title') }}</h1>
      <p class="text-text-secondary">Your saved stocks for quick access</p>
    </div>

    <LoadingSpinner v-if="stocksStore.loading" />

    <div v-else-if="watchlistStocks.length === 0" class="glass-card p-12 text-center" data-aos="fade-up">
      <Star class="w-16 h-16 text-text-secondary/30 mx-auto mb-4" />
      <h3 class="text-xl font-semibold mb-2">{{ $t('watchlist.empty') }}</h3>
      <p class="text-text-secondary mb-6">Save stocks to your watchlist to track them easily.</p>
      <router-link to="/stocks" class="btn-primary">
        {{ $t('watchlist.browse') }}
      </router-link>
    </div>

    <div v-else class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      <div
        v-for="(stock, i) in watchlistStocks"
        :key="stock.id"
        class="glass-card p-6 hover:shadow-glow transition-all duration-300 hover:-translate-y-1 group"
        data-aos="fade-up"
        :data-aos-delay="i * 50"
      >
        <div class="flex items-start justify-between mb-4">
          <div>
            <div class="text-2xl font-bold font-mono">{{ stock.code }}</div>
            <div class="text-sm text-text-secondary">{{ stock.name }}</div>
          </div>
          <button
            @click="removeFromWatchlist(stock.id)"
            class="p-2 rounded-lg hover:bg-error/10 transition-colors group"
          >
            <Star class="w-5 h-5 text-accent fill-accent group-hover:text-error group-hover:fill-error transition-colors" />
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

        <router-link
          :to="`/stocks/${stock.id}`"
          class="block text-center py-2.5 rounded-xl bg-surface border border-white/10 text-sm font-medium hover:border-accent/30 hover:bg-surfaceHover transition-all"
        >
          {{ $t('stocks.viewDetails') }} →
        </router-link>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted } from 'vue'
import { useStocksStore } from '@/stores/stocks'
import { useFormat } from '@/composables/useFormat'
import { useToast } from 'vue-toastification'
import LoadingSpinner from '@/components/ui/LoadingSpinner.vue'
import AOS from 'aos'
import { Star, ArrowUp, ArrowDown } from 'lucide-vue-next'

const stocksStore = useStocksStore()
const { formatCurrency } = useFormat()
const toast = useToast()

const watchlistIds = computed(() => stocksStore.getWatchlist())

const watchlistStocks = computed(() => {
  return stocksStore.stocks.filter(s => watchlistIds.value.includes(s.id))
})

function removeFromWatchlist(stockId) {
  stocksStore.toggleWatchlist(stockId)
  toast.info('Removed from watchlist')
}

onMounted(() => {
  AOS.init({ duration: 600, once: true })
  stocksStore.fetchStocks()
})
</script>