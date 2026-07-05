<template>
  <div class="glass-card p-6">
    <!-- Tabs -->
    <div class="flex gap-2 mb-6">
      <button
        v-for="tab in ['buy', 'sell']"
        :key="tab"
        @click="activeTab = tab"
        class="flex-1 py-2.5 rounded-xl text-sm font-semibold transition-all duration-300"
        :class="activeTab === tab
          ? tab === 'buy' ? 'bg-accent text-black shadow-glow' : 'bg-error text-white shadow-[0_0_20px_rgba(255,51,51,0.3)]'
          : 'bg-surface text-text-secondary hover:text-text-primary'"
      >
        {{ $t(`stockDetail.${tab}`) }}
      </button>
    </div>

    <!-- Buy Form -->
    <div v-if="activeTab === 'buy'" class="space-y-4">
      <div>
        <label class="text-xs text-text-secondary mb-1.5 block">{{ $t('stockDetail.quantity') }}</label>
        <input
          v-model.number="quantity"
          type="number"
          min="1"
          class="input-field text-center text-lg font-mono"
          placeholder="0"
        />
      </div>

      <div class="flex justify-between text-sm">
        <span class="text-text-secondary">{{ $t('stockDetail.currentPrice') }}</span>
        <span class="font-mono font-semibold">{{ formatCurrency(stock.current_price) }}</span>
      </div>

      <div class="flex justify-between text-sm">
        <span class="text-text-secondary">{{ $t('stockDetail.totalCost') }}</span>
        <span class="font-mono font-bold text-accent">{{ formatCurrency(totalCost) }}</span>
      </div>

      <div class="flex justify-between text-sm">
        <span class="text-text-secondary">{{ $t('stockDetail.availableBalance') }}</span>
        <span class="font-mono">{{ formatCurrency(cashBalance) }}</span>
      </div>

      <div v-if="insufficientBalance" class="text-error text-sm flex items-center gap-1.5 animate-shake">
        <AlertCircle class="w-4 h-4" />
        {{ $t('stockDetail.insufficientBalance') }}
      </div>

      <button
        @click="handleBuy"
        :disabled="!canBuy || processing"
        class="w-full btn-primary py-3.5 text-base disabled:opacity-50 disabled:cursor-not-allowed"
      >
        <Loader2 v-if="processing" class="w-5 h-5 animate-spin inline mr-2" />
        {{ $t('stockDetail.buyNow') }}
      </button>
    </div>

    <!-- Sell Form -->
    <div v-else class="space-y-4">
      <div>
        <label class="text-xs text-text-secondary mb-1.5 block">{{ $t('stockDetail.quantity') }}</label>
        <input
          v-model.number="quantity"
          type="number"
          min="1"
          :max="holdingsQty"
          class="input-field text-center text-lg font-mono"
          placeholder="0"
        />
      </div>

      <div class="flex justify-between text-sm">
        <span class="text-text-secondary">{{ $t('stockDetail.currentPrice') }}</span>
        <span class="font-mono font-semibold">{{ formatCurrency(stock.current_price) }}</span>
      </div>

      <div class="flex justify-between text-sm">
        <span class="text-text-secondary">{{ $t('stockDetail.totalValue') }}</span>
        <span class="font-mono font-bold text-error">{{ formatCurrency(totalValue) }}</span>
      </div>

      <div class="flex justify-between text-sm">
        <span class="text-text-secondary">{{ $t('stockDetail.holdingsAvailable') }}</span>
        <span class="font-mono">{{ holdingsQty }} shares</span>
      </div>

      <div v-if="insufficientHoldings" class="text-error text-sm flex items-center gap-1.5 animate-shake">
        <AlertCircle class="w-4 h-4" />
        {{ $t('stockDetail.insufficientHoldings') }}
      </div>

      <button
        @click="handleSell"
        :disabled="!canSell || processing"
        class="w-full py-3.5 text-base rounded-xl font-semibold bg-error text-white hover:shadow-[0_0_30px_rgba(255,51,51,0.5)] hover:scale-105 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed active:scale-95"
      >
        <Loader2 v-if="processing" class="w-5 h-5 animate-spin inline mr-2" />
        {{ $t('stockDetail.sellNow') }}
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useToast } from 'vue-toastification'
import { usePortfolioStore } from '@/stores/portfolio'
import { useFormat } from '@/composables/useFormat'
import { AlertCircle, Loader2 } from 'lucide-vue-next'

const props = defineProps({
  stock: { type: Object, required: true },
})

const emit = defineEmits(['success'])

const toast = useToast()
const portfolioStore = usePortfolioStore()
const { formatCurrency } = useFormat()

const activeTab = ref('buy')
const quantity = ref(1)
const processing = ref(false)

const cashBalance = computed(() => portfolioStore.cashBalance)
const holdingsQty = computed(() => portfolioStore.getHoldingQty(props.stock.id))

const totalCost = computed(() => quantity.value * parseFloat(props.stock.current_price || 0))
const totalValue = computed(() => quantity.value * parseFloat(props.stock.current_price || 0))

const insufficientBalance = computed(() => totalCost.value > cashBalance.value)
const insufficientHoldings = computed(() => quantity.value > holdingsQty.value)

const canBuy = computed(() => quantity.value > 0 && !insufficientBalance.value)
const canSell = computed(() => quantity.value > 0 && !insufficientHoldings.value)

async function handleBuy() {
  processing.value = true
  try {
    await portfolioStore.buyStock(props.stock.id, quantity.value)
    toast.success('Purchase successful!')
    emit('success')
    quantity.value = 1
  } catch (err) {
    toast.error(err.message || 'Purchase failed')
  } finally {
    processing.value = false
  }
}

async function handleSell() {
  processing.value = true
  try {
    await portfolioStore.sellStock(props.stock.id, quantity.value)
    toast.success('Sale successful!')
    emit('success')
    quantity.value = 1
  } catch (err) {
    toast.error(err.message || 'Sale failed')
  } finally {
    processing.value = false
  }
}
</script>