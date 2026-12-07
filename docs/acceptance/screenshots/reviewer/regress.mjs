import { chromium } from '@playwright/test';
const b = await chromium.launch();
const out = {};
{
  const p = await b.newPage({ viewport: { width: 768, height: 1024 } });
  for (const path of ['/', '/admin?section=leads', '/properties']) {
    await p.goto('http://localhost:5173' + path, { waitUntil: 'networkidle' });
    out['F09 ' + path] = await p.evaluate(() => [...document.querySelectorAll('select')].filter(s => s.getClientRects().length).map(s => { const o = s.options[s.selectedIndex]; const c = document.createElement('canvas').getContext('2d'); const cs = getComputedStyle(s); c.font = cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily; const tw = c.measureText(o.text).width; const avail = s.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight); return tw > avail ? `${s.id || s.getAttribute('aria-label')}: "${o.text}" text ${Math.round(tw)} > ${Math.round(avail)}` : null; }).filter(Boolean));
  }
  await p.close();
}
{
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  await p.goto('http://localhost:5173/', { waitUntil: 'networkidle' });
  out.F01 = await p.evaluate(() => { const h = [...document.querySelectorAll('h2,h3')].find(h => /Start an Enquiry/.test(h.textContent)); return h && getComputedStyle(h).color; });
  await p.goto('http://localhost:5173/properties/prop-101', { waitUntil: 'networkidle' });
  out.F02 = await p.evaluate(() => { const m = document.querySelector('.map-board').getBoundingClientRect(); const card = document.querySelector('.map-board').parentElement.getBoundingClientRect(); const n = [...document.querySelectorAll('*')].find(e => /Prototype Attribution Notice/.test(e.textContent) && e.children.length < 3); const nr = n.getBoundingClientRect(); return { mapRight: Math.round(m.right), cardRight: Math.round(card.right), mapBottom: Math.round(m.bottom), noticeTop: Math.round(nr.top) }; });
  out.F10 = await p.evaluate(() => { const h = document.querySelector('h1').getBoundingClientRect(); return { h1Bottom: Math.round(h.bottom) }; });
  await p.getByRole('button', { name: /Share/ }).count();
  await p.close();
}
console.log(JSON.stringify(out, null, 1));
await b.close();
