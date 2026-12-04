---
"@sbc-connect/nuxt-business-base": patch
---

`FormCourtOrderPoaFullFiling`: changing the details, the files or the "Add supporting documents" checkbox only revalidates fields already showing an error (it raised the details and document errors whenever any error was showing); changing the Plan of Arrangement checkbox no longer clears the section's errors.
