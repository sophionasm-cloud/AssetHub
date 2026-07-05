export function useFormat() {
  function formatCurrency(value) {
    if (value === undefined || value === null) return 'ETB 0.00'
    return `ETB ${Number(value).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
  }

  function formatNumber(value, decimals = 2) {
    if (value === undefined || value === null) return '0'
    return Number(value).toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })
  }

  function formatPercent(value) {
    if (value === undefined || value === null) return '0.00%'
    const sign = value >= 0 ? '+' : ''
    return `${sign}${Number(value).toFixed(2)}%`
  }

  function formatDate(dateStr) {
    if (!dateStr) return '-'
    return new Date(dateStr).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    })
  }

  function formatDateTime(dateStr) {
    if (!dateStr) return '-'
    return new Date(dateStr).toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  return {
    formatCurrency,
    formatNumber,
    formatPercent,
    formatDate,
    formatDateTime,
  }
}