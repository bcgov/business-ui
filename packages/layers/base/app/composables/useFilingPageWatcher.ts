interface StepOverride {
  leftStacked?: boolean
  rightStacked?: boolean
  saveFiling?: ConnectButton | null
  cancelFiling?: ConnectButton | null
  submitFiling?: ConnectButton | null
  backButton?: ConnectButton | null
}

type InitSubTypeFiling<T> = (businessId: string, filingSubType?: T, draftId?: string) => Promise<void>
type InitFiling = (businessId: string, draftId?: string) => Promise<void>

interface FilingPageWatcherOptions<T> {
  store: { init: InitSubTypeFiling<T> | InitFiling }
  businessId: string
  filingType: FilingType
  filingSubType?: T
  draftId?: string
  filedByStaff?: MaybeRefOrGetter<boolean | undefined>
  saveFiling: ConnectButton | null
  cancelFiling: ConnectButton | null
  submitFiling?: ConnectButton | null
  backButton?: ConnectButton | null
  viewOnlyBackButton?: ConnectButton
  steps?: StepOverride[] // pass array of objects to use steps - object can be empty
  breadcrumbs: Ref<ConnectBreadcrumb[]>
  setOnBeforeSessionExpired: () => Promise<void>
  buttonLayout?: 'bottomDefault' | 'stackedDefault'
}

export function useFilingPageWatcher<T>(options: FilingPageWatcherOptions<T>) {
  const { t } = useNuxtApp().$i18n
  const accountStore = useConnectAccountStore()
  const { buttonControl, setButtonControl } = useConnectButtonControl()
  const feeStore = useConnectFeeStore()
  const viewOnly = useFilingViewMode(
    options.filedByStaff,
    () => !!options.draftId,
    options.filingType
  )
  const maxSteps = options.steps?.length || 1
  const _currentStep = ref(1)
  const currentStep = computed({
    get: () => toValue(viewOnly) ? maxSteps : _currentStep.value,
    set: (val: number) => {
      let next = Math.round(val)
      if (toValue(viewOnly)) {
        next = maxSteps
      }
      // normalize current step to be between 1 and max steps
      if (next < 1) {
        next = 1
      } else if (next > maxSteps) {
        next = maxSteps
      }

      if (_currentStep.value !== next) {
        _currentStep.value = next
      }
    }
  })

  function nextStep() {
    if (toValue(viewOnly)) {
      return
    }
    _currentStep.value++
    document.querySelector('main')?.scrollIntoView({
      behavior: 'smooth',
      block: 'start'
    })
  }
  function previousStep() {
    if (toValue(viewOnly)) {
      return
    }
    _currentStep.value--
    document.querySelector('main')?.scrollIntoView({
      behavior: 'smooth',
      block: 'start'
    })
  }

  /** The default submit label: 'File and Pay' when the filing has a charge, otherwise 'File Now'. */
  const submitLabel = () => feeStore.total > 0 ? t('label.fileAndPay') : t('label.fileNow')
  /** A page or step label replaces the default. */
  const hasCustomSubmitLabel = () =>
    !!(options.submitFiling?.label || options.steps?.[currentStep.value - 1]?.submitFiling?.label)

  // the fee total changes after the buttons are set (fees load after init, staff can waive them): refresh
  // the submit label in place - rebuilding the button control would clear the button alerts
  watch(() => feeStore.total, () => {
    if (toValue(viewOnly) || hasCustomSubmitLabel()) {
      return
    }
    // the primary button is always last in the right group, and `submit` typed only on the last step
    const primary = buttonControl.value.rightGroup?.buttons?.at(-1)
    if (primary?.type === 'submit') {
      primary.label = submitLabel()
    }
  })

  function updateButtonControl() {
    if (toValue(viewOnly)) {
      setButtonControl({
        leftGroup: {
          stacked: false,
          buttons: options.viewOnlyBackButton
            ? [{
              label: t('label.back'),
              variant: 'outline',
              icon: 'i-mdi-chevron-left',
              ...options.viewOnlyBackButton
            }]
            : []
        },
        rightGroup: { stacked: false, buttons: [] }
      })
      return
    }

    const isMultiStep = !!options.steps && options.steps.length > 0
    const stepIndex = currentStep.value - 1
    const isFirstStep = currentStep.value === 1
    const isLastStep = !isMultiStep || currentStep.value === (options.steps?.length || 1)

    const step = options.steps?.[stepIndex] ?? {}

    // button defaults with main override and step override
    const buttons: Partial<Record<'back' | 'cancel' | 'save' | 'primary', ConnectButton>> = {
      ...((options.backButton !== null && step?.backButton !== null) && {
        back: {
          label: t('label.back'),
          variant: 'outline' as const,
          icon: 'i-mdi-chevron-left',
          onClick: previousStep,
          ...options.backButton,
          ...(step?.backButton || {})
        }
      }),
      ...((options.cancelFiling !== null && step?.cancelFiling !== null) && {
        cancel: {
          label: t('label.cancel'),
          variant: 'outline' as const,
          ...options.cancelFiling,
          ...(step?.cancelFiling || {})
        }
      }),
      ...((options.saveFiling !== null && step?.saveFiling !== null) && {
        save: {
          label: t('label.saveResumeLater'),
          variant: 'outline' as const,
          ...options.saveFiling,
          ...(step?.saveFiling || {})
        }
      }),
      ...((options.submitFiling !== null && step?.submitFiling !== null) && {
        primary: {
          label: isLastStep ? submitLabel() : t('label.next'),
          trailingIcon: 'i-mdi-chevron-right',
          type: isLastStep ? 'submit' : 'button',
          onClick: !isLastStep ? () => { nextStep() } : undefined,
          ...options.submitFiling,
          ...(step?.submitFiling || {})
        }
      })
    }

    // predefined button group order/grouping
    const buttonLayouts = {
      stackedDefault: {
        left: [buttons.back, buttons.cancel],
        right: [buttons.save, buttons.primary]
      },
      bottomDefault: {
        left: [buttons.back, buttons.save],
        right: [buttons.cancel, buttons.primary]
      }
    }

    const layout = buttonLayouts[options.buttonLayout || 'bottomDefault']

    function getGroupButtons(btns: (ConnectButton | null | undefined)[]) {
      // remove back button if not multi step or if its the first step
      return btns.filter((btn): btn is ConnectButton => {
        if (!btn) {
          return false
        }
        if (btn === buttons.back) {
          return isMultiStep && !isFirstStep
        }
        return true
      })
    }

    setButtonControl({
      leftGroup: {
        stacked: step?.leftStacked || false,
        buttons: getGroupButtons(layout.left)
      },
      rightGroup: {
        stacked: step?.rightStacked || false,
        buttons: getGroupButtons(layout.right)
      }
    })
  }

  watch(
    [() => accountStore.currentAccount.id, currentStep, () => toValue(viewOnly)],
    async ([newAccountId, _newStep], [oldAccountId, _oldStep]) => {
      // prevent race condition of filing being submitted prematurely when moving to last step
      await new Promise(resolve => setTimeout(resolve, 1))
      // always update button control when step changes
      updateButtonControl()

      // trigger full page init only when account changes
      if (newAccountId !== oldAccountId) {
        setOnBeforeSessionExpired(async () => {
          await options.setOnBeforeSessionExpired()
        })

        if (options.filingSubType) {
          const initFn = options.store.init as InitSubTypeFiling<T>
          await initFn(options.businessId, options.filingSubType, options.draftId)
        } else {
          const initFn = options.store.init as InitFiling
          await initFn(options.businessId, options.draftId)
        }

        setBreadcrumbs(options.breadcrumbs.value)
      }
    },
    { immediate: true }
  )

  return {
    currentStep,
    nextStep,
    previousStep,
    viewOnly
  }
}
