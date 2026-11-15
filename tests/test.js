// Запуск: npm i playwright && node tests/test.js
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const types = { '.html':'text/html', '.js':'text/javascript', '.css':'text/css', '.json':'application/json', '.png':'image/png', '.mp3':'audio/mpeg', '.woff2':'font/woff2' };
const server = http.createServer((q, r) => {
  const f = path.join(root, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html'));
  fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'Content-Type': types[path.extname(f)] || 'text/plain' }); r.end(e ? '' : d); });
});
let failed = 0;
const check = (name, ok) => { console.log((ok ? 'OK   ' : 'FAIL ') + name); if (!ok) failed++; };
(async () => {
  await new Promise(r => server.listen(8123, r));
  const browser = await chromium.launch(), errors = [];
  const ctx = await browser.newContext({ viewport:{ width:360, height:780 }, locale:'ru-RU' });
  await ctx.route(/yandex\.ru/, r => r.fulfill({ contentType:'text/html', body:'map' }));
  const p = await ctx.newPage(); p.on('pageerror', e => errors.push(e.message));
  const go = async s => { await p.evaluate(x => location.hash = x, s); await p.waitForTimeout(100); };
  const text = () => p.textContent('#view');
  await p.goto('http://localhost:8123/'); 
  check('без входа открывается экран входа', !!(await p.$('[data-form="login"]')));
  await p.fill('[name=name]', 'Test'); await p.fill('[name=email]', 'a@b.ru'); await p.fill('[name=group]', 'X-1'); await p.click('[data-form="login"] button');
  await p.waitForSelector('.hero'); check('вход по почте', true);
  await go('profile'); await p.fill('[name=group]', 'Y-2'); await p.selectOption('[name=lang]', 'en'); await p.click('[data-form="profile"] .btn');
  check('профиль сохраняет группу и язык', (await text()).includes('Profile') && await p.inputValue('[name=group]') === 'Y-2');
  await p.selectOption('#lang', 'ru');
  await go('schedule'); await p.click('[data-mode="week"]'); check('расписание на неделю', await p.locator('.lesson').count() === 8);
  await p.click('[data-mode="day"]'); await p.click('[data-day="1"]'); check('расписание на день, этаж и аудитория', await p.locator('.lesson').count() === 2 && (await text()).includes('Этаж 3'));
  await p.click('[data-room="Г-305"]'); await p.waitForSelector('#roomres b'); check('из расписания на карту', (await p.textContent('#roomres')).includes('корпус') || (await p.textContent('#roomres')).includes('Корпус'));
  await p.fill('#roomq', 'a-125'); check('поиск аудитории латиницей', (await p.textContent('#roomres')).includes('А-125'));
  await p.click('[data-go]'); check('маршрут между точками', (await p.getAttribute('#frame', 'src')).includes('mode=routes'));
  const names = await p.textContent('#places'); check('библиотека, спорткорпус, столовая на карте', ['Библиотека','Спорткорпус','Столовая'].every(x => names.includes(x)));
  await go('chat'); await p.fill('[data-form="chat"] input', '<img src=x onerror=alert(1)>'); await p.click('[data-form="chat"] button');
  check('чат: текст не выполняется как HTML', await p.locator('.msg img').count() === 0 && await p.locator('.msg').count() === 1);
  const p2 = await ctx.newPage(); await p2.goto('http://localhost:8123/#profile'); await p2.click('[data-signout]'); await p2.click('[data-test="teacher"]'); await p2.waitForSelector('.hero');
  await p2.evaluate(() => location.hash = 'chat'); await p2.fill('[data-form="chat"] input', 'Здравствуйте'); await p2.click('[data-form="chat"] button');
  await p.waitForTimeout(300); check('чат: ответ преподавателя из второй вкладки', await p.locator('.msg').count() === 2);
  await go('admin'); await p.fill('[name=announce]', 'Объявление-тест'); await p.fill('[name=phone]', '+7 000 000-00-00'); await p.click('[data-form="texts"] .btn');
  await go('home'); check('админ: объявление', (await text()).includes('Объявление-тест'));
  await go('contacts'); check('админ: контакт', (await text()).includes('+7 000 000-00-00'));
  await go('admin'); await p.fill('[name=time]', '16:10–17:45'); await p.fill('[name=s]', 'Химия'); await p.fill('[name=teacher]', 'Тест'); await p.fill('[name=room]', 'Г-101'); await p.click('[data-form="lesson"] .btn');
  await go('schedule'); await p.click('[data-mode="week"]'); check('админ: расписание', (await text()).includes('Химия'));
  await go('docs'); check('отметка о проверке на всех документах', await p.locator('#view .card .ask').count() === await p.locator('#view .card').count());
  for (const l of ['ru','en','zh','fr','es','ar','uz']) {
    await p.selectOption('#lang', l);
    for (const s of ['home','schedule','map','chat','more','phrases','docs','city','contacts','profile','admin']) {
      await go(s); const over = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      if (over > 0) errors.push(`вёрстка ${l} ${s} +${over}px`);
    }
  }
  await p.selectOption('#lang', 'ru');
  await p.evaluate(() => navigator.serviceWorker.ready); await p.waitForTimeout(800);
  await ctx.setOffline(true); await p.reload(); await go('docs'); check('справочные разделы открываются без интернета', (await text()).includes('Медосмотр'));
  check('нет ошибок JavaScript и вылезающей вёрстки', errors.length === 0); if (errors.length) console.log(errors.slice(0, 10));
  await browser.close(); server.close(); process.exit(failed ? 1 : 0);
})().catch(e => { console.error(e.message); process.exit(1); });
