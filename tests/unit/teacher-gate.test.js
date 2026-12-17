/* netlify/edge-functions/teacher-gate.js: students lose #key, the signed-in teacher keeps it, no TEACHER_KEY means nobody has it. */
const test = require('node:test'), assert = require('node:assert'), path = require('path'), fs = require('fs'), os = require('os');
const src = path.resolve(__dirname, '../../netlify/edge-functions/teacher-gate.js');

async function load(secret) {
  const tmp = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'gate-')), 'gate.mjs');   // the repo has no package.json, so .js would load as CommonJS
  fs.copyFileSync(src, tmp);
  globalThis.Netlify = { env: { get: (k) => (k === 'TEACHER_KEY' ? secret : undefined) } };
  return import(tmp);
}
const PAGE = '<!doctype html><html><head><title>x</title></head><body>hi</body></html>';
const next = (type) => ({ next: async () => new Response(type === 'js' ? 'var a=1' : PAGE, { headers: { 'content-type': type === 'js' ? 'text/javascript' : 'text/html' } }) });
const req = (p, o) => new Request('https://x.test' + p, o);

test('a student gets the strip script first in <head>, other files are untouched', async () => {
  const { default: gate } = await load('s3cret');
  const body = await (await gate(req('/physics/'), next())).text();
  assert.ok(body.indexOf('<script>') > body.indexOf('<head>') && body.indexOf('<script>') < body.indexOf('<title>'));
  assert.strictEqual(await (await gate(req('/a.js'), next('js'))).text(), 'var a=1');
});

test('with no TEACHER_KEY the page is still stripped, and a cookie does not help', async () => {
  const { default: gate } = await load(undefined);
  const r = await gate(req('/', { headers: { cookie: 'mrd_teacher=abc' } }), next());
  assert.ok((await r.text()).includes('<script>'));
});

test('wrong passphrase is refused; the right one signs in, and the cookie then skips the strip', async () => {
  const { default: gate } = await load('s3cret');
  const form = (pass) => req('/teacher-unlock', { method: 'POST', body: new URLSearchParams({ pass }) });
  assert.strictEqual((await gate(form('nope'), next())).status, 401);
  const ok = await gate(form('s3cret'), next());
  assert.strictEqual(ok.status, 303);
  const cookie = ok.headers.get('set-cookie').split(';')[0];
  assert.match(cookie, /^mrd_teacher=[0-9a-f]{64}$/);
  assert.ok(/HttpOnly/.test(ok.headers.get('set-cookie')));
  assert.strictEqual(await (await gate(req('/', { headers: { cookie } }), next())).text(), PAGE);
});

test('the injected script drops key and preview parts of the hash, keeps the rest', () => {
  const m = /<script>([\s\S]*)<\/script>/.exec(fs.readFileSync(src, 'utf8').match(/const STRIP = (.*?);\n\nasync/s)[0].replace(/'\s*\+\s*'/g, ''));
  const js = eval("'" + m[1].replace(/'/g, "\\'").replace(/\n/g, '') + "'");   // the string literal's value
  let replaced = null;
  const win = { location: { hash: '#monkey&nolock=7&PREVIEW&band=2', pathname: '/p.html', search: '?a=1' }, history: { replaceState: (a, b, u) => (replaced = u) }, addEventListener() {} };
  new Function('location', 'history', 'addEventListener', js)(win.location, win.history, win.addEventListener);
  assert.strictEqual(replaced, '/p.html?a=1#nolock=7&band=2');
});
