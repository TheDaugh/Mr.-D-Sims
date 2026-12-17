/* Live quiz: how the projector and the students find each other.
   Each student's device connects straight to the projector's browser (WebRTC through PeerJS).
   The free PeerJS cloud server only introduces them; questions and answers never pass through a server of ours.
   shortcut: needs no account or server, but a school network that blocks WebRTC stops students joining.
   If that happens, move the messages to the Cloudflare worker in live/ (the same free account live view uses). */
window.QuizNet = {
  hostId: function (code) { return 'mrdquiz-' + String(code).toUpperCase(); },
  // ?peer=localhost:9000 points both pages at a local PeerJS server (tests only); it is passed on in the join link
  opts: function () {
    var p = new URLSearchParams(location.search).get('peer');
    if (!p) return { debug: 0 };
    var hp = p.split(':');
    return { host: hp[0], port: +hp[1] || 9000, path: '/', secure: false, debug: 0 };
  },
  joinUrl: function (code) {
    var u = new URL('./', location.href), p = new URLSearchParams(location.search).get('peer');
    u.search = '?g=' + code + (p ? '&peer=' + encodeURIComponent(p) : '');
    return u.href;
  }
};
