import { createGtm } from '@gtm-support/vue-gtm'

export default defineNuxtPlugin((nuxtApp) => {
  const { gtmId, playwright } = useRuntimeConfig().public
  if (!gtmId || playwright) {
    return
  }
  nuxtApp.vueApp.use(createGtm({ defer: true, id: gtmId }))
})
