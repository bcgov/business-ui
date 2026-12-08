---
"@sbc-connect/nuxt-business-base": patch
---

`BusinessHelpContact` now shows the BC Registries staff numbers and hours
- Default changed: Toll Free 1-877-526-1526, Victoria Office 250-387-7848, Monday to Friday 9:00am - 4:00pm (was 1-877-370-1033, 1-250-370-1033, 8:30am - 4:30pm). Every app using the component shows the new numbers.
- The toll free label now reads "Canada and U.S. Toll Free:".
- New app config key `businessHelpContact`: `'registries'` (default) or `'maximus'` for the previous numbers and hours, kept as translations under `contactInfo.maximus`. The email is the same for both.
