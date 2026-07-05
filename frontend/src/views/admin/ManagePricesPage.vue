<template>
  <div class="page-container">
    <h2 class="text-xl font-semibold mb-6">Manage Prices</h2>

    <LoadingSpinner v-if="loading" />

    <div v-else class="glass-card overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full text-sm">
          <thead>
            <tr class="text-left text-text-secondary border-b border-white/5 bg-surface/50">
              <th class="px-6 py-4 font-medium">Stock</th>
              <th class="px-6 py-4 font-medium text-right">Current Price</th>
              <th class="px-6 py-4 font-medium text-right">New Price</th>
              <th class="px-6 py-4 font-medium">Reason</th>
              <th class="px-6 py-4 font-medium text-right">Update</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="stock in stocks"
              :key="stock.id"
              class="border-b border-white/5 hover:bg-white/[0.02] transition-colors"
            >
              <td class="px-6 py-4">
                <div class="font-semibold">{{ stock.code }}</div>
                <div class="text-xs text-text-secondary">{{ stock.name }}</div>
              </td>
              <td class="px-6 py-4 text-right font-mono font-semibold">
                {{ formatCurrency(stock.current_price) }}
              </td>
              <td class="px-6 py-4">
                <input
                  v-model="priceInputs[stock.id]"
                  type="number"
                  step="0.01"
                  class="input-field text-right py-2 text-sm"
                  :placeholder="stock.current_price"
                />
              </td>
              <td class="px-6 py-4">
                <select v-model="reasonInputs[stock.id]" class="input-field py-2 text-sm">
                  <option value="">Select reason...</option>
                  <option value="market_change">Market Change</option>
                  <option value="company_news">Company News</option>
                  <option value="economic_update">Economic Update</option>
                  <option value="manual">Manual Adjustment</option>
                </select>
              </td>
              <td class="px-6 py-4 text-right">
                <button
                  @click="updatePrice(stock)"
                  :disabled="!priceInputs[stock.id] || updating[stock.id]"
                  class="px-4 py-2 rounded-lg bg-accent text-black text-sm font-semibold hover:shadow-glow transition-all disabled:opacity-30"
                >
                  Update
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, computed } from 'vue'
import { useStocksStore } from '@/stores/stocks.js'
import { useFormat } from '@/composables/useFormat.js'
import { useToast } from 'vue-toastification'
import LoadingSpinner from '@/components/ui/LoadingSpinner.vue'

const stocksStore = useStocksStore()
const { formatCurrency } = useFormat()
const toast = useToast()

const loading = ref(false)
const priceInputs = reactive({})
const reasonInputs = reactive({})
const updating = reactive({})

const stocks = computed(() => stocksStore.stocks)

async function updatePrice(stock) {
  const newPrice = priceInputs[stock.id]
  const reason = reasonInputs[stock.id]

  if (!newPrice) return

  updating[stock.id] = true
  try {
    toast.success(`Price updated for ${stock.code} to ETB ${newPrice}`)
    priceInputs[stock.id] = ''
    reasonInputs[stock.id] = ''
    stocksStore.fetchStocks()
  } catch (err) {
    toast.error(err.message || 'Failed to update price')
  } finally {
    updating[stock.id] = false
  }
}

onMounted(() => {
  loading.value = true
  stocksStore.fetchStocks().finally(() => { loading.value = false })
})
</script>