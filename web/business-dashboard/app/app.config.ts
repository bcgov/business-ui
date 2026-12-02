export default defineAppConfig({
  connect: {
    header: {
      localeSelect: false
    }
  },
  ui: {
    dropdownMenu: {
      slots: {
        // the layer's classes, with the height capped to the space left in the window so long menus scroll
        content: 'max-h-(--reka-dropdown-menu-content-available-height) min-w-32 rounded-sm shadow-lg'
      }
    },
    tooltip: {
      slots: {
        // the layer's classes, wrapping at the old dashboard's width
        content: 'h-auto max-w-[250px] bg-neutral p-4 text-secondary ring-neutral',
        text: 'overflow-visible whitespace-normal'
      }
    }
  }
})
