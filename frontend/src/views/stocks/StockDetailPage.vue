<template>
  <div class="page-container">
    <div v-if="stocksStore.loading" class="flex items-center justify-center py-20">
      <LoadingSpinner />
    </div>

    <div v-else-if="stock" class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <!-- Left Column: Stock Info + Chart -->
      <div class="lg:col-span-2 space-y-6">
        <!-- Stock Header -->
        <div class="glass-card p-6" data-aos="fade-up">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div class="text-4xl sm:text-5xl font-bold font-mono text-glow-subtle">{{ stock.code }}</div>
              <div class="text-lg text-text-secondary mt-1">{{ stock.name }}</div>
            </div>
            <div class="text-right">
              <div class="text-3xl font-bold font-mono">{{ formatCurrency(stock.current_price) }}</div>
              <div
                class="inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-semibold mt-2"
                :class="stock.change_percent >= 0 ? 'bg-gain/10 text-gain' : 'bg-loss/10 text-loss'"
              >
                <ArrowUp v-if="stock.change_percent >= 0" class="w-4 h-4" />
                <ArrowDown v-else class="w-4 h-4" />
                {{ Math.abs(stock.change_percent) }}%
              </div>
            </div>
          </div>
          <p class="text-text-secondary mt-4 text-sm leading-relaxed">{{ stock.description }}</p>
        </div>

        <!-- Chart -->
        <div class="glass-card p-6" data-aos="fade-up" data-aos-delay="100">
          <div class="flex items-center justify-between mb-4">
            <h2 class="text-lg font-semibold">Price History</h2>
            <div class="flex gap-2">
              <button
                v-for="range in chartRanges"
                :key="range"
                @click="chartRange = range"
                class="px-3 py-1.5 rounded-lg text-xs font-medium transition-all"
                :class="chartRange === range ? 'bg-accent text-black' : 'bg-surface text-text-secondary hover:text-text-primary'"
              >
                {{ range }}
              </button>
            </div>
          </div>
          <LineChart :data="chartData" :height="350" />
        </div>
      </div>

      <!-- Right Column: Trading Panel -->
      <div data-aos="fade-up" data-aos-delay="200">
        <TradingPanel :stock="stock" @success="onTradeSuccess" />
      </div>
    </div>

    <!-- Not Found -->
    <div v-else class="text-center py-20">
      <AlertCircle class="w-12 h-12 text-text-secondary mx-auto mb-3" />
      <p class="text-text-secondary">Stock not found</p>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useStocksStore } from '@/stores/stocks'
import { usePortfolioStore } from '@/stores/portfolio'
import { useFormat } from '@/composables/useFormat'
import LineChart from '@/components/charts/LineChart.vue'
import TradingPanel from '@/components/trading/TradingPanel.vue'
import LoadingSpinner from '@/components/ui/LoadingSpinner.vue'
import AOS from 'aos'
import { ArrowUp, ArrowDown, AlertCircle } from 'lucide-vue-next'

const route = useRoute()
const stocksStore = useStocksStore()
const portfolioStore = usePortfolioStore()
const { formatCurrency } = useFormat()

const chartRange = ref('30D')
const chartRanges = ['1D', '7D', '30D', '1Y']

const stock = computed(() => stocksStore.selectedStock)

// Generate mock chart data based on stock price
const chartData = computed(() => {
  const basePrice = parseFloat(stock.value?.current_price || 500)
  const days = chartRange.value === '1D' ? 24 : chartRange.value === '7D' ? 7 : chartRange.value === '30D' ? 30 : 365
  const data = []
  let price = basePrice
  for (let i = days; i >= 0; i--) {
    price = price * (1 + (Math.random() - 0.48) * 0.03)
    const date = new Date()
    if (chartRange.value === '1D') {
      date.setHours(date.getHours() - i)
      data.push({ date: date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }), price: Math.round(price * 100) / 100 })
    } else {
      date.setDate(date.getDate() - i)
      data.push({ date: date.toISOString().split('T')[0], price: Math.round(price * 100) / 100 })
    }
  }
  return data
})

function onTradeSuccess() {
  portfolioStore.fetchAllPortfolioData()
}

onMounted(() => {
  AOS.init({ duration: 600, once: true })
  stocksStore.fetchStockDetail(route.params.id)
})

watch(() => route.params.id, (newId) => {
  if (newId) stocksStore.fetchStockDetail(newId)
})
</script>