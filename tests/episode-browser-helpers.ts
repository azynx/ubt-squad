import assert from 'node:assert/strict';
// Uses real visible controls; shared by the Episode and season regression harnesses.
export async function playEpisodeBeat(page: any, beat: string, wrongObservation = false, touch = false) {
  const reduced = await page.evaluate(() => matchMedia('(prefers-reduced-motion: reduce)').matches);
  const click = (name: string) => { const button = page.getByRole('button', { name, exact: true }); return touch ? button.tap() : button.click(); };
  await page.locator(`[data-episode-beat="${beat}"]`).waitFor();
  await page.locator('.ep-environment img').evaluate((img: HTMLImageElement) => img.decode());
  const skip = async () => { if (reduced) return; const button = page.getByRole('button', { name: 'Анимацияны өткізу', exact: true }); if (await button.count()) await button.click(); };
  if (beat === 'blackout' || beat === 'zero') { await skip(); }
  if (beat === 'look') for (const name of ['Терезе', 'Консоль', 'Үстел', 'Дрон']) { await click(name); await click('← Бөлмеге оралу'); }
  if (beat === 'power') {
    for (const [i, name] of ['Қуат ұяшығы', 'Жалғағыш', 'Басқару модулі'].entries()) { await click(name); await click(`Қуат ұясы ${i + 1}`); }
    await click('⏻ ҚУАТТЫ ҚОСУ');
  }
  if (beat === 'activate') { await page.locator('.ep-actions').getByRole('button', { name: 'Дронды іске қосу', exact: true }).click(); await skip(); }
  if (beat === 'observe') {
    await click('Қозғалысты бақылау'); await skip();
    if (wrongObservation) { await click('Түсі'); assert.equal(await page.getByRole('button', {name:'Жалғастыру →',exact:true}).count(),0); }
    await click('Орны');
  }
  if (beat === 'paths') {
    await page.getByRole('slider', {name:'Маршрутпен жүргізу'}).fill('100');
    await page.getByRole('button', {name:/^Доға жол/}).click();
    await page.getByRole('slider', {name:'Маршрутпен жүргізу'}).fill('100');
  }
  if (beat === 'drag') { await click('Дрон'); await click('Мақсат белгісі'); }
  if (beat === 'challenge') { for(const label of ['Бастапқы орын','Соңғы орын','Орны өзгерді']) await page.locator('.ep-proof-pieces').getByRole('button',{name:label,exact:true}).click(); await click('Дәлелді тексеру'); }
  if (beat === 'anomaly') { await click('Сынақты қайта қосу'); await skip(); }
  if (beat !== 'zero') await click(beat === 'blackout' ? 'Айналаға қарау →' : beat === 'anomaly' ? 'Сигналды ашу →' : 'Жалғастыру →');
}
