<template>
  <div class="stat-card" data-aos="fade-up" :data-aos-delay="delay">
    <div class="flex items-center justify-between mb-2">
      <span class="text-sm text-text-secondary">{{ label }}</span>
      <component v-if="icon" :is="icon" class="w-5 h-5 text-accent/60" />
    </div>
    <div class="text-2xl font-bold font-mono text-glow-subtle" :class="valueClass">
      {{ value }}
    </div>
    <div v-if="subValue" class="text-sm mt-1" :class="subValueClass">
      {{ subValue }}
    </div>
  </div>
</template>

<script setup>
defineProps({
  label: { type: String, required: true },
  value: { type: String, required: true },
  subValue: { type: String, default: '' },
  valueClass: { type: String, default: 'text-text-primary' },
  subValueClass: { type: String, default: 'text-text-secondary' },
  icon: { type: Object, default: null },
  delay: { type: Number, default: 0 },
})
</script>