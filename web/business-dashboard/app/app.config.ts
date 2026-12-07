export default defineAppConfig({
  // the old dashboard's phone numbers and hours
  businessHelpContact: 'registries',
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
    modal: {
      variants: {
        // the old dashboard's dialog width
        fullscreen: { false: { content: 'max-w-[720px]' } }
      }
    },
    toast: {
      slots: {
        // the old dashboard's dark notification
        close: 'text-secondary hover:text-secondary',
        root: 'rounded-sm bg-neutral ring-0',
        title: 'text-secondary'
      }
    },
    toaster: {
      slots: {
        // wide enough for a one-line message
        viewport: 'sm:w-[680px]'
      },
      variants: {
        position: {
          // raised as in the old dashboard, its right edge on the main column's (set by the dashboard page)
          'bottom-center': { viewport: 'left-auto right-(--dashboard-main-right,1rem) mb-16 translate-x-0' }
        }
      }
    },
    tooltip: {
      // shown after 100ms, not the library's 700ms
      defaultVariants: { delayDuration: 100 },
      slots: {
        // the layer's classes, wrapping at the old dashboard's width
        content: 'h-auto max-w-[250px] bg-neutral p-4 text-secondary ring-neutral',
        text: 'overflow-visible whitespace-normal'
      }
    }
  }
})
