import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { stockAPI } from '@/services/api'

export const useStocksStore = defineStore('stocks', () => {
  const stocks = ref([])
  const selectedStock = ref(null)
  const loading = ref(false)
  const error = ref(null)

  const searchQuery = ref('')
  const filterCategory = ref('all')
  const sortBy = ref('name')

  const filteredStocks = computed(() => {
    let result = [...stocks.value]

    if (searchQuery.value) {
      const q = searchQuery.value.toLowerCase()
      result = result.filter(s =>
        s.code?.toLowerCase().includes(q) ||
        s.name?.toLowerCase().includes(q)
      )
    }

    if (filterCategory.value !== 'all') {
      result = result.filter(s => s.category === filterCategory.value)
    }

    result.sort((a, b) => {
      if (sortBy.value === 'name') return (a.name || '').localeCompare(b.name || '')
      if (sortBy.value === 'price') return parseFloat(b.current_price || 0) - parseFloat(a.current_price || 0)
      if (sortBy.value === 'change') return (b.change_percent || 0) - (a.change_percent || 0)
      return 0
    })

    return result
  })

  const categories = computed(() => {
    const cats = new Set(stocks.value.map(s => s.category).filter(Boolean))
    return ['all', ...Array.from(cats)]
  })

  async function fetchStocks() {
    loading.value = true
    error.value = null
    try {
      // Your Laravel returns: [ { id, code, name, current_price, description, category, change_percent } ]
      const data = await stockAPI.getAll()
      stocks.value = Array.isArray(data) ? data : (data.data || [])
    } catch (err) {
      error.value = err.message
      // Fallback mock data for development
      stocks.value = [
        { id: 1, code: 'CBE', name: 'Commercial Bank of Ethiopia', current_price: '450.00', change_percent: 2.5, category: 'Banking', description: 'Largest bank in Ethiopia' },
        { id: 2, code: 'ETHIO', name: 'Ethiopian Airlines', current_price: '890.00', change_percent: -1.2, category: 'Aviation', description: 'Flag carrier airline' },
        { id: 3, code: 'DASHEN', name: 'Dashen Bank', current_price: '320.00', change_percent: 0.8, category: 'Banking', description: 'Private commercial bank' },
        { id: 4, code: 'AWASH', name: 'Awash Bank', current_price: '280.00', change_percent: 1.5, category: 'Banking', description: 'Leading private bank' },
        { id: 5, code: 'ETH-TEL', name: 'Ethio Telecom', current_price: '650.00', change_percent: 3.2, category: 'Technology', description: 'Telecommunications provider' },
        { id: 6, code: 'MOPCO', name: 'MOPCO', current_price: '150.00', change_percent: -0.5, category: 'Manufacturing', description: 'Manufacturing company' },
      ]
    } finally {
      loading.value = false
    }
  }

  async function fetchStockDetail(id) {
    loading.value = true
    try {
      selectedStock.value = await stockAPI.getById(id)
    } catch (err) {
      selectedStock.value = stocks.value.find(s => s.id === Number(id)) || stocks.value[0]
    } finally {
      loading.value = false
    }
  }

  // Watchlist using localStorage (no API dependency)
  function getWatchlist() {
    const stored = localStorage.getItem('watchlist')
    return stored ? JSON.parse(stored) : []
  }

  function isInWatchlist(stockId) {
    return getWatchlist().includes(Number(stockId))
  }

  function toggleWatchlist(stockId) {
    const list = getWatchlist()
    const id = Number(stockId)
    const idx = list.indexOf(id)
    if (idx >= 0) {
      list.splice(idx, 1)
    } else {
      list.push(id)
    }
    localStorage.setItem('watchlist', JSON.stringify(list))
    return idx < 0 // returns true if added
  }

  return {
    stocks,
    selectedStock,
    loading,
    error,
    searchQuery,
    filterCategory,
    sortBy,
    filteredStocks,
    categories,
    fetchStocks,
    fetchStockDetail,
    getWatchlist,
    isInWatchlist,
    toggleWatchlist,
  }
})