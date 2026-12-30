import { chromium } from 'playwright';
import assert from 'node:assert/strict';

const browser = await chromium.launch({
  headless: true,
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe'
});
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  await page.clock.install({ time: new Date('2026-12-23T16:00:00Z') });
  await page.route('**/events/', async route => {
    const response = await route.fetch();
    const html = await response.text();
    const updated = html.replace(/(<script id="calendar-data" type="application\/json">)(.*?)(<\/script>)/s, (_, opening, json, closing) => {
      const data = JSON.parse(json);
      const tournament = {
        id: 'test-event', title: 'Fixture tournament', status: 'confirmed',
        state: 'cancelled', bushParticipation: 'confirmed', startDate: '2026-12-27',
        endDate: '2026-12-28', startsAt: null, location: 'Fixture venue',
        onlineStatus: 'in-person', bracketUrl: 'https://example.com/bracket',
        broadcastUrl: 'https://example.com/watch', sources: [{ url: 'https://example.com/source' }]
      };
      data.events.push(tournament);
      data.results.push({
        id: 'test-match', eventId: 'test-event', opponent: 'Fixture opponent',
        playedOn: '2026-12-26', outcome: 'win', score: { bush: 3, opponent: 1 },
        status: 'confirmed', sources: [{ url: 'https://example.com/match' }]
      });
      return opening + JSON.stringify(data) + closing;
    });
    assert.notEqual(updated, html, 'calendar fixture was inserted');
    await route.fulfill({ response, body: updated });
  });
  await page.goto('http://127.0.0.1:4321/events/');
  const tournament = page.getByRole('button', { name: /Fixture tournament.*cancelled.*Show details/ }).first();
  await tournament.focus();
  await page.keyboard.press('Enter');
  assert.ok(await page.locator('dialog[open]').count());
  assert.match(await page.locator('dialog').innerText(), /December 27, 2026.*December 28, 2026/);
  assert.match(await page.locator('dialog').innerText(), /Fixture venue/);
  assert.doesNotMatch(await page.locator('dialog').innerText(), /Time: Unavailable|Opponent: Unavailable/);
  assert.equal(await page.locator('dialog a[href="https://example.com/bracket"]').getAttribute('target'), '_blank');
  assert.equal(await page.locator('dialog a[href="https://example.com/watch"]').getAttribute('rel'), 'noopener noreferrer');
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('dialog[open]').count(), 0);
  await page.getByRole('button', { name: /Bush vs. Fixture opponent.*Show details/ }).first().click();
  assert.match(await page.locator('dialog').innerText(), /Fixture opponent/);
  assert.match(await page.locator('dialog').innerText(), /3–1/);
  assert.doesNotMatch(await page.locator('dialog').innerText(), /Unavailable/);
  assert.equal(await page.locator('dialog .source-links-heading').last().textContent(), 'Sources & Links');
  console.log('Synthetic cancelled event, dated match, links and keyboard checks passed.');
} finally {
  await browser.close();
}
