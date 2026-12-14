// Runs the canvas boards (scenes/*.dc.html) on the real page.
//
// A board is markup with {{placeholders}}, <sc-for list="{{items}}" as="x"> loops and hooks, plus a class with
// renderVals(), setState(), componentDidMount() and componentWillUnmount(). build.mjs turns the hooks into
// data-dc-ref="name", data-dc-on-<event>="name" and data-dc-style="..." so nothing inline runs, and wraps each
// board's class in DC.define(id, class ...). This file draws a board into its section and keeps it up to date.
(function () {
  'use strict';

  var HOLE = /\{\{\s*([\w$.]+)\s*\}\}/g;
  var has = function (s) { return s.indexOf('{{') >= 0; };
  var get = function (scope, path) {
    var p = path.split('.'), v = scope[p[0]];
    for (var i = 1; i < p.length && v != null; i++) v = v[p[i]];
    return v;
  };
  var fill = function (text, scope) {
    return text.replace(HOLE, function (_, p) { var v = get(scope, p); return v == null ? '' : String(v); });
  };
  var slice = function (list) { return Array.prototype.slice.call(list); };

  // "a: 1; --b: 2" as { a: '1', '--b': '2' }
  function parseStyle(text) {
    var out = {};
    text.split(';').forEach(function (d) {
      var i = d.indexOf(':');
      if (i < 0) return;
      var k = d.slice(0, i).trim(), v = d.slice(i + 1).trim();
      if (k) out[k] = v;
    });
    return out;
  }

  // Walks a node and collects the functions that bring it up to date for a given set of values.
  function walk(n, binds) {
    if (n.nodeType === 3) {
      if (!has(n.data)) return;
      var text = n.data, lastT = null;
      binds.push(function (sc) { var v = fill(text, sc); if (v !== lastT) { n.data = v; lastT = v; } });
      return;
    }
    if (n.nodeType !== 1) return;
    if (n.localName === 'sc-for') { loop(n, binds); return; }
    slice(n.attributes).forEach(function (a) { attribute(n, a.name, a.value, binds); });
    slice(n.childNodes).forEach(function (c) { walk(c, binds); });
  }

  function attribute(n, name, val, binds) {
    if (name === 'data-dc-ref') {
      n.removeAttribute(name);
      var done = false;
      binds.push(function (sc) { if (done) return; var f = get(sc, val); if (typeof f === 'function') { done = true; f(n); } });
    } else if (name.indexOf('data-dc-on-') === 0) {
      n.removeAttribute(name);
      var cur = null;
      n.addEventListener(name.slice(11), function (e) { var f = cur && get(cur, val); if (typeof f === 'function') f(e); });
      binds.push(function (sc) { cur = sc; });
    } else if (name === 'data-dc-style') {
      n.removeAttribute(name);
      var lastS = null, keys = [];
      binds.push(function (sc) {
        var v = fill(val, sc);
        if (v === lastS) return;
        lastS = v;
        var next = parseStyle(v);
        keys.forEach(function (k) { if (!(k in next)) n.style.removeProperty(k); });
        keys = Object.keys(next);
        keys.forEach(function (k) { n.style.setProperty(k, next[k]); });
      });
    } else if (has(val)) {
      // drawing attributes with placeholders arrive as data-dc-attr-<name>, so the browser never reads a half-made path
      var real = name.indexOf('data-dc-attr-') === 0 ? name.slice(13) : name, lastA = null;
      if (real !== name) n.removeAttribute(name);
      binds.push(function (sc) { var v = fill(val, sc); if (v !== lastA) { n.setAttribute(real, v); lastA = v; } });
    }
  }

  // <sc-for list="{{items}}" as="x">: its children once per item, in place of the loop element.
  function loop(el, binds) {
    var m = /\{\{\s*([\w$.]+)\s*\}\}/.exec(el.getAttribute('list') || ''), path = m ? m[1] : '';
    var as = el.getAttribute('as') || 'item';
    var proto = slice(el.childNodes);
    var end = document.createComment('/sc-for');
    el.parentNode.replaceChild(end, el);
    var items = [];
    binds.push(function (sc) {
      var list = get(sc, path) || [];
      while (items.length > list.length) {
        var gone = items.pop();
        while (gone.start.nextSibling && gone.start.nextSibling !== end) gone.start.parentNode.removeChild(gone.start.nextSibling);
        gone.start.parentNode.removeChild(gone.start);
      }
      for (var i = 0; i < list.length; i++) {
        var scope = Object.create(sc);
        scope[as] = list[i];
        var it = items[i];
        if (!it) {
          it = items[i] = { start: document.createComment('item'), binds: [] };
          end.parentNode.insertBefore(it.start, end);
          var nodes = proto.map(function (x) { var c = x.cloneNode(true); end.parentNode.insertBefore(c, end); return c; });
          nodes.forEach(function (c) { walk(c, it.binds); });
        }
        for (var j = 0; j < it.binds.length; j++) it.binds[j](scope);
      }
    });
  }

  // What each board's class extends.
  class DCLogic {
    constructor(props) { this.props = props || {}; this.state = {}; }
    setState(part) {
      var p = typeof part === 'function' ? part(this.state) : part;
      this.state = Object.assign({}, this.state, p);
      if (this.__queue) this.__queue();
    }
  }
  window.DCLogic = DCLogic;

  var defs = {};
  window.DC = {
    define: function (id, C) { defs[id] = C; },
    // Draws board `id` from <template id="t-id"> into host and starts it. The first frames are drawn hidden and
    // without transitions, so a board that opens on its finished picture and then rewinds never shows it.
    // With { held: true } the board is built and set up now (its 3D, its pictures, its film), but its clock stays on its
    // first moment until wake() is called, so it plays from the start when someone arrives at it.
    mount: function (id, host, opts) {
      var C = defs[id], tpl = document.getElementById('t-' + id);
      if (!C || !tpl) throw new Error('No board ' + id);
      host.classList.add('dc-boot');
      var frag = tpl.content.cloneNode(true), nodes = slice(frag.childNodes);
      host.appendChild(frag);
      var binds = [];
      nodes.forEach(function (n) { walk(n, binds); });
      var c = new C({}), queued = false, renders = 0;
      var render = function () {
        queued = false;
        renders++;
        var vals = c.renderVals() || {};
        for (var i = 0; i < binds.length; i++) binds[i](vals);
      };
      c.__queue = function () { if (!queued) { queued = true; Promise.resolve().then(render); } };
      render();
      // a board that cannot start fully (no 3D in this browser, say) still shows its words and links
      if (c.componentDidMount) { try { c.componentDidMount(); } catch (e) { if (window.console) console.error('Board ' + id + ' could not start fully:', e); } }
      if (opts && opts.held) hold(c);
      var start = performance.now();
      (function reveal() {
        if (renders < 2 && performance.now() - start < 200) return setTimeout(reveal, 16);
        void host.offsetHeight;
        requestAnimationFrame(function () { host.classList.remove('dc-boot'); });
      })();
      return c;
    },
    // Lets a held board's clock run, from its first moment.
    wake: function (c) {
      if (!c || !c.held) return;
      c.held = false;
      if ('__v0' in c) { var v0 = c.__v0; delete c.__v0; delete c.vt; c.vt = v0; }
      c.last = performance.now();
      if (c.setState) c.setState({ T: c.vt });
    }
  };

  // A board's clock is its `vt` (seconds since it started) and `last` (when vt last moved). While held, vt reads as its first
  // value and ignores the board's own ticks. A board with no such clock (the film keeps its own, and waits until it is seen)
  // is only marked held.
  function hold(c) {
    c.held = true;
    if (typeof c.vt !== 'number') return;
    var v0 = c.vt;
    c.__v0 = v0;
    Object.defineProperty(c, 'vt', { configurable: true, enumerable: true, get: function () { return v0; }, set: function () {} });
  }
})();
