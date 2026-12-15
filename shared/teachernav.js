/* The one navigation bar every teacher page shows, so no teacher page is a dead end.
   Add <script src="…/shared/teachernav.js"></script> anywhere in the page; it puts the bar at the top of <body>
   and works out the repo root from its own address, so the same line works at any depth. */
(function () {
  "use strict";
  var me = document.currentScript, root = me ? me.src.replace(/shared\/teachernav\.js.*$/, "") : "/";
  var here = location.pathname.replace(/\/index\.html$/, "/");
  var links = [
    ["Teacher home", "teacher/index.html"],
    ["Whiteboards", "teacher/boards.html"],
    ["Physics", "physics/lessons/teacher.html"],
    ["Chemistry", "chemistry/teacher.html"],
    ["Calculus", "calculus/teacher.html"],
    ["Statistics", "stats/teacher.html"],
    ["Lab records", "chemistry/virtual-lab/teacher.html"],
    ["Review portal", "portal/index.html"],
    ["Student site", "index.html"]
  ];
  var css = ".tnav{position:sticky;top:0;z-index:40;display:flex;flex-wrap:wrap;gap:2px 4px;align-items:center;padding:6px clamp(12px,3vw,40px);background:#17324a;color:#fff;font:600 14px/1.3 system-ui,sans-serif}" +
    ".tnav b{margin-right:10px;letter-spacing:.04em}.tnav a{color:#dbe7f2;text-decoration:none;padding:4px 10px;border-radius:999px}" +
    ".tnav a:hover,.tnav a:focus-visible{background:rgba(255,255,255,.16);color:#fff}.tnav a[aria-current=page]{background:#fff;color:#17324a}" +
    ".tnav .out{margin-left:auto;font-weight:400;opacity:.8}@media print{.tnav{display:none}}";
  var st = document.createElement("style"); st.textContent = css; document.head.append(st);
  var nav = document.createElement("nav"); nav.className = "tnav"; nav.setAttribute("aria-label", "Teacher pages");
  var t = document.createElement("b"); t.textContent = "TEACHER"; nav.append(t);
  links.forEach(function (l) {
    var a = document.createElement("a"); a.href = root + l[1]; a.textContent = l[0];
    if (new URL(a.href).pathname.replace(/\/index\.html$/, "/") === here) a.setAttribute("aria-current", "page");
    nav.append(a);
  });
  var out = document.createElement("a"); out.className = "out"; out.href = "/teacher-unlock?out"; out.textContent = "Sign out"; nav.append(out);
  document.body.prepend(nav);
})();
