<template>
  <div class="w-full">
    <apexchart
      v-if="series.length"
      type="donut"
      :options="chartOptions"
      :series="series"
      :height="height"
    />
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  data: { type: Array, required: true },
  height: { type: Number, default: 350 },
  labels: { type: Array, default: () => [] },
})

const series = computed(() => props.data)

const chartOptions = computed(() => ({
  chart: {
    type: 'donut',
    background: 'transparent',
    fontFamily: 'Inter, sans-serif',
  },
  theme: { mode: 'dark' },
  colors: ['#00d4ff', '#00ff00', '#ffaa00', '#ff3333', '#a855f7', '#22d3ee', '#f472b6'],
  labels: props.labels,
  plotOptions: {
    pie: {
      donut: {
        size: '65%',
        labels: {
          show: true,
          total: {
            show: true,
            label: 'Total',
            color: '#a0a0a0',
            formatter: (w) => {
              const total = w.globals.seriesTotals.reduce((a, b) => a + b, 0)
              return `ETB ${total.toLocaleString()}`
            },
          },
        },
      },
    },
  },
  stroke: { show: true, colors: ['#0a0a0a'], width: 2 },
  legend: {
    position: 'bottom',
    labels: { colors: '#a0a0a0' },
    fontSize: '12px',
  },
  tooltip: {
    theme: 'dark',
    y: { formatter: (val) => `ETB ${val?.toLocaleString() || 0}` },
  },
  dataLabels: { enabled: false },
}))
</script>