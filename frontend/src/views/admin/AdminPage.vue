<template>
  <div class="page-container">
    <div class="mb-8">
      <h1 class="text-3xl font-bold text-white mb-2">Admin Panel</h1>
      <p class="text-text-secondary">Manage stocks and prices</p>
    </div>

    <!-- Admin Tabs -->
    <div class="flex gap-2 mb-6">
      <router-link
        to="/admin/manage-stocks"
        class="px-5 py-2.5 rounded-xl text-sm font-semibold transition-all"
        :class="route.path === '/admin/manage-stocks' ? 'bg-accent text-black shadow-glow' : 'bg-surface text-text-secondary hover:text-text-primary'"
      >
        <Database class="w-4 h-4 inline mr-2" />
        Manage Stocks
      </router-link>
      <router-link
        to="/admin/manage-prices"
        class="px-5 py-2.5 rounded-xl text-sm font-semibold transition-all"
        :class="route.path === '/admin/manage-prices' ? 'bg-accent text-black shadow-glow' : 'bg-surface text-text-secondary hover:text-text-primary'"
      >
        <DollarSign class="w-4 h-4 inline mr-2" />
        Manage Prices
      </router-link>
    </div>

    <div class="text-text-secondary text-center py-12">
      Select a tab above to manage stocks or prices.
    </div>
  </div>
</template>

<script setup>
import { useRoute } from 'vue-router'
import { Database, DollarSign } from 'lucide-vue-next'

const route = useRoute()
</script>