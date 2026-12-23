---
"@sbc-connect/nuxt-business-base": patch
---

Modals grow with their button row on desktop
- `app.config.ts` `ui.modal`: from 640px up a modal is as wide as its button row needs on one line, from the default 512px up to 720px; text never widens it. Reaches every modal an app opens, the connect `baseModal` / `errorModal` included (their centred `flex-wrap` button row stops wrapping).
