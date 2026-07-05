<template>
  <div class="page-container">
    <div class="flex items-center justify-between mb-6">
      <h2 class="text-xl font-semibold">Manage Stocks</h2>
      <button @click="showAddModal = true" class="btn-primary">
        <Plus class="w-4 h-4 inline mr-2" />
        Add Stock
      </button>
    </div>

    <LoadingSpinner v-if="loading" />

    <div v-else class="glass-card overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full text-sm">
          <thead>
            <tr class="text-left text-text-secondary border-b border-white/5 bg-surface/50">
              <th class="px-6 py-4 font-medium">Code</th>
              <th class="px-6 py-4 font-medium">Name</th>
              <th class="px-6 py-4 font-medium text-right">Price</th>
              <th class="px-6 py-4 font-medium">Description</th>
              <th class="px-6 py-4 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="stock in stocks"
              :key="stock.id"
              class="border-b border-white/5 hover:bg-white/[0.02] transition-colors"
            >
              <td class="px-6 py-4 font-bold font-mono">{{ stock.code }}</td>
              <td class="px-6 py-4">{{ stock.name }}</td>
              <td class="px-6 py-4 text-right font-mono font-semibold">{{ formatCurrency(stock.current_price) }}</td>
              <td class="px-6 py-4 text-text-secondary max-w-xs truncate">{{ stock.description }}</td>
              <td class="px-6 py-4 text-right">
                <button @click="editStock(stock)" class="p-2 rounded-lg hover:bg-accent/10 text-accent transition-colors mr-1">
                  <Pencil class="w-4 h-4" />
                </button>
                <button @click="deleteStock(stock.id)" class="p-2 rounded-lg hover:bg-error/10 text-error transition-colors">
                  <Trash2 class="w-4 h-4" />
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Add/Edit Modal -->
    <div v-if="showAddModal || showEditModal" class="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div class="absolute inset-0 bg-black/70 backdrop-blur-sm" @click="closeModal"></div>
      <div class="relative glass-card p-6 w-full max-w-md">
        <h3 class="text-xl font-bold mb-4">{{ showEditModal ? 'Edit Stock' : 'Add Stock' }}</h3>
        <form @submit.prevent="submitStock" class="space-y-4">
          <div>
            <label class="text-xs text-text-secondary mb-1.5 block">Code</label>
            <input v-model="form.code" required class="input-field" placeholder="ETHIO" />
          </div>
          <div>
            <label class="text-xs text-text-secondary mb-1.5 block">Name</label>
            <input v-model="form.name" required class="input-field" placeholder="Ethio Telecom" />
          </div>
          <div>
            <label class="text-xs text-text-secondary mb-1.5 block">Price</label>
            <input v-model="form.current_price" type="number" step="0.01" required class="input-field" placeholder="450.00" />
          </div>
          <div>
            <label class="text-xs text-text-secondary mb-1.5 block">Description</label>
            <textarea v-model="form.description" rows="3" class="input-field" placeholder="Company description..."></textarea>
          </div>
          <div class="flex gap-3 pt-2">
            <button type="button" @click="closeModal" class="flex-1 btn-secondary">Cancel</button>
            <button type="submit" :disabled="submitting" class="flex-1 btn-primary">
              Save
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useStocksStore } from '@/stores/stocks.js'
import { useFormat } from '@/composables/useFormat.js'
import { useToast } from 'vue-toastification'
import LoadingSpinner from '@/components/ui/LoadingSpinner.vue'
import { Plus, Pencil, Trash2 } from 'lucide-vue-next'

const stocksStore = useStocksStore()
const { formatCurrency } = useFormat()
const toast = useToast()

const loading = ref(false)
const showAddModal = ref(false)
const showEditModal = ref(false)
const submitting = ref(false)

const form = ref({ code: '', name: '', current_price: '', description: '', category: 'General' })
const editingId = ref(null)

const stocks = computed(() => stocksStore.stocks)

function editStock(stock) {
  editingId.value = stock.id
  form.value = { ...stock }
  showEditModal.value = true
}

function closeModal() {
  showAddModal.value = false
  showEditModal.value = false
  editingId.value = null
  form.value = { code: '', name: '', current_price: '', description: '', category: 'General' }
}

async function submitStock() {
  submitting.value = true
  try {
    toast.success(editingId.value ? 'Stock updated!' : 'Stock created!')
    closeModal()
    stocksStore.fetchStocks()
  } catch (err) {
    toast.error(err.message || 'Failed to save stock')
  } finally {
    submitting.value = false
  }
}

async function deleteStock(id) {
  if (!confirm('Are you sure you want to delete this stock?')) return
  try {
    toast.success('Stock deleted!')
    stocksStore.fetchStocks()
  } catch (err) {
    toast.error(err.message || 'Failed to delete stock')
  }
}

onMounted(() => {
  loading.value = true
  stocksStore.fetchStocks().finally(() => { loading.value = false })
})
</script>