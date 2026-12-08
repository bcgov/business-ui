type BusinessHelpContactNumbers = 'maximus' | 'registries'

declare module 'nuxt/schema' {
  interface AppConfigInput {
    /** Phone numbers and hours shown by BusinessHelpContact */
    businessHelpContact?: BusinessHelpContactNumbers
  }

  interface AppConfig {
    businessHelpContact: BusinessHelpContactNumbers
  }
}

export {}
