<template>
  <div class="flex flex-col items-center justify-center py-16 text-center">
    <div class="w-16 h-16 rounded-2xl bg-surface border border-white/5 flex items-center justify-center mb-4">
      <component :is="icon" class="w-8 h-8 text-text-secondary" />
    </div>
    <h3 class="text-lg font-semibold text-text-primary mb-1">{{ title }}</h3>
    <p class="text-sm text-text-secondary max-w-sm">{{ description }}</p>
    <slot />
  </div>
</template>

<script setup>
defineProps({
  icon: { type: Object, required: true },
  title: { type: String, required: true },
  description: { type: String, required: true },
})
</script>