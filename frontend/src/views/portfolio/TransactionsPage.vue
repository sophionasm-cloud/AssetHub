<template>
  <div class="page-container">
    <!-- Header -->
    <div class="mb-8" data-aos="fade-up">
      <h1 class="text-3xl font-bold text-white mb-2">{{ $t('transactions.title') }}</h1>
      <p class="text-text-secondary">View your complete trading history</p>
    </div>

    <!-- Filters -->
    <div class="glass-card p-4 mb-6" data-aos="fade-up" data-aos-delay="100">
      <div class="flex flex-col sm:flex-row gap-4">
        <select v-model="filterType" class="input-field sm:w-36">
          <option value="all">{{ $t('transactions.all') }}</option>
          <option value="buy">{{ $t('transactions.buy') }}</option>
          <option value="sell">{{ $t('transactions.sell') }}</option>
        </select>
        <input v-model="filterStock" type="text" class="input-field" :placeholder="$t('stocks.search')" />
      </div>
    </div>

    <!-- Table -->
    <div class="glass-card p-6" data-aos="fade-up" data-aos-delay="200">
      <LoadingSpinner v-if="loading" />

      <div v-else-if="filteredTransactions.length === 0" class="py-12 text-center">
        <History class="w-12 h-12 text-text-secondary mx-auto mb-3" />
        <p class="text-text-secondary">No transactions found</p>
      </div>

      <div v-else class="overflow-x-auto">
        <table class="w-full text-sm">
          <thead>
            <tr class="text-left text-text-secondary border-b border-white/5">
              <th class="pb-3 font-medium">{{ $t('transactions.date') }}</th>
              <th class="pb-3 font-medium">{{ $t('transactions.stock') }}</th>
              <th class="pb-3 font-medium text-center">{{ $t('transactions.type') }}</th>
              <th class="pb-3 font-medium text-right">{{ $t('transactions.quantity') }}</th>
              <th class="pb-3 font-medium text-right">{{ $t('transactions.price') }}</th>
              <th class="pb-3 font-medium text-right">{{ $t('transactions.total') }}</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="(t, i) in paginatedTransactions"
              :key="t.id"
              class="border-b border-white/5 hover:bg-white/[0.02] transition-colors"
              data-aos="fade-right"
              :data-aos-delay="i * 30"
            >
              <td class="py-3">
                <div class="font-medium">{{ formatDate(t.created_at) }}</div>
                <div class="text-xs text-text-secondary">{{ formatTime(t.created_at) }}</div>
              </td>
              <td class="py-3">
                <div class="font-semibold">{{ t.stock?.code }}</div>
                <div class="text-xs text-text-secondary">{{ t.stock?.name }}</div>
              </td>
              <td class="py-3 text-center">
                <span
                  class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold uppercase"
                  :class="t.type === 'buy' ? 'bg-gain/10 text-gain' : 'bg-loss/10 text-loss'"
                >
                  {{ t.type }}
                </span>
              </td>
              <td class="py-3 text-right font-mono">{{ t.quantity }}</td>
              <td class="py-3 text-right font-mono">{{ formatCurrency(t.price_per_unit) }}</td>
              <td class="py-3 text-right font-mono font-semibold">{{ formatCurrency(t.total_cost) }}</td>
            </tr>
          </tbody>
        </table>

        <!-- Pagination -->
        <div v-if="totalPages > 1" class="flex items-center justify-between mt-6 pt-4 border-t border-white/5">
          <button
            @click="currentPage--"
            :disabled="currentPage === 1"
            class="px-4 py-2 rounded-lg bg-surface text-sm hover:bg-surfaceHover disabled:opacity-30 transition-colors"
          >
            ← Previous
          </button>
          <span class="text-sm text-text-secondary">
            Page {{ currentPage }} of {{ totalPages }}
          </span>
          <button
            @click="currentPage++"
            :disabled="currentPage === totalPages"
            class="px-4 py-2 rounded-lg bg-surface text-sm hover:bg-surfaceHover disabled:opacity-30 transition-colors"
          >
            Next →
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { usePortfolioStore } from '@/stores/portfolio'
import { useFormat } from '@/composables/useFormat'
import LoadingSpinner from '@/components/ui/LoadingSpinner.vue'
import AOS from 'aos'
import { History } from 'lucide-vue-next'

const portfolioStore = usePortfolioStore()
const { formatCurrency, formatDate } = useFormat()

const loading = computed(() => portfolioStore.loading)
const transactions = computed(() => portfolioStore.transactions)

const filterType = ref('all')
const filterStock = ref('')
const currentPage = ref(1)
const perPage = 20

const filteredTransactions = computed(() => {
  let result = [...transactions.value]
  if (filterType.value !== 'all') {
    result = result.filter(t => t.type === filterType.value)
  }
  if (filterStock.value) {
    const q = filterStock.value.toLowerCase()
    result = result.filter(t =>
      t.stock?.code?.toLowerCase().includes(q) ||
      t.stock?.name?.toLowerCase().includes(q)
    )
  }
  return result
})

const totalPages = computed(() => Math.ceil(filteredTransactions.value.length / perPage))

const paginatedTransactions = computed(() => {
  const start = (currentPage.value - 1) * perPage
  return filteredTransactions.value.slice(start, start + perPage)
})

function formatTime(dateStr) {
  if (!dateStr) return ''
  return new Date(dateStr).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
}

onMounted(() => {
  AOS.init({ duration: 600, once: true })
  portfolioStore.fetchTransactions()
})
</script>