<template>
  <div class="page-container">
    <!-- Header -->
    <div class="mb-8" data-aos="fade-up">
      <h1 class="text-3xl font-bold text-white mb-2">{{ $t('portfolio.title') }}</h1>
      <p class="text-text-secondary">Manage your stock holdings</p>
    </div>

    <!-- Stats Cards -->
    <section class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8" data-aos="fade-up" data-aos-delay="100">
      <StatCard :label="$t('portfolio.cashBalance')" :value="formatCurrency(cashBalance)" :icon="Wallet" delay="0" />
      <StatCard :label="$t('portfolio.totalInvested')" :value="formatCurrency(totalInvested)" :icon="TrendingUp" delay="100" />
      <StatCard
        :label="$t('portfolio.totalGainLoss')"
        :value="formatCurrency(totalGainLoss)"
        :subValue="formatPercent(totalGainLossPercent)"
        :valueClass="totalGainLoss >= 0 ? 'text-gain' : 'text-loss'"
        :subValueClass="totalGainLoss >= 0 ? 'text-gain' : 'text-loss'"
        :icon="totalGainLoss >= 0 ? ArrowUpCircle : ArrowDownCircle"
        delay="200"
      />
      <StatCard :label="$t('portfolio.numHoldings')" :value="String(numHoldings)" :icon="Briefcase" delay="300" />
    </section>

    <!-- Two Column: Holdings Table + Pie Chart -->
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <!-- Holdings Table -->
      <section class="lg:col-span-2" data-aos="fade-up" data-aos-delay="200">
        <div class="glass-card p-6">
          <h2 class="section-title">{{ $t('portfolio.holdings') }}</h2>

          <LoadingSpinner v-if="loading" />

          <div v-else-if="holdings.length === 0" class="py-8 text-center">
            <Package class="w-12 h-12 text-text-secondary mx-auto mb-3" />
            <p class="text-text-secondary">No holdings yet. Start investing!</p>
            <router-link to="/stocks" class="btn-primary mt-4 inline-block">
              Browse Stocks
            </router-link>
          </div>

          <div v-else class="overflow-x-auto">
            <table class="w-full text-sm">
              <thead>
                <tr class="text-left text-text-secondary border-b border-white/5">
                  <th class="pb-3 font-medium cursor-pointer hover:text-accent" @click="sortBy = 'name'">
                    {{ $t('portfolio.holdings') }}
                  </th>
                  <th class="pb-3 font-medium text-right cursor-pointer hover:text-accent" @click="sortBy = 'qty'">
                    {{ $t('portfolio.quantity') }}
                  </th>
                  <th class="pb-3 font-medium text-right">{{ $t('portfolio.avgPrice') }}</th>
                  <th class="pb-3 font-medium text-right">{{ $t('portfolio.currentPrice') }}</th>
                  <th class="pb-3 font-medium text-right">{{ $t('portfolio.currentValue') }}</th>
                  <th class="pb-3 font-medium text-right">{{ $t('portfolio.unrealized') }}</th>
                  <th class="pb-3 font-medium text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="h in sortedHoldings"
                  :key="h.id"
                  class="border-b border-white/5 hover:bg-white/[0.02] transition-colors"
                >
                  <td class="py-3">
                    <div class="font-semibold">{{ h.stock?.code }}</div>
                    <div class="text-xs text-text-secondary">{{ h.stock?.name }}</div>
                  </td>
                  <td class="py-3 text-right font-mono">{{ h.quantity }}</td>
                  <td class="py-3 text-right font-mono">{{ formatCurrency(h.purchase_price) }}</td>
                  <td class="py-3 text-right font-mono">{{ formatCurrency(h.stock?.current_price) }}</td>
                  <td class="py-3 text-right font-mono font-semibold">
                    {{ formatCurrency(parseFloat(h.stock?.current_price || 0) * h.quantity) }}
                  </td>
                  <td class="py-3 text-right font-mono" :class="getUnrealizedClass(h)">
                    {{ formatUnrealized(h) }}
                  </td>
                  <td class="py-3 text-right">
                    <button
                      @click="openSellModal(h)"
                      class="px-3 py-1.5 rounded-lg bg-error/10 text-error text-xs font-medium hover:bg-error/20 transition-colors"
                    >
                      {{ $t('portfolio.sell') }}
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <!-- Pie Chart -->
      <section data-aos="fade-up" data-aos-delay="300">
        <div class="glass-card p-6">
          <h2 class="section-title">{{ $t('portfolio.allocation') }}</h2>
          <PieChart
            :data="allocationData"
            :labels="allocationLabels"
            :height="300"
          />
        </div>
      </section>
    </div>

    <!-- Performance Chart -->
    <section class="mt-8" data-aos="fade-up" data-aos-delay="400">
      <div class="glass-card p-6">
        <h2 class="section-title">{{ $t('portfolio.performance') }}</h2>
        <LineChart :data="performanceData" :height="300" />
      </div>
    </section>

    <!-- Sell Modal -->
    <transition
      enter-active-class="transition-all duration-300 ease-out"
      enter-from-class="opacity-0 scale-95"
      enter-to-class="opacity-100 scale-100"
      leave-active-class="transition-all duration-200 ease-in"
      leave-from-class="opacity-100 scale-100"
      leave-to-class="opacity-0 scale-95"
    >
      <div v-if="sellModalOpen" class="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div class="absolute inset-0 bg-black/70 backdrop-blur-sm" @click="sellModalOpen = false"></div>
        <div class="relative glass-card p-6 w-full max-w-md">
          <h3 class="text-xl font-bold mb-4">Sell {{ selectedHolding?.stock?.code }}</h3>
          <div class="space-y-4">
            <div>
              <label class="text-xs text-text-secondary mb-1.5 block">Quantity</label>
              <input v-model.number="sellQuantity" type="number" :max="selectedHolding?.quantity" min="1" class="input-field text-center" />
              <div class="text-xs text-text-secondary mt-1">Max: {{ selectedHolding?.quantity }} shares</div>
            </div>
            <div class="flex justify-between text-sm">
              <span class="text-text-secondary">Price per share</span>
              <span class="font-mono">{{ formatCurrency(selectedHolding?.stock?.current_price) }}</span>
            </div>
            <div class="flex justify-between text-sm">
              <span class="text-text-secondary">Total value</span>
              <span class="font-mono font-bold text-error">{{ formatCurrency(sellTotal) }}</span>
            </div>
            <div class="flex gap-3">
              <button @click="sellModalOpen = false" class="flex-1 btn-secondary">{{ $t('common.cancel') }}</button>
              <button @click="confirmSell" :disabled="selling" class="flex-1 py-3 rounded-xl font-semibold bg-error text-white hover:shadow-[0_0_30px_rgba(255,51,51,0.5)] transition-all disabled:opacity-50">
                <Loader2 v-if="selling" class="w-4 h-4 animate-spin inline mr-2" />
                {{ $t('portfolio.sell') }}
              </button>
            </div>
          </div>
        </div>
      </div>
    </transition>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { usePortfolioStore } from '@/stores/portfolio'
import { useFormat } from '@/composables/useFormat'
import { useToast } from 'vue-toastification'
import StatCard from '@/components/ui/StatCard.vue'
import LoadingSpinner from '@/components/ui/LoadingSpinner.vue'
import LineChart from '@/components/charts/LineChart.vue'
import PieChart from '@/components/charts/PieChart.vue'
import AOS from 'aos'
import {
  Wallet, TrendingUp, ArrowUpCircle, ArrowDownCircle,
  Briefcase, Package, Loader2
} from 'lucide-vue-next'

const portfolioStore = usePortfolioStore()
const { formatCurrency, formatPercent } = useFormat()
const toast = useToast()

const loading = computed(() => portfolioStore.loading)
const cashBalance = computed(() => portfolioStore.cashBalance)
const totalInvested = computed(() => portfolioStore.totalInvested)
const totalGainLoss = computed(() => portfolioStore.totalGainLoss)
const totalGainLossPercent = computed(() => portfolioStore.totalGainLossPercent)
const numHoldings = computed(() => portfolioStore.numHoldings)
const holdings = computed(() => portfolioStore.holdings)

const sortBy = ref('name')

const sortedHoldings = computed(() => {
  const list = [...holdings.value]
  if (sortBy.value === 'name') list.sort((a, b) => (a.stock?.code || '').localeCompare(b.stock?.code || ''))
  if (sortBy.value === 'qty') list.sort((a, b) => b.quantity - a.quantity)
  return list
})

const allocationData = computed(() => {
  return holdings.value.map(h => parseFloat(h.stock?.current_price || 0) * h.quantity)
})

const allocationLabels = computed(() => {
  return holdings.value.map(h => h.stock?.code || '')
})

const performanceData = computed(() => {
  const data = []
  let value = totalInvested.value
  for (let i = 29; i >= 0; i--) {
    value = value * (1 + (Math.random() - 0.48) * 0.02)
    const date = new Date()
    date.setDate(date.getDate() - i)
    data.push({ date: date.toISOString().split('T')[0], price: Math.round(value * 100) / 100 })
  }
  return data
})

// Sell Modal
const sellModalOpen = ref(false)
const selectedHolding = ref(null)
const sellQuantity = ref(1)
const selling = ref(false)

const sellTotal = computed(() => sellQuantity.value * parseFloat(selectedHolding.value?.stock?.current_price || 0))

function getUnrealizedClass(h) {
  const current = parseFloat(h.stock?.current_price || 0)
  const avg = parseFloat(h.purchase_price || 0)
  return current >= avg ? 'text-gain' : 'text-loss'
}

function formatUnrealized(h) {
  const current = parseFloat(h.stock?.current_price || 0)
  const avg = parseFloat(h.purchase_price || 0)
  const diff = (current - avg) * h.quantity
  const pct = avg > 0 ? ((current - avg) / avg) * 100 : 0
  const sign = diff >= 0 ? '+' : ''
  return `${sign}${formatCurrency(diff)} (${sign}${pct.toFixed(1)}%)`
}

function openSellModal(holding) {
  selectedHolding.value = holding
  sellQuantity.value = 1
  sellModalOpen.value = true
}

async function confirmSell() {
  if (!selectedHolding.value) return
  selling.value = true
  try {
    await portfolioStore.sellStock(selectedHolding.value.stock_id, sellQuantity.value)
    toast.success('Sale successful!')
    sellModalOpen.value = false
  } catch (err) {
    toast.error(err.message || 'Sale failed')
  } finally {
    selling.value = false
  }
}

onMounted(() => {
  AOS.init({ duration: 600, once: true })
  portfolioStore.fetchAllPortfolioData()
})
</script>