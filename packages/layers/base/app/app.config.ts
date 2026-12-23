/* eslint-disable max-len */
// NB: Outline styles changed recently, may need to update here
// https://github.com/nuxt/ui/pull/6576
export default defineAppConfig({
  businessHelpContact: 'registries',
  ui: {
    badge: {
      variants: {
        size: {
          md: {
            base: 'text-sm px-2.5 py-0'
          }
        }
      }
    },
    checkbox: {
      slots: {
        root: 'items-start group',
        base: 'size-[18px]! ring-2! ring-neutral aria-invalid:ring-error!',
        container: 'items-start h-auto pt-1',
        label: 'text-base group-has-[button[aria-invalid=true]]:text-error'
      },
      compoundVariants: [
        {
          color: 'primary',
          variant: 'card',
          class: {
            root: 'hover:bg-shade! border-line-muted! has-data-[state=checked]:bg-shade cursor-pointer has-focus-visible:outline-0! has-focus-visible:border-line-muted!',
            base: 'focus-visible:outline-primary! focus-visible:outline-2! focus-visible:outline-offset-2! focus-visible:outline-solid! focus:outline-none'
          }
        },
        {
          color: 'primary',
          variant: 'list',
          indicator: ['start', 'end'],
          class: {
            base: 'outline-primary outline-offset-2 focus-visible:outline-2'
          }
        }
      ]
    },
    modal: {
      variants: {
        // desktop: as wide as its one-line button row needs, from the default width (512px) up to 720px
        fullscreen: {
          false: {
            content: 'sm:w-min sm:min-w-lg sm:max-w-[min(720px,calc(100vw-2rem))] sm:[&_.flex-wrap.justify-center]:flex-nowrap'
          }
        }
      }
    },
    radioGroup: {
      slots: {
        base: 'ring-2 ring-neutral'
      },
      variants: {
        variant: {
          card: {
            item: 'border-line-muted!'
          }
        },
        size: {
          bcGov: {
            fieldset: 'gap-y-1',
            legend: 'text-sm',
            base: 'size-4',
            item: 'text-sm',
            container: 'h-5',
            indicator: 'after:size-1.5'
          }
        }
      },
      compoundVariants: [
        {
          color: 'primary',
          variant: ['card', 'table'],
          class: {
            item: 'p-4 has-data-[state=checked]:bg-white hover:bg-shade! hover:has-data-[state=checked]:bg-white! has-data-[state=checked]:border-primary! has-focus-visible:outline-none!',
            base: 'focus-visible:outline-primary! focus-visible:outline-2! focus-visible:outline-offset-2! focus-visible:outline-solid!'
          }
        },
        {
          color: 'primary',
          variant: 'list',
          class: {
            base: 'focus-visible:outline-primary! focus-visible:outline-2! focus-visible:outline-offset-2! focus-visible:outline-solid!'
          }
        }
      ]
    }
  }
})
