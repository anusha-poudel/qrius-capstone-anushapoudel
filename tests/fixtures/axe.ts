import AxeBuilder from '@axe-core/playwright';
import { Page } from '@playwright/test';
const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];
export async function scan(page: Page, area?: string) {
  let axe = new AxeBuilder({ page }).withTags(WCAG_TAGS);
  if (area) axe = axe.include(area);
  const { violations } = await axe.analyze();
  return violations.map(function (violation) {
    return `${violation.id} (${violation.impact}): ${violation.nodes.length} element(s)`;
  });
}