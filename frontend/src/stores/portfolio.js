import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { portfolioAPI } from '@/services/api'

export const usePortfolioStore = defineStore('portfolio', () => {
  // ── Raw data from your Laravel API ──
  const portfolio = ref(null)        // GET /api/portfolio → { id, user_id, balance, total_value, ... }
  const holdings = ref([])           // GET /api/portfolio/holdings → [ { id, portfolio_id, stock_id, quantity, purchase_price, stock: {...} } ]
  const transactions = ref([])       // GET /api/portfolio/transactions → [ { id, portfolio_id, stock_id, type, quantity, price_per_unit, total_cost, stock: {...} } ]
  const loading = ref(false)

  // ── Computed stats ──
  const cashBalance = computed(() => parseFloat(portfolio.value?.balance || 0))
  const totalValue = computed(() => parseFloat(portfolio.value?.total_value || 0))

  const totalInvested = computed(() => {
    return holdings.value.reduce((sum, h) => {
      return sum + (parseFloat(h.purchase_price || 0) * (h.quantity || 0))
    }, 0)
  })

  const totalGainLoss = computed(() => {
    return totalValue.value - cashBalance.value - totalInvested.value
  })

  const totalGainLossPercent = computed(() => {
    if (totalInvested.value === 0) return 0
    return (totalGainLoss.value / totalInvested.value) * 100
  })

  const numHoldings = computed(() => holdings.value.length)

  // ── API Methods ──

  /** GET /api/portfolio */
  async function fetchPortfolio() {
    loading.value = true
    try {
      portfolio.value = await portfolioAPI.getPortfolio()
    } catch (err) {
      console.error('fetchPortfolio error:', err)
      // Mock fallback for development
      portfolio.value = { id: 1, user_id: 1, balance: 5670.50, total_value: 15320.75 }
    } finally {
      loading.value = false
    }
  }

  /** GET /api/portfolio/holdings */
  async function fetchHoldings() {
    loading.value = true
    try {
      const data = await portfolioAPI.getHoldings()
      holdings.value = Array.isArray(data) ? data : []
    } catch (err) {
      console.error('fetchHoldings error:', err)
      // Mock fallback
      holdings.value = [
        { id: 1, portfolio_id: 1, stock_id: 1, quantity: 10, purchase_price: '420.00', stock: { id: 1, code: 'CBE', name: 'Commercial Bank', current_price: '450.00' } },
        { id: 2, portfolio_id: 1, stock_id: 2, quantity: 20, purchase_price: '850.00', stock: { id: 2, code: 'ETHIO', name: 'Ethiopian Airlines', current_price: '890.00' } },
      ]
    } finally {
      loading.value = false
    }
  }

  /** GET /api/portfolio/transactions */
  async function fetchTransactions() {
    try {
      const data = await portfolioAPI.getTransactions()
      transactions.value = Array.isArray(data) ? data : []
    } catch (err) {
      console.error('fetchTransactions error:', err)
      // Mock fallback
      transactions.value = [
        { id: 1, portfolio_id: 1, stock_id: 1, type: 'buy', quantity: 10, price_per_unit: '450.00', total_cost: '4500.00', created_at: '2026-07-04T12:20:00.000000Z', stock: { id: 1, code: 'ETHIO', name: 'Ethio Telecom', current_price: '450.00' } },
        { id: 2, portfolio_id: 1, stock_id: 2, type: 'buy', quantity: 5, price_per_unit: '850.00', total_cost: '4250.00', created_at: '2026-07-03T10:15:00.000000Z', stock: { id: 2, code: 'CBE', name: 'Commercial Bank', current_price: '450.00' } },
      ]
    }
  }

  /** POST /api/portfolio/buy — { stock_id, quantity } */
  async function buyStock(stockId, quantity) {
    const result = await portfolioAPI.buy({ stock_id: stockId, quantity })
    // Refresh after buy
    await fetchPortfolio()
    await fetchHoldings()
    return result
  }

  /** POST /api/portfolio/sell — { stock_id, quantity } */
  async function sellStock(stockId, quantity) {
    const result = await portfolioAPI.sell({ stock_id: stockId, quantity })
    // Refresh after sell
    await fetchPortfolio()
    await fetchHoldings()
    return result
  }

  /** Get holding quantity for a specific stock */
  function getHoldingQty(stockId) {
    const holding = holdings.value.find(h => h.stock_id === Number(stockId))
    return holding?.quantity || 0
  }

  /** Get total portfolio data in one call */
  async function fetchAllPortfolioData() {
    await Promise.all([
      fetchPortfolio(),
      fetchHoldings(),
      fetchTransactions(),
    ])
  }

  return {
    portfolio,
    holdings,
    transactions,
    loading,
    cashBalance,
    totalValue,
    totalInvested,
    totalGainLoss,
    totalGainLossPercent,
    numHoldings,
    fetchPortfolio,
    fetchHoldings,
    fetchTransactions,
    buyStock,
    sellStock,
    getHoldingQty,
    fetchAllPortfolioData,
  }
})