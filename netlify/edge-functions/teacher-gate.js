/* Teacher gate. `#key` (and #preview) is the teacher switch on every page, but a hash never reaches a server,
   so the gate works from the other side: every HTML page for anyone who is NOT signed in as the teacher gets a
   tiny script first in <head> that strips any hash part containing "key" or "preview" before the page's own
   scripts read it. The teacher page is untouched, so #key behaves exactly as before.

   Sign in once per browser at /teacher-unlock with the passphrase in the Netlify environment variable
   TEACHER_KEY (Site settings > Environment variables; the scope must include Functions). The cookie is an HMAC
   of that variable, so changing TEACHER_KEY signs every browser out. /teacher-unlock?out signs this one out.
   If TEACHER_KEY is not set, nobody is signed in and #key is off for everyone on the live site.
   Local servers and the test runs do not go through Netlify, so #key still works there.
   shortcut: no rate limit on the passphrase, so use a long one; add a Netlify rate-limit rule if that ever matters. */

const COOKIE = "mrd_teacher";
const enc = new TextEncoder();

const STRIP = '<script>(function(){var bad=/key|preview/i,f=function(){var h=location.hash.slice(1);if(!bad.test(h))return;' +
  'var k=h.split("&").filter(function(t){return!bad.test(t)}).join("&");' +
  'history.replaceState(null,"",location.pathname+location.search+(k?"#"+k:""))};f();addEventListener("hashchange",f)})()</script>';

async function token(secret) {
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = new Uint8Array(await crypto.subtle.sign("HMAC", key, enc.encode("mrd-teacher-v1")));
  return Array.from(sig, (b) => b.toString(16).padStart(2, "0")).join("");
}

function same(a, b) {
  if (a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}

function cookieOf(request) {
  const m = new RegExp("(?:^|;\\s*)" + COOKIE + "=([0-9a-f]+)").exec(request.headers.get("cookie") || "");
  return m ? m[1] : "";
}

function page(msg) {
  return '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">' +
    "<title>Teacher sign-in</title><style>body{font:16px/1.5 system-ui,sans-serif;max-width:420px;margin:12vh auto;padding:0 16px}" +
    "input,button{font:inherit;padding:8px 12px;border-radius:6px;border:1px solid #888}button{cursor:pointer}</style>" +
    "<h1>Teacher sign-in</h1><form method=\"post\"><p><input type=\"password\" name=\"pass\" autocomplete=\"current-password\" autofocus aria-label=\"Passphrase\"> <button>Sign in</button></p></form>" +
    (msg ? "<p role=\"alert\">" + msg + "</p>" : "");
}

const html = (body, status) => new Response(body, { status: status || 200, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" } });

async function unlock(request, secret, url) {
  if (!secret) return html(page("TEACHER_KEY is not set in Netlify, so nobody can sign in yet."), 503);
  if (url.searchParams.has("out")) {
    return new Response(null, { status: 303, headers: { location: "/", "set-cookie": COOKIE + "=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Lax" } });
  }
  if (request.method !== "POST") return html(page(""));
  const pass = String((await request.formData()).get("pass") || "");
  if (!same(await token(pass), await token(secret))) return html(page("Wrong passphrase."), 401);
  return new Response(null, {
    status: 303,
    headers: { location: "/teacher/", "set-cookie": COOKIE + "=" + (await token(secret)) + "; Path=/; Max-Age=7776000; HttpOnly; Secure; SameSite=Lax" },
  });
}

export default async (request, context) => {
  const url = new URL(request.url);
  const secret = Netlify.env.get("TEACHER_KEY");
  if (url.pathname === "/teacher-unlock") return unlock(request, secret, url);

  if (secret && same(cookieOf(request), await token(secret))) return context.next();

  const res = await context.next();
  if (!(res.headers.get("content-type") || "").includes("text/html")) return res;
  const text = await res.text();
  const out = /<head[^>]*>/i.test(text) ? text.replace(/<head[^>]*>/i, (m) => m + STRIP) : STRIP + text;
  const headers = new Headers(res.headers);
  headers.delete("content-length");
  return new Response(out, { status: res.status, headers });
};

export const config = {
  path: "/*",
  excludedPath: ["/*.js", "/*.mjs", "/*.css", "/*.json", "/*.png", "/*.jpg", "/*.jpeg", "/*.gif", "/*.svg", "/*.webp", "/*.ico",
    "/*.pdf", "/*.woff", "/*.woff2", "/*.mp3", "/*.mp4", "/*.wasm", "/*.docx", "/*.md", "/*.tex", "/*.txt"],
};
