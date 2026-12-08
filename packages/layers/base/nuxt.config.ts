// https://nuxt.com/docs/api/configuration/nuxt-config
import { createResolver } from 'nuxt/kit'

const { resolve } = createResolver(import.meta.url)
export default defineNuxtConfig({
  ssr: false,

  devtools: { enabled: false },

  compatibilityDate: '2025-08-25',

  imports: {
    dirs: ['interfaces', 'types', 'enums', 'stores', 'services'],
    presets: [
      {
        from: 'es-toolkit',
        imports: ['cloneDeep']
      }
    ]
  },

  typescript: {
    includeWorkspace: true // required for ts to recognize autoimports in test files
  },

  extends: [
    '@sbc-connect/nuxt-pay'
  ],

  modules: ['@pinia/colada-nuxt'],

  // For more details on i18n in layers: https://i18n.nuxtjs.org/docs/guide/layers
  // For more details on config: https://i18n.nuxtjs.org/docs/api/options
  i18n: {
    langDir: 'locales',
    locales: [
      {
        name: 'English',
        code: 'en-CA',
        language: 'en-CA',
        dir: 'ltr',
        file: 'en-CA.ts'
      },
      {
        name: 'Français',
        code: 'fr-CA',
        language: 'fr-CA',
        dir: 'ltr',
        file: 'fr-CA.ts'
      }
    ]
  },

  icon: {
    clientBundle: {
      icons: []
    },
    // design system icons that have no mdi equivalent - used as `i-bcreg-<file-name>`
    customCollections: [
      {
        prefix: 'bcreg',
        dir: resolve('./app/assets/icons')
      }
    ]
  },

  alias: {
    '#business': resolve('./'),
    '#test-mocks': resolve('./tests/mocks'),
    '#e2e-utils': resolve('./tests/e2e/test-utils')
  },

  runtimeConfig: {
    public: {
      businessApiUrl: '',
      businessApiVersion: '',
      businessDashboardUrl: '',
      brdUrl: '',
      businessEditUrl: '',
      docApiUrl: '',
      docApiVersion: '',
      docApiKey: '',
      documentsUiUrl: '',
      environmentHeader: '',
      noticeOfWithdrawalFormUrl: '',
      preExistingCompanyProvisions: ''
    }
  }
})
