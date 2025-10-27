// https://nuxt.com/docs/api/configuration/nuxt-config
import tailwindcss from "@tailwindcss/vite";
import Aura from '@primeuix/themes/aura';


export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  css: ['~/assets/css/main.css'],
  vite: {
    plugins: [
      tailwindcss(),
    ],
  },
    modules: [
        '@primevue/nuxt-module','@nuxtjs/supabase'
    ],
    primevue: {
      options: {
            theme: {
                preset: Aura
            }
        },
      usePrimeVue: true,
      autoImport: true
    },
    supabase: {
      redirect: true
    },

  app: {
    head: {
      title: 'GamifiedTask',
      link: [
        { rel: 'icon', type: 'image/png', href: '/logo.png' }
      ],
      meta: [
        { name: 'description', content: 'Gamified daily task tracker with rewards and wallet system' }
      ]
    }
  }
})
