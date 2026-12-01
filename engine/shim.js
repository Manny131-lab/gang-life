// Outside a browser (Node, Unreal/Puerts) the bundle still expects a few browser names to exist at
// load time. These stand-ins are inert: the engine never draws, and saves go through the API.
(function () {
  var g = globalThis;
  if (typeof g.window === 'undefined') g.window = g;
  if (typeof g.localStorage === 'undefined') {
    var mem = {};
    g.localStorage = { getItem: function (k) { return Object.prototype.hasOwnProperty.call(mem, k) ? mem[k] : null; }, setItem: function (k, v) { mem[k] = String(v); }, removeItem: function (k) { delete mem[k]; } };
  }
  if (typeof g.sessionStorage === 'undefined') g.sessionStorage = g.localStorage;
  if (typeof g.document === 'undefined') {
    var el = function () { return { style: {}, dataset: {}, classList: { add: function () {}, remove: function () {}, toggle: function () {} }, setAttribute: function () {}, appendChild: function () {}, addEventListener: function () {}, querySelector: function () { return null; }, remove: function () {} }; };
    g.document = { createElement: el, createTextNode: el, getElementById: function () { return null; }, querySelector: function () { return null; }, addEventListener: function () {}, documentElement: el(), body: el(), head: el() };
  }
  if (typeof g.navigator === 'undefined') g.navigator = { userAgent: 'gang-life-engine' };
  if (typeof g.matchMedia === 'undefined') g.matchMedia = function () { return { matches: false, addEventListener: function () {}, removeEventListener: function () {} }; };
  if (typeof g.performance === 'undefined') g.performance = { now: function () { return Date.now(); } };
})();
