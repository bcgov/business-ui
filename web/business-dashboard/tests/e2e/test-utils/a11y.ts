import AxeBuilder from '@axe-core/playwright'
import { expect } from '@playwright/test'
import type { Page } from '@playwright/test'

export async function scanA11y(page: Page, exclude: string[] = [], disabledRules: string[] = []) {
  // one exclude call per selector: an array is read as a single frame / shadow DOM path
  const builder = exclude.reduce(
    (axe, selector) => axe.exclude(selector),
    new AxeBuilder({ page }).disableRules(disabledRules)
  )
  // a panel still fading in fails the contrast rule
  await page.evaluate(() => Promise.allSettled(document.getAnimations()
    .filter(animation => animation.effect?.getComputedTiming().endTime !== Infinity)
    .map(animation => animation.finished)))
  const accessibilityScanResults = await builder.analyze()

  expect(accessibilityScanResults.violations).toEqual([])
}
