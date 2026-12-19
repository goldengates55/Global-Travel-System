/* Global Visa encrypted chat (release 246). Messages are encrypted on the sender's phone with AES-GCM.
   The key lives only inside the private link and on the two phones: the server stores unreadable text and deletes it after 90 days. */
var CH = (function () {
  var URL0 = "https://visa-push.goldengatesbuea.workers.dev";
  var VAPID = "BDO-2vd9vszzTFBHjWYsHZyMu6zJP50egh953RhVzjR6fKQHauV5ViVkEWdcdH6aTGbCG8xO8y5ThA5AYpZQLvM";
  var enc = new TextEncoder(), dec = new TextDecoder();
  function lang() { return (document.documentElement.lang || "en").slice(0, 2) === "fr" ? "fr" : "en"; }
  function T(a, b) { return lang() === "fr" ? b : a; }
  function rnd(n) { var a = new Uint8Array(n); crypto.getRandomValues(a); return a; }
  function b64(buf) { var b = new Uint8Array(buf), s = ""; for (var i = 0; i < b.length; i++) s += String.fromCharCode(b[i]); return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); }
  function unb64(s) { s = String(s).replace(/-/g, "+").replace(/_/g, "/"); while (s.length % 4) s += "="; var r = atob(s), a = new Uint8Array(r.length); for (var i = 0; i < r.length; i++) a[i] = r.charCodeAt(i); return a; }
  function okTh(th) { return !!th && typeof th === "object" && typeof th.i === "string" && /^[a-z0-9]{16,24}$/.test(th.i) && typeof th.k === "string" && /^[A-Za-z0-9_-]{43}$/.test(th.k); }
  function newThread() { var c = "abcdefghijklmnopqrstuvwxyz0123456789", a = rnd(20), id = ""; for (var i = 0; i < 20; i++) id += c[a[i] % c.length]; return {i: id, k: b64(rnd(32))}; }
  var keys = {};
  function key(th) { if (!keys[th.k]) keys[th.k] = crypto.subtle.importKey("raw", unb64(th.k), "AES-GCM", false, ["encrypt", "decrypt"]); return keys[th.k]; }
  function encrypt(th, text, f) { var iv = rnd(12); return key(th).then(function (k) { return crypto.subtle.encrypt({name: "AES-GCM", iv: iv, additionalData: enc.encode(th.i)}, k, enc.encode(JSON.stringify(f ? {t: text, f: f} : {t: text}))); }).then(function (ct) { return {iv: b64(iv), ct: b64(ct)}; }); }
  function decrypt(th, m) { return key(th).then(function (k) { return crypto.subtle.decrypt({name: "AES-GCM", iv: unb64(m.iv), additionalData: enc.encode(th.i)}, k, unb64(m.ct)); }).then(function (pt) { var o = JSON.parse(dec.decode(pt)); return {t: typeof o.t === "string" ? o.t : "", f: okFile(o.f)}; }); }
  function post(path, body) {
    return fetch(URL0 + path, {method: "POST", headers: {"content-type": "text/plain"}, body: JSON.stringify(body), credentials: "omit", referrerPolicy: "no-referrer"})
      .then(function (r) { return r.json().catch(function () { return {ok: false}; }).then(function (j) { j.status = r.status; return j; }); }).catch(function () { return {ok: false, e: "net"}; });
  }
  function send(th, side, text, f) { return encrypt(th, text, f).then(function (e) { return post("/ch/put", {id: th.i, s: side, iv: e.iv, ct: e.ct}); }); }
  function get(th, after) {
    return post("/ch/get", {id: th.i, after: after || 0}).then(function (j) {
      if (!j.ok) return {ok: false, e: j.e};
      return Promise.all((j.m || []).map(function (m) { return decrypt(th, m).then(function (o) { return {seq: m.seq, s: m.s, ts: m.ts, t: o.t, f: o.f}; }, function () { return {seq: m.seq, s: m.s, ts: m.ts, t: "", bad: true}; }); })).then(function (l) { return {ok: true, m: l}; });
    });
  }

  /* documents: photos, PDF and Word files are encrypted on the phone before upload (release 248) */
  var MIMES = {"image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "application/pdf": "pdf", "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "docx", "application/msword": "doc"};
  var MAXRAW = 4500000;
  function okFile(f) {
    if (!f || typeof f !== "object" || typeof f.i !== "string" || !/^[a-z0-9]{16}$/.test(f.i)) return undefined;
    var n = String(f.n || "document").replace(/[^\w .()\-]/g, "_").slice(0, 60) || "document", m = Object.prototype.hasOwnProperty.call(MIMES, f.m) ? f.m : "application/octet-stream";
    return {i: f.i, n: n, s: Math.max(0, Math.min(+f.s || 0, 6000000)), m: m};
  }
  function encBytes(th, bytes) { var iv = rnd(12); return key(th).then(function (k) { return crypto.subtle.encrypt({name: "AES-GCM", iv: iv, additionalData: enc.encode(th.i)}, k, bytes); }).then(function (ct) { var out = new Uint8Array(12 + ct.byteLength); out.set(iv, 0); out.set(new Uint8Array(ct), 12); return out; }); }
  function decBytes(th, buf) { var a = new Uint8Array(buf); return key(th).then(function (k) { return crypto.subtle.decrypt({name: "AES-GCM", iv: a.slice(0, 12), additionalData: enc.encode(th.i)}, k, a.slice(12)); }); }
  function shrink(file) {
    if (!/^image\/(jpeg|png|webp)$/.test(file.type)) return Promise.resolve({blob: file, name: file.name, type: file.type});
    return createImageBitmap(file).then(function (bm) {
      var sc = Math.min(1, 1800 / Math.max(bm.width, bm.height)), cv = document.createElement("canvas"); cv.width = Math.round(bm.width * sc); cv.height = Math.round(bm.height * sc);
      var cx = cv.getContext("2d"); cx.fillStyle = "#fff"; cx.fillRect(0, 0, cv.width, cv.height); cx.drawImage(bm, 0, 0, cv.width, cv.height);
      return new Promise(function (res) { cv.toBlob(function (b) { res({blob: b || file, name: String(file.name || "photo").replace(/\.[^.]+$/, "") + ".jpg", type: "image/jpeg"}); }, "image/jpeg", 0.85); });
    }, function () { return {blob: file, name: file.name, type: file.type}; });
  }
  function upload(th, bytes) {
    return fetch(URL0 + "/ch/up?id=" + encodeURIComponent(th.i), {method: "POST", headers: {"content-type": "application/octet-stream"}, body: bytes, credentials: "omit", referrerPolicy: "no-referrer"})
      .then(function (r) { return r.json().catch(function () { return {ok: false}; }).then(function (j) { j.status = r.status; return j; }); }).catch(function () { return {ok: false, e: "net"}; });
  }
  function sendFile(th, side, file, caption) {
    if (!Object.prototype.hasOwnProperty.call(MIMES, file.type)) return Promise.resolve({ok: false, e: "type"});
    if (file.size > 14000000) return Promise.resolve({ok: false, e: "big"});
    return shrink(file).then(function (o) {
      if (o.blob.size > MAXRAW) return {ok: false, e: "big"};
      return o.blob.arrayBuffer().then(function (buf) { return encBytes(th, new Uint8Array(buf)); }).then(function (eb) { return upload(th, eb); }).then(function (u) {
        if (!u.ok) return u;
        return send(th, side, caption || "", {i: u.f, n: o.name || "document", s: o.blob.size, m: o.type});
      });
    });
  }
  function download(th, f) {
    return fetch(URL0 + "/ch/dl?id=" + encodeURIComponent(th.i) + "&f=" + encodeURIComponent(f.i), {credentials: "omit", referrerPolicy: "no-referrer"}).then(function (r) { if (!r.ok) throw new Error("gone"); return r.arrayBuffer(); })
      .then(function (buf) { return decBytes(th, buf); }).then(function (pt) { return new Blob([pt], {type: f.m}); });
  }
  function fsize(n) { return n >= 1048576 ? (n / 1048576).toFixed(1) + " MB" : Math.max(1, Math.round(n / 1024)) + " KB"; }

  /* ---- a traveller starts a chat with a provider without any account (release 249) ----
     The provider has a key pair. The traveller makes a new chat key, locks it with the provider's public key and drops it in the provider's inbox.
     Only the provider's phone can unlock it, so the server never sees the chat key. */
  var ECP = {name: "ECDH", namedCurve: "P-256"};
  function okIb(x) { return !!x && typeof x === "object" && /^[a-z0-9]{16,24}$/.test(x.i || "") && /^[A-Za-z0-9_-]{80,100}$/.test(x.pk || ""); }
  function inboxNew() {
    var tk = b64(rnd(24));
    return crypto.subtle.generateKey(ECP, true, ["deriveKey"]).then(function (kp) {
      return Promise.all([crypto.subtle.exportKey("jwk", kp.privateKey), crypto.subtle.exportKey("raw", kp.publicKey)]).then(function (r) { return {i: newThread().i, tk: tk, sk: r[0], pk: b64(r[1]), last: 0}; });
    });
  }
  function wrapKey(pk, th) {
    return Promise.all([crypto.subtle.generateKey(ECP, true, ["deriveKey"]), crypto.subtle.importKey("raw", unb64(pk), ECP, false, [])]).then(function (r) {
      var eph = r[0];
      return crypto.subtle.deriveKey({name: "ECDH", public: r[1]}, eph.privateKey, {name: "AES-GCM", length: 256}, false, ["encrypt"]).then(function (ak) {
        var iv = rnd(12);
        return crypto.subtle.encrypt({name: "AES-GCM", iv: iv, additionalData: enc.encode(th.i)}, ak, unb64(th.k)).then(function (ct) {
          return crypto.subtle.exportKey("raw", eph.publicKey).then(function (e) { return {e: b64(e), iv: b64(iv), ct: b64(ct)}; });
        });
      });
    });
  }
  function unwrapKey(inb, tid, w) {
    return Promise.all([crypto.subtle.importKey("jwk", inb.sk, ECP, false, ["deriveKey"]), crypto.subtle.importKey("raw", unb64(w.e), ECP, false, [])]).then(function (r) {
      return crypto.subtle.deriveKey({name: "ECDH", public: r[1]}, r[0], {name: "AES-GCM", length: 256}, false, ["decrypt"]);
    }).then(function (ak) { return crypto.subtle.decrypt({name: "AES-GCM", iv: unb64(w.iv), additionalData: enc.encode(tid)}, ak, unb64(w.ct)); }).then(function (pt) { return {i: tid, k: b64(pt)}; });
  }
  function ttGet() { try { var a = JSON.parse(localStorage.getItem("vg-tt") || "[]"); return Array.isArray(a) ? a.filter(function (x) { return okTh(x); }).slice(0, 20) : []; } catch (e) { return []; } }
  function ttSave(th, name) { try { var a = ttGet().filter(function (x) { return x.i !== th.i; }); a.unshift({i: th.i, k: th.k, n: String(name || "").slice(0, 80), ts: Date.now()}); localStorage.setItem("vg-tt", JSON.stringify(a.slice(0, 20))); } catch (e) {} }
  function talkLink(th, name) { return new URL("talk.html", location.href).href + "#t=" + b64(enc.encode(JSON.stringify({i: th.i, k: th.k, n: String(name || "").slice(0, 80)}))); }
  function talkParse(h) { try { var o = JSON.parse(dec.decode(unb64(String(h).replace(/^#t=/, "")))); return okTh(o) ? {i: o.i, k: o.k, n: String(o.n || "").slice(0, 80)} : null; } catch (e) { return null; } }
  function contact(ib, name, text) {
    var th = newThread();
    return wrapKey(ib.pk, th).then(function (w) { return post("/ch/in/put", {ib: ib.i, tid: th.i, wk: w}); }).then(function (j) {
      if (!j.ok) return j;
      return send(th, "c", (name ? T("Name: ", "Nom : ") + name + "\n" : "") + text).then(function (m) { if (!m.ok) return m; ttSave(th, ib.n || ""); return {ok: true, th: th}; });
    });
  }
  function inboxSync(inb) {
    return post("/ch/in/get", {ib: inb.i, after: inb.last || 0}).then(function (j) {
      if (!j.ok) return {ok: false};
      var last = inb.last || 0;
      return Promise.all((j.m || []).map(function (m) { if (m.ts > last) last = m.ts; return unwrapKey(inb, m.tid, m).then(function (th) { return {i: th.i, k: th.k, ts: m.ts}; }, function () { return null; }); })).then(function (l) { return {ok: true, items: l.filter(Boolean), last: last}; });
    });
  }
  function inboxReg(inb) { return pushSub(false).then(function (sub) { if (!sub) return false; return post("/ch/in/reg", {ib: inb.i, tk: inb.tk, ep: sub.endpoint}).then(function (j) { return !!j.ok; }); }); }
  function inboxEnable(inb) {
    if (!("Notification" in window)) return Promise.resolve(false);
    return Notification.requestPermission().then(function (p) { if (p !== "granted") return false; return pushSub(true).then(function (sub) { if (!sub) return false; return post("/ch/in/reg", {ib: inb.i, tk: inb.tk, ep: sub.endpoint}).then(function (j) { return !!j.ok; }); }); }).catch(function () { return false; });
  }
  function inboxDel(inb, tid) { return post("/ch/in/del", {ib: inb.i, tk: inb.tk, tid: tid}); }
  /* the form a traveller sees: name, first message, send */
  function startForm(ib) {
    var w = mk("div", null, "margin:8px 0");
    w.appendChild(mk("p", T("Write to " + (ib.n || "this provider") + ". Your messages are encrypted on your phone. Only you and the provider can read them. They are deleted after 90 days. Do not send passport numbers or payment details in the first message.", "Écrivez à " + (ib.n || "ce prestataire") + ". Vos messages sont chiffrés sur votre téléphone. Seuls vous et le prestataire pouvez les lire. Ils sont supprimés après 90 jours. N’envoyez pas de numéro de passeport ni de données de paiement dans le premier message."), "margin:0 0 8px;font-size:.88rem;color:var(--mute,#3f3260)"));
    var css = "width:100%;box-sizing:border-box;margin:0 0 8px;font:inherit;font-size:max(16px,1em);padding:10px;border-radius:12px;border:1px solid var(--line,#9d88cc)";
    var ni = mk("input", null, css); ni.type = "text"; ni.maxLength = 60; ni.placeholder = T("Your name", "Votre nom"); ni.setAttribute("aria-label", ni.placeholder);
    var ta = mk("textarea", null, css); ta.rows = 3; ta.maxLength = 800; ta.placeholder = T("What do you need? Dates, destination, number of people.", "De quoi avez-vous besoin ? Dates, destination, nombre de personnes."); ta.setAttribute("aria-label", ta.placeholder);
    var st = mk("p", "", "margin:6px 0;font-size:.88rem"); st.setAttribute("role", "status");
    var sb = mk("button", T("Send", "Envoyer"), "font:600 1rem system-ui,sans-serif;border-radius:14px;padding:11px 18px;border:1px solid var(--stamp,#4a1388);background:var(--stamp,#4a1388);color:var(--paper,#fff);cursor:pointer"); sb.type = "button";
    sb.addEventListener("click", function () {
      if (!ni.value.trim() || !ta.value.trim()) { st.textContent = T("Write your name and a message.", "Écrivez votre nom et un message."); return; }
      sb.disabled = true; st.textContent = T("Sending...", "Envoi...");
      contact(ib, ni.value.trim(), ta.value.trim()).then(function (r) {
        if (r.ok) { location.href = talkLink(r.th, ib.n || ""); return; }
        sb.disabled = false; st.textContent = r.e === "wait" ? T("Too many messages today. Try again tomorrow.", "Trop de messages aujourd’hui. Réessayez demain.") : r.e === "nodb" ? T("Messages are not available yet.", "Les messages ne sont pas encore disponibles.") : T("Not sent. Check your connection and try again.", "Non envoyé. Vérifiez votre connexion et réessayez.");
      });
    });
    [ni, ta, sb, st].forEach(function (e) { w.appendChild(e); });
    return w;
  }
  function seenGet(id) { try { return +localStorage.getItem("vg-chs-" + id) || 0; } catch (e) { return 0; } }
  function seenSet(id, n) { try { localStorage.setItem("vg-chs-" + id, String(n)); } catch (e) {} }
  function stat(ids) { return post("/ch/stat", {ids: ids}).then(function (j) { return j.ok ? j.t : null; }); }
  function pushSub(create) {
    if (!("serviceWorker" in navigator) || !("PushManager" in window)) return Promise.resolve(null);
    return navigator.serviceWorker.register("sw.js").then(function () { return navigator.serviceWorker.ready; }).then(function (reg) {
      return reg.pushManager.getSubscription().then(function (sub) { if (sub || !create) return sub; return reg.pushManager.subscribe({userVisibleOnly: true, applicationServerKey: unb64(VAPID)}); });
    }).catch(function () { return null; });
  }
  function reg(th, side, kind) { return pushSub(false).then(function (sub) { if (!sub) return false; return post("/ch/reg", {id: th.i, s: side, k: kind || "", ep: sub.endpoint}).then(function (j) { return !!j.ok; }); }); }
  function enable(th, side, kind) {
    if (!("Notification" in window)) return Promise.resolve(false);
    return Notification.requestPermission().then(function (p) { if (p !== "granted") return false; return pushSub(true).then(function (sub) { if (!sub) return false; return post("/ch/reg", {id: th.i, s: side, k: kind || "", ep: sub.endpoint}).then(function (j) { return !!j.ok; }); }); }).catch(function () { return false; });
  }
  function mk(t, x, st) { var e = document.createElement(t); if (x != null) e.textContent = x; if (st) e.style.cssText = st; return e; }
  function fmt(ts) { try { var d = new Date(ts); return d.toLocaleDateString(lang() === "fr" ? "fr-FR" : "en-GB", {day: "numeric", month: "short"}) + " " + d.toLocaleTimeString(lang() === "fr" ? "fr-FR" : "en-GB", {hour: "2-digit", minute: "2-digit"}); } catch (e) { return ""; } }
  /* a chat panel: opts = {th, side ("a" agency / "c" client or provider), other (name of the other person), notify (show the alert button)} */
  function panel(opts) {
    var th = opts.th, side = opts.side, root = mk("div", null, "margin:8px 0"), list = mk("div", null, "max-height:320px;overflow-y:auto;display:flex;flex-direction:column;gap:6px;padding:8px;border:1px solid var(--line,#9d88cc);border-radius:12px;background:var(--paper,#ece3fa)");
    list.setAttribute("role", "log"); list.setAttribute("aria-live", "polite");
    var st = mk("p", "", "margin:6px 0;font-size:.88rem;color:var(--mute,#3f3260)"); st.setAttribute("role", "status");
    var ta = mk("textarea"); ta.rows = 2; ta.maxLength = 1000; ta.placeholder = T("Write a message", "Écrivez un message"); ta.setAttribute("aria-label", ta.placeholder);
    ta.style.cssText = "width:100%;box-sizing:border-box;margin-top:8px;font:inherit;font-size:max(16px,1em);padding:10px;border-radius:12px;border:1px solid var(--line,#9d88cc)";
    var sb = mk("button", T("Send", "Envoyer"), "margin-top:6px;font:600 1rem system-ui,sans-serif;border-radius:14px;padding:11px 18px;border:1px solid var(--stamp,#4a1388);background:var(--stamp,#4a1388);color:var(--paper,#fff);cursor:pointer"); sb.type = "button";
    var last = 0, timer = null, busy = false, shown = {};
    root.appendChild(mk("p", T("Messages are encrypted on your phone. Only you and the other person can read them. They are deleted after 90 days.", "Les messages sont chiffrés sur votre téléphone. Vous seul et l’autre personne pouvez les lire. Ils sont supprimés après 90 jours."), "margin:0 0 6px;font-size:.85rem;color:var(--mute,#3f3260)"));
    root.appendChild(list); root.appendChild(st); root.appendChild(ta); root.appendChild(sb);
    var fi = mk("input"); fi.type = "file"; fi.accept = "image/*,application/pdf,.doc,.docx"; fi.style.display = "none"; fi.setAttribute("aria-label", T("Choose a document", "Choisir un document"));
    var ab = mk("button", T("Attach a document", "Joindre un document"), "margin:6px 0 0 8px;font:600 .95rem system-ui,sans-serif;border-radius:14px;padding:10px 14px;border:1px solid var(--stamp,#4a1388);background:transparent;color:var(--stamp,#4a1388);cursor:pointer"); ab.type = "button";
    ab.addEventListener("click", function () { fi.click(); });
    fi.addEventListener("change", function () {
      var f = fi.files && fi.files[0]; fi.value = ""; if (!f) return;
      ab.disabled = true; st.textContent = T("Encrypting and sending the document...", "Chiffrement et envoi du document...");
      sendFile(th, side, f, ta.value.trim()).then(function (j) {
        ab.disabled = false;
        if (j.ok) { ta.value = ""; st.textContent = ""; if (list.firstChild && list.firstChild.tagName === "P") list.removeChild(list.firstChild); refresh(); }
        else st.textContent = j.e === "nofiles" ? T("Documents are not set up on the server yet.", "Les documents ne sont pas encore activés sur le serveur.") : j.e === "type" ? T("Send a photo, a PDF or a Word file.", "Envoyez une photo, un PDF ou un fichier Word.") : j.e === "big" ? T("This file is too big (4.5 MB maximum). Send a smaller one.", "Ce fichier est trop gros (4,5 Mo maximum). Envoyez-en un plus petit.") : j.e === "wait" ? T("Too many files today. Try again tomorrow.", "Trop de fichiers aujourd’hui. Réessayez demain.") : T("Not sent. Check your connection and try again.", "Non envoyé. Vérifiez votre connexion et réessayez.");
      });
    });
    root.appendChild(ab); root.appendChild(fi);
    if (opts.notify) {
      var nb = mk("button", T("Alert me when there is a reply", "Me prévenir en cas de réponse"), "margin:6px 0 0 8px;font:600 .95rem system-ui,sans-serif;border-radius:14px;padding:10px 14px;border:1px solid var(--stamp,#4a1388);background:transparent;color:var(--stamp,#4a1388);cursor:pointer"); nb.type = "button";
      nb.addEventListener("click", function () { enable(th, side, opts.kind).then(function (ok) { st.textContent = ok ? T("Alerts are on.", "Les alertes sont activées.") : T("Alerts could not be turned on. Allow notifications for this site.", "Impossible d’activer les alertes. Autorisez les notifications pour ce site."); if (ok) { nb.style.display = "none"; if (opts.onEnable) opts.onEnable(); } }); });
      root.appendChild(nb);
    }
    function add(m) {
      if (shown[m.seq]) return; shown[m.seq] = 1;
      var mine = m.s === side, b = mk("div", null, "max-width:85%;padding:8px 12px;border-radius:14px;align-self:" + (mine ? "flex-end" : "flex-start") + ";background:" + (mine ? "var(--stamp,#4a1388)" : "var(--card,#fff)") + ";color:" + (mine ? "var(--paper,#fff)" : "var(--ink,#10042a)") + ";border:1px solid var(--line,#9d88cc);white-space:pre-wrap;overflow-wrap:anywhere");
      if (m.t || m.bad || !m.f) b.appendChild(mk("span", m.bad ? T("(message could not be read)", "(message illisible)") : m.t));
      if (m.f) {
        var fb = mk("div", null, "margin-top:" + (m.t ? "6px" : "0")); fb.appendChild(mk("strong", m.f.n)); fb.appendChild(mk("span", " (" + fsize(m.f.s) + ")", "opacity:.8"));
        var row = mk("div", null, "margin-top:4px"), ob = mk("button", /^image\//.test(m.f.m) ? T("Show", "Afficher") : T("Save", "Enregistrer"), "font:600 .9rem system-ui,sans-serif;border-radius:12px;padding:6px 12px;border:1px solid currentColor;background:transparent;color:inherit;cursor:pointer"); ob.type = "button";
        ob.addEventListener("click", function () {
          ob.disabled = true; st.textContent = T("Opening...", "Ouverture...");
          download(th, m.f).then(function (bl) {
            ob.disabled = false; st.textContent = ""; var u = URL.createObjectURL(bl);
            if (/^image\//.test(m.f.m)) { var im = document.createElement("img"); im.src = u; im.alt = m.f.n; im.style.cssText = "max-width:100%;border-radius:8px;margin-top:6px;display:block"; fb.appendChild(im); ob.style.display = "none"; }
            else { var a = document.createElement("a"); a.href = u; a.download = m.f.n; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 60000); }
          }, function () { ob.disabled = false; st.textContent = T("The file is no longer available (kept 90 days).", "Le fichier n’est plus disponible (gardé 90 jours)."); });
        });
        row.appendChild(ob); fb.appendChild(row); b.appendChild(fb);
      }
      b.appendChild(mk("div", fmt(m.ts), "font-size:.72rem;opacity:.75;margin-top:2px;text-align:right"));
      list.appendChild(b); if (m.seq > last) last = m.seq;
    }
    function refresh() {
      if (busy) return Promise.resolve(); busy = true;
      return get(th, last).then(function (r) {
        busy = false;
        if (!r.ok) { st.textContent = r.e === "nodb" ? T("Messages are not set up on the server yet.", "Les messages ne sont pas encore activés sur le serveur.") : T("No connection. Trying again.", "Pas de connexion. Nouvel essai."); return; }
        if (st.textContent && !/Alerts|alertes/.test(st.textContent)) st.textContent = "";
        var was = list.scrollTop + list.clientHeight >= list.scrollHeight - 30, n0 = list.children.length;
        r.m.forEach(add);
        if (r.m.length) { seenSet(th.i, last); if (was || !n0) list.scrollTop = list.scrollHeight; }
        if (!n0 && !r.m.length) list.appendChild(mk("p", T("No messages yet. Say hello.", "Aucun message pour l’instant. Dites bonjour."), "margin:0;font-size:.9rem;color:var(--mute,#3f3260)"));
      });
    }
    function tick() { if (!root.isConnected) { clearInterval(timer); timer = null; return; } if (!document.hidden) refresh(); }
    sb.addEventListener("click", function () {
      var t = ta.value.trim(); if (!t) return; sb.disabled = true; st.textContent = T("Sending...", "Envoi...");
      send(th, side, t).then(function (j) {
        sb.disabled = false;
        if (j.ok) { ta.value = ""; st.textContent = ""; if (list.firstChild && list.firstChild.tagName === "P") list.removeChild(list.firstChild); refresh(); }
        else st.textContent = j.e === "wait" ? T("Too many messages today. Try again tomorrow.", "Trop de messages aujourd’hui. Réessayez demain.") : T("Not sent. Check your connection and try again.", "Non envoyé. Vérifiez votre connexion et réessayez.");
      });
    });
    document.addEventListener("visibilitychange", function () { if (!document.hidden && root.isConnected) refresh(); });
    return {el: root, start: function () { refresh(); if (!timer) timer = setInterval(tick, 15000); }, refresh: refresh};
  }
  return {okIb: okIb, inboxNew: inboxNew, inboxSync: inboxSync, inboxReg: inboxReg, inboxEnable: inboxEnable, inboxDel: inboxDel, startForm: startForm, ttGet: ttGet, ttSave: ttSave, talkLink: talkLink, talkParse: talkParse, contact: contact, sendFile: sendFile, download: download, newThread: newThread, okTh: okTh, encrypt: encrypt, decrypt: decrypt, send: send, get: get, stat: stat, seenGet: seenGet, seenSet: seenSet, reg: reg, enable: enable, panel: panel, _b64: b64};
})();
