<template>
  <div class="w-full">
    <apexchart
      v-if="series.length"
      type="area"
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
  color: { type: String, default: '#00d4ff' },
  title: { type: String, default: '' },
})

const series = computed(() => [{
  name: props.title || 'Value',
  data: props.data.map(d => d.price || d.value || d),
}])

const chartOptions = computed(() => ({
  chart: {
    type: 'area',
    toolbar: { show: false },
    background: 'transparent',
    fontFamily: 'Inter, sans-serif',
  },
  theme: { mode: 'dark' },
  colors: [props.color],
  fill: {
    type: 'gradient',
    gradient: {
      shadeIntensity: 1,
      opacityFrom: 0.4,
      opacityTo: 0.05,
      stops: [0, 100],
    },
  },
  stroke: { curve: 'smooth', width: 2 },
  grid: {
    borderColor: 'rgba(255,255,255,0.05)',
    strokeDashArray: 4,
  },
  xaxis: {
    categories: props.data.map(d => d.date || d.label || ''),
    labels: { style: { colors: '#a0a0a0', fontSize: '11px' } },
    axisBorder: { show: false },
    axisTicks: { show: false },
  },
  yaxis: {
    labels: {
      style: { colors: '#a0a0a0', fontSize: '11px' },
      formatter: (val) => `ETB ${val?.toLocaleString() || 0}`,
    },
  },
  tooltip: {
    theme: 'dark',
    style: { fontSize: '13px' },
    y: { formatter: (val) => `ETB ${val?.toLocaleString() || 0}` },
  },
  dataLabels: { enabled: false },
}))
</script>