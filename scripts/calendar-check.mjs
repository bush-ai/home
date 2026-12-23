import { chromium } from 'playwright';
import assert from 'node:assert/strict';
const browser=await chromium.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});
try {
 const page=await browser.newPage({viewport:{width:1280,height:900}, timezoneId:'America/Los_Angeles'});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.clock.install({time:new Date('2026-12-23T16:00:00Z')});
 await page.goto('http://127.0.0.1:4321/');await page.getByRole('link',{name:'View Full Schedule'}).click();
 await page.locator('.fc-toolbar-title').waitFor();assert.match(await page.locator('.fc-toolbar-title').innerText(),/December 2026/);
 assert.ok(await page.getByRole('button',{name:/Bush \$5K Cup Invitational.*completed/}).count());
 await page.locator('.fc-next-button').click();assert.match(await page.locator('.fc-toolbar-title').innerText(),/January 2027/);
 assert.ok(await page.locator('[data-date="2027-01-04"] .fc-daygrid-day-frame').count());assert.ok(await page.locator('.calendar-unconfirmed').count());
 await page.getByText('NA Minor I Challengers Qualifier · unconfirmed',{exact:false}).first().click();
 assert.equal(await page.locator('dialog').getAttribute('open'),'');assert.match(await page.locator('dialog').innerText(),/4:00 PM EST \(Eastern Time\)/);assert.match(await page.locator('dialog').innerText(),/unconfirmed/);assert.ok(await page.locator('dialog a[target="_blank"][rel="noopener noreferrer"]').count());await page.locator('#close-event').click();
 await page.locator('.fc-listMonth-button').click();assert.ok(await page.locator('.fc-list-event').count());await page.locator('.fc-prev-button').click();assert.match(await page.locator('.fc-toolbar-title').innerText(),/December 2026/);await page.locator('.fc-prev-button').click();assert.match(await page.locator('.fc-toolbar-title').innerText(),/November 2026/);await page.locator('.fc-today-button').click();assert.match(await page.locator('.fc-toolbar-title').innerText(),/December 2026/);
 await page.locator('#theme').click();assert.equal(await page.locator('html').getAttribute('data-theme'),'light');
 for(const width of [320,375,760]){await page.setViewportSize({width,height:900});await page.reload();await page.locator('.fc-toolbar-title').waitFor();assert.ok(await page.locator('.fc-list').count());assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,`overflow ${width}`);assert.equal(await page.locator('html').getAttribute('data-theme'),'light');await page.locator('.fc-dayGridMonth-button').click();assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,`month overflow ${width}`)}
 assert.deepEqual(errors,[]);console.log('Calendar checks passed.');
}finally{await browser.close()}
