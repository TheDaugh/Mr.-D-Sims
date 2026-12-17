/* Live quiz end to end: one projector page and four student pages talking through a local PeerJS server.
   Run from the repo root:
     python3 -m http.server 8123 &
     npx peerjs --port 9000 --host 127.0.0.1 &        (the PeerJS server package: npm i peer)
     node tests/quiz.e2e.js
   Covers: join by link, duplicate names, removing a name, answering right and wrong, no answer,
   a student who reloads mid-game and keeps the score, the leaderboard, the end screen, and no page errors. */
const fs = require('fs');
const PW = process.env.PLAYWRIGHT_DIR || ['/opt/node-tools/node_modules/playwright', '/opt/npm-tools/node_modules/playwright'].find(p => fs.existsSync(p));
const { chromium } = require(PW);
const BASE = process.env.BASE || 'http://localhost:8123';
const PEER = process.env.PEER || '127.0.0.1:9000';

const errors = [];
let failed = 0;
function ok(cond, what) { console.log((cond ? 'ok   ' : 'FAIL ') + what); if (!cond) failed++; }

(async () => {
  const br = await chromium.launch({ args: ['--no-sandbox'] });
  async function open(url, label) {
    const page = await (await br.newContext({ viewport: { width: 1280, height: 800 } })).newPage();
    page.on('pageerror', e => errors.push(label + ': ' + e.message));
    page.on('console', m => { if (m.type() === 'error' && !/fonts|ERR_|Failed to load resource/.test(m.text())) errors.push(label + ': ' + m.text()); });
    await page.route(/fonts\.(googleapis|gstatic)/, r => r.abort());
    await page.goto(url);
    return page;
  }

  const host = await open(`${BASE}/quiz/host.html?peer=${PEER}`, 'host');
  await host.waitForFunction(() => document.getElementById('src').value.length > 100);
  ok(/18 questions/.test(await host.textContent('#check')), 'host loads the chemical reactions set');
  await host.click('#open');
  await host.waitForSelector('#lobby:not(.hide)', { timeout: 10000 });
  const code = (await host.textContent('#code')).trim();
  ok(/^[A-Z2-9]{5}$/.test(code), 'host shows a game code: ' + code);
  ok(await host.locator('#qr svg').count() === 1, 'host shows a QR code');

  async function student(name) {
    const p = await open(`${BASE}/quiz/?g=${code}&peer=${PEER}`, name);
    await p.fill('#name', name); await p.click('#join button');
    return p;
  }
  const ana = await student('Ana'), ben = await student('Ben'), cy = await student('Cy');
  for (const s of [ana, ben, cy]) await s.waitForSelector('#wait:not(.hide)', { timeout: 10000 });
  ok(true, 'three students join');
  const dup = await student('ana');
  await dup.waitForFunction(() => /already has that name/.test(document.getElementById('err').textContent), null, { timeout: 10000 });
  ok(true, 'a duplicate name is refused');
  const zed = await student('Zed');
  await host.waitForFunction(() => document.querySelectorAll('#chips .chip').length === 4);
  await host.click('#chips .chip:has-text("Zed")');
  await zed.waitForFunction(() => /Removed/.test(document.getElementById('err').textContent), null, { timeout: 10000 });
  ok(await host.locator('#chips .chip').count() === 3, 'the teacher removes a name and that student sees why');

  await host.click('#start');
  for (const s of [ana, ben, cy]) await s.waitForSelector('#ask:not(.hide)');
  ok(/reactants/.test(await ana.textContent('#qtext')), 'students see question 1 on their devices');
  ok(await ana.locator('#qtext sub').count() >= 2, 'formulas show subscripts');
  await ana.click('#tiles .tile:has-text("H2 and O2")');
  await ben.click('#tiles .tile:has-text("H2O only")');
  await host.waitForFunction(() => /2 of 3 answered/.test(document.getElementById('answered').textContent));
  ok(true, 'the projector counts answers');
  await host.click('#skip');
  await ana.waitForFunction(() => document.body.className === 'good');
  await ben.waitForFunction(() => document.body.className === 'bad');
  ok(/Not this time/.test(await ben.textContent('#wtitle')) && /H<sub>2<\/sub> and O<sub>2<\/sub>/.test(await ben.innerHTML('#wtext')), 'a wrong answer sees the right one');
  ok(/Time's up/.test(await cy.textContent('#wtitle')), 'no answer shows time up');
  ok(await host.locator('#tiles .tile.right').count() === 1, 'the projector marks the right answer');

  // Cy reloads mid-game and rejoins with the same name
  await cy.reload();
  await cy.fill('#name', 'Cy'); await cy.click('#join button');
  await cy.waitForSelector('#wait:not(.hide)', { timeout: 10000 });
  ok(true, 'a student who reloads gets back in');

  await host.click('#next');
  await host.waitForSelector('#board:not(.hide)');
  ok(/^1\. Ana/.test(await host.textContent('#blist li')), 'the leaderboard puts the right answer first');

  await host.click('#bnext');
  await cy.waitForSelector('#ask:not(.hide)');
  ok(true, 'the rejoined student gets question 2');
  // all three answer: the projector reveals by itself
  for (const s of [ana, ben, cy]) await s.click('#tiles .tile >> nth=0');
  await host.waitForFunction(() => !document.getElementById('next').classList.contains('hide'), null, { timeout: 5000 });
  ok(true, 'the answer shows as soon as everyone has answered');

  // run through the rest with the space bar, as a clicker would
  for (let i = 0; i < 60 && await host.locator('#end:not(.hide)').count() === 0; i++) { await host.keyboard.press(' '); await host.waitForTimeout(80); }
  ok(await host.locator('#end:not(.hide)').count() === 1, 'the space bar runs the game to the end');
  ok(/Ana/.test(await host.textContent('#podium')), 'the podium shows the leader');
  await ana.waitForFunction(() => /place/.test(document.getElementById('wtitle').textContent));
  ok(/1st place/.test(await ana.textContent('#wtitle')), 'students see their final place');
  const [dl] = await Promise.all([host.waitForEvent('download'), host.click('#csv')]);
  const csv = fs.readFileSync(await dl.path(), 'utf8');
  ok(/^rank,name,score,right,of\n1,"Ana",\d+,\d+,18/.test(csv), 'scores download as CSV');

  if (process.env.SHOTS) {
    await host.screenshot({ path: process.env.SHOTS + '/host-end.png' });
  }
  ok(errors.length === 0, 'no page errors' + (errors.length ? ': ' + errors.join(' | ') : ''));
  await br.close();
  console.log(failed ? `\n${failed} failed` : '\nall passed');
  process.exit(failed ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
