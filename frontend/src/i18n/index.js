import { createI18n } from 'vue-i18n'
import en from './locales/en.json'
import am from './locales/am.json'

const savedLang = localStorage.getItem('lang') || 'en'

const i18n = createI18n({
  legacy: false,
  locale: savedLang,
  fallbackLocale: 'en',
  messages: { en, am },
})

export default i18n