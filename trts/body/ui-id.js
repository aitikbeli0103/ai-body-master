/* Bahasa Indonesia for the landing pages (?lang=id): the page draws in English and this swaps the words from /i18n/id.json. Pictures keep their English text. */
(function () {
  if (new URLSearchParams(location.search).get("lang") !== "id") return;
  document.documentElement.lang = "id";
  fetch("/i18n/id.json?v=2").then(function (r) { return r.json(); }).then(function (all) {
    var list = Object.keys(all).filter(function (k) { return /[A-Za-z]{2,}\s+[A-Za-z]{2,}/.test(k) && k.length >= 7; }).sort(function (a, b) { return b.length - a.length; });
    var parts = new RegExp("(?<![A-Za-z])(?:" + list.map(function (k) { return k.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }).join("|") + ")(?![A-Za-z])", "g");
    var done = new WeakMap();
    function swap(t) {
      var key = t.trim();
      if (!/[A-Za-z]{2}/.test(key)) return t;
      if (Object.prototype.hasOwnProperty.call(all, key)) return t.replace(key, function () { return all[key]; });
      if (key.length > 500 || (t.replace(parts, " ").match(/[A-Za-z]{2,}/g) || []).length > 3) return t;
      return t.replace(parts, function (m) { return all[m] != null ? all[m].trim() : m; });
    }
    function text(n) {
      if (n.parentElement && n.parentElement.closest("script,style,textarea")) return;
      if (done.get(n) === n.nodeValue) return;
      var out = swap(n.nodeValue || "");
      if (out !== n.nodeValue) n.nodeValue = out;
      done.set(n, out);
    }
    function scan(root) {
      if (root.nodeType === 3) return text(root);
      if (root.nodeType !== 1) return;
      var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), t;
      while ((t = w.nextNode())) text(t);
    }
    scan(document.body);
    new MutationObserver(function (list) {
      list.forEach(function (m) { if (m.type === "characterData") text(m.target); else m.addedNodes.forEach(scan); });
    }).observe(document.body, { subtree: true, childList: true, characterData: true });
  }).catch(function () {});
})();
