<template>
  <div class="page-container">
    <!-- Portfolio Summary -->
    <section class="mb-8" data-aos="fade-up">
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          :label="$t('dashboard.balance')"
          :value="formatCurrency(cashBalance)"
          :icon="Wallet"
          delay="0"
        />
        <StatCard
          :label="$t('dashboard.totalValue')"
          :value="formatCurrency(totalValue)"
          :icon="TrendingUp"
          delay="100"
        />
        <StatCard
          :label="$t('dashboard.gainLoss')"
          :value="formatCurrency(totalGainLoss)"
          :subValue="formatPercent(totalGainLossPercent)"
          :valueClass="totalGainLoss >= 0 ? 'text-gain' : 'text-loss'"
          :subValueClass="totalGainLoss >= 0 ? 'text-gain' : 'text-loss'"
          :icon="totalGainLoss >= 0 ? TrendingUp : TrendingDown"
          delay="200"
        />
        <StatCard
          :label="$t('portfolio.numHoldings')"
          :value="String(numHoldings)"
          :icon="Briefcase"
          delay="300"
        />
      </div>
    </section>

    <!-- Quick Actions -->
    <section class="mb-8 flex flex-wrap gap-3" data-aos="fade-up" data-aos-delay="200">
      <router-link to="/stocks" class="btn-primary">
        <ShoppingCart class="w-4 h-4 inline mr-2" />
        {{ $t('dashboard.buyStock') }}
      </router-link>
      <router-link to="/portfolio" class="btn-secondary">
        <Eye class="w-4 h-4 inline mr-2" />
        {{ $t('dashboard.viewPortfolio') }}
      </router-link>
    </section>

    <!-- Two Column Layout -->
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <!-- Top Holdings -->
      <section class="lg:col-span-2" data-aos="fade-up" data-aos-delay="300">
        <div class="glass-card p-6">
          <h2 class="section-title">{{ $t('dashboard.topHoldings') }}</h2>

          <LoadingSpinner v-if="loading" />

          <div v-else-if="holdings.length === 0" class="py-8 text-center">
            <Package class="w-12 h-12 text-text-secondary mx-auto mb-3" />
            <p class="text-text-secondary">{{ $t('dashboard.noHoldings') }}</p>
            <router-link to="/stocks" class="text-accent text-sm mt-2 inline-block hover:underline">
              Browse stocks to buy →
            </router-link>
          </div>

          <div v-else class="overflow-x-auto">
            <table class="w-full text-sm">
              <thead>
                <tr class="text-left text-text-secondary border-b border-white/5">
                  <th class="pb-3 font-medium">{{ $t('portfolio.holdings') }}</th>
                  <th class="pb-3 font-medium text-right">{{ $t('portfolio.quantity') }}</th>
                  <th class="pb-3 font-medium text-right">{{ $t('stockDetail.currentPrice') }}</th>
                  <th class="pb-3 font-medium text-right">{{ $t('portfolio.currentValue') }}</th>
                  <th class="pb-3 font-medium text-right">{{ $t('portfolio.unrealized') }}</th>
                  <th class="pb-3 font-medium text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="(h, i) in holdings.slice(0, 5)"
                  :key="h.id"
                  class="border-b border-white/5 hover:bg-white/[0.02] transition-colors"
                  data-aos="fade-right"
                  :data-aos-delay="i * 50"
                >
                  <td class="py-3">
                    <div class="font-semibold">{{ h.stock?.code }}</div>
                    <div class="text-xs text-text-secondary">{{ h.stock?.name }}</div>
                  </td>
                  <td class="py-3 text-right font-mono">{{ h.quantity }}</td>
                  <td class="py-3 text-right font-mono">{{ formatCurrency(h.stock?.current_price) }}</td>
                  <td class="py-3 text-right font-mono font-semibold">
                    {{ formatCurrency(parseFloat(h.stock?.current_price || 0) * h.quantity) }}
                  </td>
                  <td class="py-3 text-right font-mono" :class="getUnrealizedClass(h)">
                    {{ formatUnrealized(h) }}
                  </td>
                  <td class="py-3 text-right">
                    <router-link
                      :to="`/stocks/${h.stock_id}`"
                      class="text-accent text-xs hover:underline"
                    >
                      Sell →
                    </router-link>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <!-- Recent Transactions -->
      <section data-aos="fade-up" data-aos-delay="400">
        <div class="glass-card p-6">
          <h2 class="section-title">{{ $t('dashboard.recentTransactions') }}</h2>

          <LoadingSpinner v-if="loading" />

          <div v-else-if="transactions.length === 0" class="py-8 text-center">
            <History class="w-12 h-12 text-text-secondary mx-auto mb-3" />
            <p class="text-text-secondary">{{ $t('dashboard.noTransactions') }}</p>
          </div>

          <div v-else class="space-y-3">
            <div
              v-for="(t, i) in transactions.slice(0, 5)"
              :key="t.id"
              class="flex items-center justify-between p-3 rounded-xl bg-surface/50 hover:bg-surface transition-colors"
              data-aos="slide-in-right"
              :data-aos-delay="i * 50"
            >
              <div class="flex items-center gap-3">
                <div
                  class="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold"
                  :class="t.type === 'buy' ? 'bg-gain/10 text-gain' : 'bg-loss/10 text-loss'"
                >
                  {{ t.type === 'buy' ? 'B' : 'S' }}
                </div>
                <div>
                  <div class="font-semibold text-sm">{{ t.stock?.code }}</div>
                  <div class="text-xs text-text-secondary">{{ formatDate(t.created_at) }}</div>
                </div>
              </div>
              <div class="text-right">
                <div class="font-mono font-semibold text-sm">{{ formatCurrency(t.total_cost) }}</div>
                <div class="text-xs text-text-secondary">{{ t.quantity }} shares @ {{ formatCurrency(t.price_per_unit) }}</div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>

    <!-- Market Overview -->
    <section class="mt-8" data-aos="fade-up" data-aos-delay="500">
      <div class="glass-card p-6">
        <h2 class="section-title">{{ $t('dashboard.marketOverview') }}</h2>
        <div class="flex gap-4 overflow-x-auto pb-2">
          <div
            v-for="stock in stocks.slice(0, 6)"
            :key="stock.id"
            class="flex-shrink-0 w-48 p-4 rounded-xl bg-surface/50 hover:bg-surface hover:shadow-glow transition-all cursor-pointer group"
            @click="$router.push(`/stocks/${stock.id}`)"
          >
            <div class="flex items-center justify-between mb-2">
              <span class="font-bold">{{ stock.code }}</span>
              <span
                class="text-xs font-mono px-2 py-0.5 rounded-full"
                :class="stock.change_percent >= 0 ? 'bg-gain/10 text-gain' : 'bg-loss/10 text-loss'"
              >
                {{ stock.change_percent >= 0 ? '+' : '' }}{{ stock.change_percent }}%
              </span>
            </div>
            <div class="font-mono text-lg font-semibold">{{ formatCurrency(stock.current_price) }}</div>
            <div class="text-xs text-text-secondary mt-1">{{ stock.name }}</div>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
import { onMounted, computed } from 'vue'
import { usePortfolioStore } from '@/stores/portfolio'
import { useStocksStore } from '@/stores/stocks'
import { useFormat } from '@/composables/useFormat'
import StatCard from '@/components/ui/StatCard.vue'
import LoadingSpinner from '@/components/ui/LoadingSpinner.vue'
import AOS from 'aos'
import {
  Wallet, TrendingUp, TrendingDown, Briefcase,
  ShoppingCart, Eye, Package, History
} from 'lucide-vue-next'

const portfolioStore = usePortfolioStore()
const stocksStore = useStocksStore()
const { formatCurrency, formatPercent, formatDate } = useFormat()

const loading = computed(() => portfolioStore.loading)
const cashBalance = computed(() => portfolioStore.cashBalance)
const totalValue = computed(() => portfolioStore.totalValue)
const totalGainLoss = computed(() => portfolioStore.totalGainLoss)
const totalGainLossPercent = computed(() => portfolioStore.totalGainLossPercent)
const numHoldings = computed(() => portfolioStore.numHoldings)
const holdings = computed(() => portfolioStore.holdings)
const transactions = computed(() => portfolioStore.transactions)
const stocks = computed(() => stocksStore.stocks)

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

onMounted(() => {
  AOS.init({ duration: 600, once: true })
  portfolioStore.fetchAllPortfolioData()
  stocksStore.fetchStocks()
})
</script>