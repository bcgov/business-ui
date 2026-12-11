import { createGtm } from '@gtm-support/vue-gtm'

export default defineNuxtPlugin((nuxtApp) => {
  const { gtmId, playwright } = useRuntimeConfig().public
  // blank: deployments set a whitespace placeholder when there is no id
  const id = String(gtmId ?? '').trim()
  if (!id || playwright) {
    return
  }
  nuxtApp.vueApp.use(createGtm({ defer: true, id }))
})
