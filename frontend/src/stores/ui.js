import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useUIStore = defineStore('ui', () => {
  const sidebarOpen = ref(false)
  const language = ref(localStorage.getItem('lang') || 'en')
  const toast = ref(null)

  function toggleSidebar() {
    sidebarOpen.value = !sidebarOpen.value
  }

  function setLanguage(lang) {
    language.value = lang
    localStorage.setItem('lang', lang)
  }

  return {
    sidebarOpen,
    language,
    toast,
    toggleSidebar,
    setLanguage,
  }
})