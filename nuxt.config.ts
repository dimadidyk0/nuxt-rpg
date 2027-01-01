// https://nuxt.com/docs/api/configuration/nuxt-config
const baseURL = process.env.NUXT_APP_BASE_URL || '/'
const siteUrl = process.env.NUXT_PUBLIC_SITE_URL || ''

const title = 'Nuxt RPG — pixel dungeon crawler'
const description =
  'A browser RPG built with Nuxt 4 and Pinia: descend the dungeon, fight monsters and bosses, pick perks, train at camp and spend gold in the shop.'
const ogImage = `${siteUrl}${baseURL}og-image.png`

export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  app: {
    baseURL,
    head: {
      title,
      htmlAttrs: { lang: 'en' },
      meta: [
        { name: 'description', content: description },
        { name: 'theme-color', content: '#2c1e31' },
        { property: 'og:type', content: 'website' },
        { property: 'og:title', content: title },
        { property: 'og:description', content: description },
        { property: 'og:image', content: ogImage },
        ...(siteUrl ? [{ property: 'og:url', content: `${siteUrl}${baseURL}` }] : []),
        { name: 'twitter:card', content: 'summary_large_image' },
        { name: 'twitter:title', content: title },
        { name: 'twitter:description', content: description },
        { name: 'twitter:image', content: ogImage }
      ],
      link: [{ rel: 'icon', type: 'image/png', href: `${baseURL}favicon.png` }]
    }
  },
  image: {
    provider: 'static',
    providers: {
      static: { provider: '~/providers/static.ts' }
    }
  },
  modules: [
    '@nuxt/eslint',
    '@nuxt/image',
    '@nuxt/test-utils',
    '@pinia/nuxt',
    '@pinia/colada-nuxt',
    'pinia-plugin-persistedstate/nuxt'
  ],
  components: [{ path: '~/components', extensions: ['.vue'] }],
  css: ['~/assets/css/reset.css', '~/assets/css/variables.css', '~/assets/css/index.css']
})
