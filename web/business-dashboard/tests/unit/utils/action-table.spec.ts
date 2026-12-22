// @vitest-environment node
import { describe, expect, it } from 'vitest'

const allow: ActionContext = { isAuthorized: () => true, isFlagOn: () => true, isLegalTypeListed: () => true }
const voluntary = [{ name: 'dissolution', type: 'voluntary' }]

describe('action table', () => {
  describe('isFilingListed', () => {
    it.each([
      ['same name, no sub-type wanted', { name: 'restoration' }, true],
      ['same name and sub-type', { name: 'restoration', type: 'limitedRestoration' }, true],
      ['other sub-type', { name: 'restoration', type: 'fullRestoration' }, false],
      ['other name', { name: 'dissolution' }, false]
    ])('%s', (_case, wanted, expected) => {
      expect(isFilingListed([{ name: 'restoration', type: 'limitedRestoration' }], wanted)).toBe(expected)
    })
  })

  describe('isActionPermitted', () => {
    it('permitted when the filing is listed, the user is authorized and the flags pass', () => {
      expect(isActionPermitted('voluntaryDissolution', voluntary, allow)).toBe(true)
    })

    it.each<[string, Partial<ActionContext>, ActionFiling[]]>([
      ['the filing is not listed', {}, [{ name: 'dissolution', type: 'administrative' }]],
      ['the user is not authorized', { isAuthorized: () => false }, voluntary],
      ['the legal type is not in the entity flag', { isLegalTypeListed: () => false }, voluntary]
    ])('not permitted when %s', (_case, ctx, filings) => {
      expect(isActionPermitted('voluntaryDissolution', filings, { ...allow, ...ctx })).toBe(false)
    })

    it('checks the permission of the action', () => {
      const isAuthorized = (action: AuthorizedAction) => action === AuthorizedAction.VOLUNTARY_DISSOLUTION_FILING

      expect(isActionPermitted('voluntaryDissolution', voluntary, { ...allow, isAuthorized })).toBe(true)
      expect(isActionPermitted('courtOrder', [{ name: 'courtOrder' }], { ...allow, isAuthorized })).toBe(false)
    })

    it('an action without an entity flag ignores the legal type lists', () => {
      const ctx = { ...allow, isLegalTypeListed: () => false }

      expect(isActionPermitted('courtOrder', [{ name: 'courtOrder' }], ctx)).toBe(true)
    })

    describe('AGM extension', () => {
      const filings = [{ name: 'agmExtension' }]
      /** Holds only the given permission, on a legal type no entity flag lists. */
      const unlisted = (held: AuthorizedAction): ActionContext =>
        ({ ...allow, isAuthorized: action => action === held, isLegalTypeListed: () => false })

      it('the staff entry needs STAFF_FILINGS, not the legal type in the entity flag', () => {
        expect(isActionPermitted('staffAgmExtension', filings, unlisted(AuthorizedAction.STAFF_FILINGS))).toBe(true)
        expect(isActionPermitted('staffAgmExtension', filings, unlisted(AuthorizedAction.AGM_EXTENSION_FILING)))
          .toBe(false)
      })

      it('the public action still needs the legal type in the entity flag', () => {
        expect(isActionPermitted('agmExtension', filings, allow)).toBe(true)
        expect(isActionPermitted('agmExtension', filings, unlisted(AuthorizedAction.AGM_EXTENSION_FILING))).toBe(false)
      })
    })

    it('special resolution needs its flag on', () => {
      const filings = [{ name: 'specialResolution' }]

      expect(isActionPermitted('specialResolution', filings, allow)).toBe(true)
      expect(isActionPermitted('specialResolution', filings, { ...allow, isFlagOn: () => false })).toBe(false)
    })

    it('restoration is permitted by either a full or a limited restoration', () => {
      expect(isActionPermitted('restoration', [{ name: 'restoration', type: 'limitedRestoration' }], allow)).toBe(true)
      expect(isActionPermitted('restoration', [{ name: 'restoration', type: 'fullRestoration' }], allow)).toBe(true)
      expect(isActionPermitted('restoration', [{ name: 'restoration', type: 'limitedRestorationExtension' }], allow))
        .toBe(false)
    })
  })

  describe('resolveEntityAction', () => {
    it.each<[EntityAction, boolean, boolean, DashboardAction]>([
      ['businessInformation', true, false, 'firmChange'],
      ['businessInformation', false, true, 'specialResolution'],
      ['businessInformation', false, false, 'alteration'],
      ['changeAddress', true, false, 'firmChange'],
      ['changeAddress', false, true, 'addressChange'],
      ['changeDirectors', true, false, 'firmChange'],
      ['changeDirectors', false, false, 'directorChange']
    ])('%s (firm: %s, coop: %s) is %s', (action, isFirm, isCoop, expected) => {
      expect(resolveEntityAction(action, isFirm, isCoop)).toBe(expected)
    })
  })
})
