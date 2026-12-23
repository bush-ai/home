import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const browser=await chromium.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});
try {
 const page=await browser.newPage({viewport:{width:1280,height:900}});
 await page.goto('http://127.0.0.1:4321/roster/');
 const roster=page.locator('section.section').filter({hasText:'Telluride Bush Gaming'}).first();
 assert.deepEqual(await roster.locator('.roster-group h3').allTextContents(),['Players','Coaching staff']);
 assert.equal(await roster.locator('.roster-group').nth(0).locator('.person-card').count(),4);
 assert.equal(await roster.locator('.roster-group').nth(1).locator('.person-card').count(),3);
 for (const [id, extension] of [['capsidal','jpg'],['cwadz','jpg'],['ojohnny','jpg'],['wrecks','jpg'],['rayless','png'],['robstro','png'],['sweggy','webp']]) {
  const image = roster.locator(`a[href="/players/${id}/"] img`);
  assert.equal(await image.getAttribute('src'), `/portraits/${id}.${extension}`);
  assert.ok(await image.evaluate(img => img.complete && img.naturalWidth > 0));
 }
 assert.equal(await roster.locator('.roster-people > :not(.person-card)').count(),0);
 await roster.locator('a[href="/players/capsidal/"]').click();
 assert.equal(await page.locator('.profile-portrait img').getAttribute('src'),'/portraits/capsidal.jpg');
 for(const width of [320,760,1280]) {await page.setViewportSize({width,height:900});await page.goto('http://127.0.0.1:4321/roster/');assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);await page.locator('#theme').click();assert.equal(await page.locator('html').getAttribute('data-theme'),'light');await page.locator('#theme').click();}
 console.log('Roster sections, seven actual members, fallback portraits, profile and responsive themes passed.');
}finally{await browser.close()}
