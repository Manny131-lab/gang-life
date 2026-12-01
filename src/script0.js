var GLV9 = (() => {
  var __create = Object.create;
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getProtoOf = Object.getPrototypeOf;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __commonJS = (cb, mod) => function __require() {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  };
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
    // If the importer is in node compatibility mode or this is not an ESM
    // file that has been converted to a CommonJS file using a Babel-
    // compatible transform (i.e. "__esModule" has not been set), then set
    // "default" to the CommonJS "module.exports" for node compatibility.
    isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
    mod
  ));
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // node_modules/lz-string/libs/lz-string.js
  var require_lz_string = __commonJS({
    "node_modules/lz-string/libs/lz-string.js"(exports, module) {
      var LZString = function() {
        var f = String.fromCharCode;
        var keyStrBase64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=";
        var keyStrUriSafe = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+-$";
        var baseReverseDic = {};
        function getBaseValue(alphabet, character) {
          if (!baseReverseDic[alphabet]) {
            baseReverseDic[alphabet] = {};
            for (var i = 0; i < alphabet.length; i++) {
              baseReverseDic[alphabet][alphabet.charAt(i)] = i;
            }
          }
          return baseReverseDic[alphabet][character];
        }
        var LZString2 = {
          compressToBase64: function(input) {
            if (input == null) return "";
            var res = LZString2._compress(input, 6, function(a) {
              return keyStrBase64.charAt(a);
            });
            switch (res.length % 4) {
              // To produce valid Base64
              default:
              // When could this happen ?
              case 0:
                return res;
              case 1:
                return res + "===";
              case 2:
                return res + "==";
              case 3:
                return res + "=";
            }
          },
          decompressFromBase64: function(input) {
            if (input == null) return "";
            if (input == "") return null;
            return LZString2._decompress(input.length, 32, function(index) {
              return getBaseValue(keyStrBase64, input.charAt(index));
            });
          },
          compressToUTF16: function(input) {
            if (input == null) return "";
            return LZString2._compress(input, 15, function(a) {
              return f(a + 32);
            }) + " ";
          },
          decompressFromUTF16: function(compressed) {
            if (compressed == null) return "";
            if (compressed == "") return null;
            return LZString2._decompress(compressed.length, 16384, function(index) {
              return compressed.charCodeAt(index) - 32;
            });
          },
          //compress into uint8array (UCS-2 big endian format)
          compressToUint8Array: function(uncompressed) {
            var compressed = LZString2.compress(uncompressed);
            var buf = new Uint8Array(compressed.length * 2);
            for (var i = 0, TotalLen = compressed.length; i < TotalLen; i++) {
              var current_value = compressed.charCodeAt(i);
              buf[i * 2] = current_value >>> 8;
              buf[i * 2 + 1] = current_value % 256;
            }
            return buf;
          },
          //decompress from uint8array (UCS-2 big endian format)
          decompressFromUint8Array: function(compressed) {
            if (compressed === null || compressed === void 0) {
              return LZString2.decompress(compressed);
            } else {
              var buf = new Array(compressed.length / 2);
              for (var i = 0, TotalLen = buf.length; i < TotalLen; i++) {
                buf[i] = compressed[i * 2] * 256 + compressed[i * 2 + 1];
              }
              var result = [];
              buf.forEach(function(c) {
                result.push(f(c));
              });
              return LZString2.decompress(result.join(""));
            }
          },
          //compress into a string that is already URI encoded
          compressToEncodedURIComponent: function(input) {
            if (input == null) return "";
            return LZString2._compress(input, 6, function(a) {
              return keyStrUriSafe.charAt(a);
            });
          },
          //decompress from an output of compressToEncodedURIComponent
          decompressFromEncodedURIComponent: function(input) {
            if (input == null) return "";
            if (input == "") return null;
            input = input.replace(/ /g, "+");
            return LZString2._decompress(input.length, 32, function(index) {
              return getBaseValue(keyStrUriSafe, input.charAt(index));
            });
          },
          compress: function(uncompressed) {
            return LZString2._compress(uncompressed, 16, function(a) {
              return f(a);
            });
          },
          _compress: function(uncompressed, bitsPerChar, getCharFromInt) {
            if (uncompressed == null) return "";
            var i, value, context_dictionary = {}, context_dictionaryToCreate = {}, context_c = "", context_wc = "", context_w = "", context_enlargeIn = 2, context_dictSize = 3, context_numBits = 2, context_data = [], context_data_val = 0, context_data_position = 0, ii;
            for (ii = 0; ii < uncompressed.length; ii += 1) {
              context_c = uncompressed.charAt(ii);
              if (!Object.prototype.hasOwnProperty.call(context_dictionary, context_c)) {
                context_dictionary[context_c] = context_dictSize++;
                context_dictionaryToCreate[context_c] = true;
              }
              context_wc = context_w + context_c;
              if (Object.prototype.hasOwnProperty.call(context_dictionary, context_wc)) {
                context_w = context_wc;
              } else {
                if (Object.prototype.hasOwnProperty.call(context_dictionaryToCreate, context_w)) {
                  if (context_w.charCodeAt(0) < 256) {
                    for (i = 0; i < context_numBits; i++) {
                      context_data_val = context_data_val << 1;
                      if (context_data_position == bitsPerChar - 1) {
                        context_data_position = 0;
                        context_data.push(getCharFromInt(context_data_val));
                        context_data_val = 0;
                      } else {
                        context_data_position++;
                      }
                    }
                    value = context_w.charCodeAt(0);
                    for (i = 0; i < 8; i++) {
                      context_data_val = context_data_val << 1 | value & 1;
                      if (context_data_position == bitsPerChar - 1) {
                        context_data_position = 0;
                        context_data.push(getCharFromInt(context_data_val));
                        context_data_val = 0;
                      } else {
                        context_data_position++;
                      }
                      value = value >> 1;
                    }
                  } else {
                    value = 1;
                    for (i = 0; i < context_numBits; i++) {
                      context_data_val = context_data_val << 1 | value;
                      if (context_data_position == bitsPerChar - 1) {
                        context_data_position = 0;
                        context_data.push(getCharFromInt(context_data_val));
                        context_data_val = 0;
                      } else {
                        context_data_position++;
                      }
                      value = 0;
                    }
                    value = context_w.charCodeAt(0);
                    for (i = 0; i < 16; i++) {
                      context_data_val = context_data_val << 1 | value & 1;
                      if (context_data_position == bitsPerChar - 1) {
                        context_data_position = 0;
                        context_data.push(getCharFromInt(context_data_val));
                        context_data_val = 0;
                      } else {
                        context_data_position++;
                      }
                      value = value >> 1;
                    }
                  }
                  context_enlargeIn--;
                  if (context_enlargeIn == 0) {
                    context_enlargeIn = Math.pow(2, context_numBits);
                    context_numBits++;
                  }
                  delete context_dictionaryToCreate[context_w];
                } else {
                  value = context_dictionary[context_w];
                  for (i = 0; i < context_numBits; i++) {
                    context_data_val = context_data_val << 1 | value & 1;
                    if (context_data_position == bitsPerChar - 1) {
                      context_data_position = 0;
                      context_data.push(getCharFromInt(context_data_val));
                      context_data_val = 0;
                    } else {
                      context_data_position++;
                    }
                    value = value >> 1;
                  }
                }
                context_enlargeIn--;
                if (context_enlargeIn == 0) {
                  context_enlargeIn = Math.pow(2, context_numBits);
                  context_numBits++;
                }
                context_dictionary[context_wc] = context_dictSize++;
                context_w = String(context_c);
              }
            }
            if (context_w !== "") {
              if (Object.prototype.hasOwnProperty.call(context_dictionaryToCreate, context_w)) {
                if (context_w.charCodeAt(0) < 256) {
                  for (i = 0; i < context_numBits; i++) {
                    context_data_val = context_data_val << 1;
                    if (context_data_position == bitsPerChar - 1) {
                      context_data_position = 0;
                      context_data.push(getCharFromInt(context_data_val));
                      context_data_val = 0;
                    } else {
                      context_data_position++;
                    }
                  }
                  value = context_w.charCodeAt(0);
                  for (i = 0; i < 8; i++) {
                    context_data_val = context_data_val << 1 | value & 1;
                    if (context_data_position == bitsPerChar - 1) {
                      context_data_position = 0;
                      context_data.push(getCharFromInt(context_data_val));
                      context_data_val = 0;
                    } else {
                      context_data_position++;
                    }
                    value = value >> 1;
                  }
                } else {
                  value = 1;
                  for (i = 0; i < context_numBits; i++) {
                    context_data_val = context_data_val << 1 | value;
                    if (context_data_position == bitsPerChar - 1) {
                      context_data_position = 0;
                      context_data.push(getCharFromInt(context_data_val));
                      context_data_val = 0;
                    } else {
                      context_data_position++;
                    }
                    value = 0;
                  }
                  value = context_w.charCodeAt(0);
                  for (i = 0; i < 16; i++) {
                    context_data_val = context_data_val << 1 | value & 1;
                    if (context_data_position == bitsPerChar - 1) {
                      context_data_position = 0;
                      context_data.push(getCharFromInt(context_data_val));
                      context_data_val = 0;
                    } else {
                      context_data_position++;
                    }
                    value = value >> 1;
                  }
                }
                context_enlargeIn--;
                if (context_enlargeIn == 0) {
                  context_enlargeIn = Math.pow(2, context_numBits);
                  context_numBits++;
                }
                delete context_dictionaryToCreate[context_w];
              } else {
                value = context_dictionary[context_w];
                for (i = 0; i < context_numBits; i++) {
                  context_data_val = context_data_val << 1 | value & 1;
                  if (context_data_position == bitsPerChar - 1) {
                    context_data_position = 0;
                    context_data.push(getCharFromInt(context_data_val));
                    context_data_val = 0;
                  } else {
                    context_data_position++;
                  }
                  value = value >> 1;
                }
              }
              context_enlargeIn--;
              if (context_enlargeIn == 0) {
                context_enlargeIn = Math.pow(2, context_numBits);
                context_numBits++;
              }
            }
            value = 2;
            for (i = 0; i < context_numBits; i++) {
              context_data_val = context_data_val << 1 | value & 1;
              if (context_data_position == bitsPerChar - 1) {
                context_data_position = 0;
                context_data.push(getCharFromInt(context_data_val));
                context_data_val = 0;
              } else {
                context_data_position++;
              }
              value = value >> 1;
            }
            while (true) {
              context_data_val = context_data_val << 1;
              if (context_data_position == bitsPerChar - 1) {
                context_data.push(getCharFromInt(context_data_val));
                break;
              } else context_data_position++;
            }
            return context_data.join("");
          },
          decompress: function(compressed) {
            if (compressed == null) return "";
            if (compressed == "") return null;
            return LZString2._decompress(compressed.length, 32768, function(index) {
              return compressed.charCodeAt(index);
            });
          },
          _decompress: function(length, resetValue, getNextValue) {
            var dictionary = [], next, enlargeIn = 4, dictSize = 4, numBits = 3, entry = "", result = [], i, w, bits, resb, maxpower, power, c, data = { val: getNextValue(0), position: resetValue, index: 1 };
            for (i = 0; i < 3; i += 1) {
              dictionary[i] = i;
            }
            bits = 0;
            maxpower = Math.pow(2, 2);
            power = 1;
            while (power != maxpower) {
              resb = data.val & data.position;
              data.position >>= 1;
              if (data.position == 0) {
                data.position = resetValue;
                data.val = getNextValue(data.index++);
              }
              bits |= (resb > 0 ? 1 : 0) * power;
              power <<= 1;
            }
            switch (next = bits) {
              case 0:
                bits = 0;
                maxpower = Math.pow(2, 8);
                power = 1;
                while (power != maxpower) {
                  resb = data.val & data.position;
                  data.position >>= 1;
                  if (data.position == 0) {
                    data.position = resetValue;
                    data.val = getNextValue(data.index++);
                  }
                  bits |= (resb > 0 ? 1 : 0) * power;
                  power <<= 1;
                }
                c = f(bits);
                break;
              case 1:
                bits = 0;
                maxpower = Math.pow(2, 16);
                power = 1;
                while (power != maxpower) {
                  resb = data.val & data.position;
                  data.position >>= 1;
                  if (data.position == 0) {
                    data.position = resetValue;
                    data.val = getNextValue(data.index++);
                  }
                  bits |= (resb > 0 ? 1 : 0) * power;
                  power <<= 1;
                }
                c = f(bits);
                break;
              case 2:
                return "";
            }
            dictionary[3] = c;
            w = c;
            result.push(c);
            while (true) {
              if (data.index > length) {
                return "";
              }
              bits = 0;
              maxpower = Math.pow(2, numBits);
              power = 1;
              while (power != maxpower) {
                resb = data.val & data.position;
                data.position >>= 1;
                if (data.position == 0) {
                  data.position = resetValue;
                  data.val = getNextValue(data.index++);
                }
                bits |= (resb > 0 ? 1 : 0) * power;
                power <<= 1;
              }
              switch (c = bits) {
                case 0:
                  bits = 0;
                  maxpower = Math.pow(2, 8);
                  power = 1;
                  while (power != maxpower) {
                    resb = data.val & data.position;
                    data.position >>= 1;
                    if (data.position == 0) {
                      data.position = resetValue;
                      data.val = getNextValue(data.index++);
                    }
                    bits |= (resb > 0 ? 1 : 0) * power;
                    power <<= 1;
                  }
                  dictionary[dictSize++] = f(bits);
                  c = dictSize - 1;
                  enlargeIn--;
                  break;
                case 1:
                  bits = 0;
                  maxpower = Math.pow(2, 16);
                  power = 1;
                  while (power != maxpower) {
                    resb = data.val & data.position;
                    data.position >>= 1;
                    if (data.position == 0) {
                      data.position = resetValue;
                      data.val = getNextValue(data.index++);
                    }
                    bits |= (resb > 0 ? 1 : 0) * power;
                    power <<= 1;
                  }
                  dictionary[dictSize++] = f(bits);
                  c = dictSize - 1;
                  enlargeIn--;
                  break;
                case 2:
                  return result.join("");
              }
              if (enlargeIn == 0) {
                enlargeIn = Math.pow(2, numBits);
                numBits++;
              }
              if (dictionary[c]) {
                entry = dictionary[c];
              } else {
                if (c === dictSize) {
                  entry = w + w.charAt(0);
                } else {
                  return null;
                }
              }
              result.push(entry);
              dictionary[dictSize++] = w + entry.charAt(0);
              enlargeIn--;
              w = entry;
              if (enlargeIn == 0) {
                enlargeIn = Math.pow(2, numBits);
                numBits++;
              }
            }
          }
        };
        return LZString2;
      }();
      if (typeof define === "function" && define.amd) {
        define(function() {
          return LZString;
        });
      } else if (typeof module !== "undefined" && module != null) {
        module.exports = LZString;
      } else if (typeof angular !== "undefined" && angular != null) {
        angular.module("LZString", []).factory("LZString", function() {
          return LZString;
        });
      }
    }
  });

  // src/v09/index.js
  var index_exports = {};
  __export(index_exports, {
    A: () => assets_exports,
    C: () => commerce_exports,
    J: () => justice_exports,
    MONTHS: () => MONTHS,
    Mu: () => music_exports,
    R: () => romance_exports,
    S: () => streets_exports,
    SCHEMA: () => SCHEMA,
    SECTORS: () => SECTORS,
    VERSION: () => VERSION,
    absWeek: () => absWeek,
    advanceMonth: () => advanceMonth,
    advanceWeek: () => advanceWeek,
    blockerText: () => blockerText,
    draw: () => draw,
    emit: () => emit,
    ensureProfile: () => ensureProfile,
    ensureWorld: () => ensureWorld,
    eventsFor: () => eventsFor,
    freshSeed: () => freshSeed,
    fromAbs: () => fromAbs,
    getEvent: () => getEvent,
    hash32: () => hash32,
    makeJob: () => makeJob,
    monthEndAbs: () => monthEndAbs,
    monthIndexAbs: () => monthIndexAbs,
    monthOfWeek: () => monthOfWeek,
    native: () => native,
    nowAbs: () => nowAbs,
    pack: () => pack,
    pendingReplies: () => pendingReplies,
    perf: () => perf,
    postMessage: () => postMessage,
    replyMessage: () => replyMessage,
    storeBackup: () => storeBackup,
    unpack: () => unpack,
    unread: () => unread,
    withStream: () => withStream
  });

  // src/v09/rng.js
  function hash32(str) {
    let h = 2166136261 >>> 0;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    return h >>> 0;
  }
  function step(s) {
    const n = s + 1831565813 >>> 0;
    let t = n;
    t = Math.imul(t ^ t >>> 15, t | 1);
    t ^= t + Math.imul(t ^ t >>> 7, t | 61);
    return [n, ((t ^ t >>> 14) >>> 0) / 4294967296];
  }
  function ensureRng(w9, seedHint) {
    if (!w9.rng) {
      const seed = seedHint != null ? seedHint >>> 0 : freshSeed();
      w9.rng = { seed, s: {}, draws: 0 };
    }
    return w9.rng;
  }
  function freshSeed() {
    try {
      const a = new Uint32Array(1);
      crypto.getRandomValues(a);
      return a[0] >>> 0;
    } catch {
      return (Date.now() ^ 2654435769) >>> 0;
    }
  }
  function draw(rng, name) {
    let s = rng.s[name];
    if (s == null) s = hash32(rng.seed + ":" + name);
    const [n, v] = step(s);
    rng.s[name] = n;
    rng.draws++;
    return v;
  }
  var nativeRandom = Math.random;
  var depth = 0;
  function withStream(rng, name, fn) {
    const prev = Math.random;
    Math.random = () => draw(rng, name);
    depth++;
    try {
      return fn();
    } finally {
      depth--;
      Math.random = prev;
    }
  }
  var native = () => nativeRandom();
  var rand = (rng, name) => draw(rng, name);
  var chance = (rng, name, p) => draw(rng, name) < p;
  var int = (rng, name, a, b) => a + Math.floor(draw(rng, name) * (b - a + 1));
  var pick = (rng, name, arr) => arr[Math.floor(draw(rng, name) * arr.length)];
  function weighted(rng, name, items) {
    const total = items.reduce((s, it) => s + Math.max(0, it.w), 0);
    if (total <= 0) return null;
    let r = draw(rng, name) * total;
    for (const it of items) {
      r -= Math.max(0, it.w);
      if (r < 0) return it;
    }
    return items[items.length - 1];
  }

  // src/v09/world.js
  var SCHEMA = 11;
  var EVENT_CAP = 1200;
  var INBOX_CAP = 150;
  var absWeek = (year, week2) => year * 52 + (week2 - 1);
  var MONTH_WEEKS = [4, 4, 5, 4, 4, 5, 4, 4, 5, 4, 4, 5];
  var MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  function monthOfWeek(week2) {
    let start = 1;
    for (let i = 0; i < 12; i++) {
      const end = start + MONTH_WEEKS[i] - 1;
      if (week2 <= end) return { m: i, name: MONTHS[i], start, end, weeks: MONTH_WEEKS[i] };
      start = end + 1;
    }
    return { m: 11, name: MONTHS[11], start: 48, end: 52, weeks: 5 };
  }
  var monthIndexAbs = (abs) => {
    const c = fromAbs(abs);
    return c.year * 12 + monthOfWeek(c.week).m;
  };
  function monthEndAbs(st, ctx) {
    const c = ctx.cal(st);
    return absWeek(c.year, monthOfWeek(c.week).end);
  }
  var fromAbs = (abs) => ({ year: Math.floor(abs / 52), week: abs % 52 + 1 });
  function ensureWorld(st, ctx) {
    var _a;
    if (!st.w9) {
      const seedHint = st.journal && st.journal.length > 3 ? hash32(`${st.name}|${st.age}|${st.journal.length}|${st.cash}`) : null;
      st.w9 = {
        schema: SCHEMA,
        rng: null,
        evSeq: 0,
        events: [],
        inbox: [],
        msgSeq: 0,
        briefing: null,
        briefLog: [],
        cool: {},
        trace: [],
        debug: false,
        ticks: 0,
        lastTick: null,
        accrual: { carry: {}, startAbs: null, legacyWeeksOwed: 0, legacyYear: null },
        migration: { from: st.v || null, at: null, notes: [] },
        npcSeq: 0
      };
      ensureRng(st.w9, seedHint);
      if (ctx) {
        const c = ctx.cal(st);
        st.w9.migration.at = absWeek(c.year, c.week);
        st.w9.accrual.startAbs = absWeek(c.year, c.week);
        st.w9.accrual.legacyWeeksOwed = c.week - 1;
        st.w9.accrual.legacyYear = c.year;
      }
    }
    const w = st.w9;
    w.schema = SCHEMA;
    w.events || (w.events = []);
    w.inbox || (w.inbox = []);
    w.cool || (w.cool = {});
    w.trace || (w.trace = []);
    w.briefLog || (w.briefLog = []);
    w.accrual || (w.accrual = { carry: {}, startAbs: null, legacyWeeksOwed: 0, legacyYear: null });
    (_a = w.accrual).carry || (_a.carry = {});
    ensureRng(w);
    return w;
  }
  function nowAbs(st, ctx) {
    const c = ctx.cal(st);
    return absWeek(c.year, c.week);
  }
  function emit(st, ctx, ev) {
    const w = st.w9;
    const id = "ev" + ++w.evSeq;
    const rec = {
      id,
      wk: ev.wk != null ? ev.wk : nowAbs(st, ctx),
      type: ev.type,
      actors: ev.actors || [],
      affected: ev.affected || [],
      city: ev.city || null,
      parents: (ev.parents || []).filter(Boolean),
      vis: ev.vis || "private",
      sev: ev.sev || 1,
      status: ev.status || "resolved",
      text: ev.text || "",
      changes: ev.changes || null
    };
    w.events.push(rec);
    if (w.events.length > EVENT_CAP) compactEvents(w);
    return id;
  }
  function compactEvents(w) {
    const referenced = /* @__PURE__ */ new Set();
    for (const e of w.events) for (const p of e.parents) referenced.add(p);
    for (const m of w.inbox) m.eventId && referenced.add(m.eventId);
    const keep = [];
    let toDrop = w.events.length - Math.floor(EVENT_CAP * 0.85);
    for (const e of w.events) {
      if (toDrop > 0 && e.sev <= 1 && !referenced.has(e.id)) {
        toDrop--;
        continue;
      }
      keep.push(e);
    }
    if (keep.length > EVENT_CAP) keep.splice(0, keep.length - Math.floor(EVENT_CAP * 0.85));
    w.events = keep;
    w.compacted = (w.compacted || 0) + 1;
  }
  var getEvent = (st, id) => st.w9.events.find((e) => e.id === id) || null;
  var eventsFor = (st, pid, n = 20) => {
    const out = [];
    for (let i = st.w9.events.length - 1; i >= 0 && out.length < n; i--) {
      const e = st.w9.events[i];
      if (e.actors.includes(pid) || e.affected.includes(pid)) out.push(e);
    }
    return out;
  };
  function trace(st, ctx, who, line) {
    const w = st.w9;
    if (!w.debug) return;
    w.trace.unshift({ wk: nowAbs(st, ctx), who, line });
    if (w.trace.length > 300) w.trace.length = 300;
  }
  function postMessage(st, ctx, m) {
    const w = st.w9;
    const id = "m" + ++w.msgSeq;
    const rec = {
      id,
      wk: nowAbs(st, ctx),
      from: m.from || null,
      title: m.title,
      text: m.text,
      kind: m.kind || "message",
      eventId: m.eventId || null,
      read: false,
      // a reply window counts from the end of the month, when the player next gets to act
      expires: m.expires != null ? monthEndAbs(st, ctx) + Math.max(1, m.expires - nowAbs(st, ctx)) : null,
      replies: m.replies || [],
      data: m.data || null,
      answered: false,
      answer: null
    };
    w.inbox.unshift(rec);
    if (w.inbox.length > INBOX_CAP) {
      const keep = w.inbox.filter((x, i) => i < INBOX_CAP || !x.answered && x.replies.length);
      w.inbox = keep.slice(0, INBOX_CAP + 20);
    }
    return rec;
  }
  var unread = (st) => st.w9 ? st.w9.inbox.filter((m) => !m.read).length : 0;
  var pendingReplies = (st, abs) => st.w9 ? st.w9.inbox.filter((m) => m.replies.length && !m.answered && (m.expires == null || m.expires >= abs)) : [];
  function expireMessages(st, ctx) {
    const abs = nowAbs(st, ctx);
    const expired = [];
    for (const m of st.w9.inbox) {
      if (m.replies.length && !m.answered && m.expires != null && m.expires < abs) {
        m.answered = true;
        m.answer = "expired";
        expired.push(m);
      }
    }
    return expired;
  }
  function buildBriefing(st, ctx, cands, abs, opt = {}) {
    const w = st.w9;
    const seen = /* @__PURE__ */ new Set();
    const items = [];
    cands.sort((a, b) => b.pri - a.pri);
    for (const c of cands) {
      if (items.length >= (opt.max || 4)) break;
      if (!c.text || seen.has(c.key)) continue;
      const coolUntil = w.cool[c.key];
      if (coolUntil != null && coolUntil > abs && c.pri < 80) continue;
      seen.add(c.key);
      items.push({ text: c.text, kind: c.kind || "life", link: c.link || null, pri: c.pri });
      if (c.cool) w.cool[c.key] = abs + c.cool;
    }
    for (const k of Object.keys(w.cool)) if (w.cool[k] <= abs - 104) delete w.cool[k];
    w.briefing = { wk: abs, items, more: Math.max(0, cands.length - items.length), weeks: opt.weeks || 1, stopped: opt.stopped || null };
    w.briefLog.unshift(w.briefing);
    if (w.briefLog.length > 26) w.briefLog.length = 26;
    return w.briefing;
  }

  // src/v09/life.js
  var S = "npc";
  var CARS = [["a used Sparrow hatchback", 6500], ["a secondhand Kestrel sedan", 11e3], ["a used Ridgeway SUV", 17e3], ["a new Kestrel sedan", 26e3]];
  var COURSES = [["a commercial driving license", "transit"], ["an electrician certificate", "trades"], ["a medical assistant course", "care"], ["a bookkeeping certificate", "office"], ["a design bootcamp", "creative"], ["a food safety manager course", "food"]];
  var ILLS = [["a bad flu", 1, 2], ["a back injury", 3, 8], ["pneumonia", 3, 6], ["a broken wrist", 4, 8], ["surgery", 4, 10], ["a long illness", 8, 20]];
  function lifeBeats(st, ctx, id, p, salient, abs, out, vis2, remember3) {
    var _a, _b;
    const rng = st.w9.rng;
    const L = (_a = p.w9).life || (_a.life = { sick: null, saving: null, course: null, baby: null, school: null, owns: [] });
    const t = p.traits || {};
    const age = p.age || 0;
    const k = salient ? 2.2 : 1;
    if (L.sick) {
      if (abs >= L.sick.until) {
        const ev = emit(st, ctx, { type: "npc.recovered", actors: [id], parents: [L.sick.ev], vis: vis2(st, p), sev: 1, text: `${p.name} is back on their feet after ${L.sick.what}.` });
        remember3(p, ev, `Recovered from ${L.sick.what}`, 1, abs);
        out.push({ ev, pid: id, pri: 22, kind: "people" });
        L.sick = null;
        p.mood = "steady";
      }
    } else if (chance(rng, S, (12e-4 + Math.max(0, age - 40) * 12e-5) * k)) {
      const [what, a, b] = pick(rng, S, ILLS);
      const weeks = int(rng, S, a, b);
      const ev = emit(st, ctx, { type: "npc.sick", actors: [id], vis: vis2(st, p), sev: weeks > 6 ? 2 : 1, text: `${p.name} is laid up with ${what}${weeks > 4 ? ` and expects to be out for ${weeks} weeks` : ""}.` });
      L.sick = { what, until: abs + weeks, ev };
      p.mood = "stressed";
      remember3(p, ev, `Laid up with ${what}`, -2, abs);
      out.push({ ev, pid: id, pri: weeks > 6 ? 38 : 20, kind: "people" });
      if (salient && p.rel >= 40 && weeks >= 3) {
        postMessage(st, ctx, { from: id, title: p.name, kind: "share", eventId: ev, expires: abs + 2, text: `Been stuck at home with ${what}. Going stir crazy.`, replies: [{ key: "visit", label: "Stop by with food" }, { key: "text", label: "Hope you feel better" }], data: { beat: "sick" } });
      }
      if (weeks >= 8 && p.w9.job && p.w9.job.sector !== "own" && p.w9.job.level <= 1 && chance(rng, S, 0.35)) {
        const j = p.w9.job;
        p.w9.job = null;
        const lost = emit(st, ctx, { type: "npc.laid_off", actors: [id], parents: [ev], vis: vis2(st, p), sev: 2, text: `${p.name} lost the job at ${j.employer} after missing weeks of shifts.` });
        p.w9.goal = { k: "find_work", since: abs + weeks, tries: 0, cause: lost };
        remember3(p, lost, `Lost my job at ${j.employer} while sick`, -3, abs);
        out.push({ ev: lost, pid: id, pri: 40, kind: "people" });
      }
    }
    if (L.sick) return;
    const f = ctx.npcFin(p);
    const liquid = (p.cash || 0) + (f.savings || 0);
    if (age >= 18 && !L.owns.includes("car") && p.w9.job && !L.saving && chance(rng, S, 4e-3 * k)) {
      const [what, price] = CARS[Math.max(0, Math.min(CARS.length - 1, Math.floor((p.w9.job.wage || 25e3) / 3e4 + rand(rng, S))))];
      L.saving = { what, price, since: abs };
    }
    if (L.saving && liquid >= L.saving.price * 0.6 && chance(rng, S, 0.08)) {
      const cost = Math.round(L.saving.price * 0.6);
      const fromSav = Math.min(f.savings || 0, cost);
      f.savings -= fromSav;
      p.cash = Math.max(0, (p.cash || 0) - (cost - fromSav));
      const ev = emit(st, ctx, { type: "npc.bought_car", actors: [id], vis: vis2(st, p), sev: 1, text: `${p.name} bought ${L.saving.what}.` });
      remember3(p, ev, `Bought ${L.saving.what}`, 2, abs);
      L.owns.push("car");
      L.saving = null;
      out.push({ ev, pid: id, pri: 18, kind: "people" });
    } else if (L.saving && abs - L.saving.since > 80) L.saving = null;
    if (age >= 18 && age < 50 && !L.course && (t.ambition || 50) > 55 && chance(rng, S, 2e-3 * k)) {
      const [what, sector] = pick(rng, S, COURSES);
      L.course = { what, sector, done: abs + int(rng, S, 12, 40), ev: emit(st, ctx, { type: "npc.course", actors: [id], vis: vis2(st, p), sev: 1, text: `${p.name} enrolled in ${what}.` }) };
    }
    if (L.course && abs >= L.course.done) {
      const passed = chance(rng, S, 0.45 + ((t.caution || 50) + (t.ambition || 50)) / 400);
      const ev = emit(st, ctx, { type: passed ? "npc.course_done" : "npc.course_dropped", actors: [id], parents: [L.course.ev], vis: vis2(st, p), sev: 1, text: passed ? `${p.name} finished ${L.course.what}.` : `${p.name} dropped out of ${L.course.what}.` });
      remember3(p, ev, passed ? `Finished ${L.course.what}` : `Dropped ${L.course.what}`, passed ? 3 : -1, abs);
      if (passed) p.w9.skill = { sector: L.course.sector, ev };
      out.push({ ev, pid: id, pri: passed ? 24 : 14, kind: "people" });
      if (passed && salient && p.rel >= 30) shareNews(st, ctx, id, p, ev, `I did it, I finished ${L.course.what}!`, abs);
      L.course = null;
    }
    const q = p.w9.partnerId && st.people[p.w9.partnerId];
    if (q && q.w9 && p.gender === "f" && age >= 20 && age <= 42 && !L.baby && abs - (p.w9.partnerSince || abs) > 40 && (p.bonds[p.w9.partnerId] || 0) > 55 && chance(rng, S, 6e-3 * (p.family.married ? 1.6 : 0.7))) {
      const ev = emit(st, ctx, { type: "npc.expecting", actors: [id, p.w9.partnerId], vis: vis2(st, p, true), sev: 2, text: `${p.name} and ${q.name} are expecting a baby.` });
      L.baby = { due: abs + int(rng, S, 30, 36), ev, with: p.w9.partnerId };
      remember3(p, ev, "We're having a baby", 4, abs);
      out.push({ ev, pid: id, pri: 34, kind: "people" });
    }
    if (L.baby && abs >= L.baby.due) {
      const other = st.people[L.baby.with];
      const name = pick(rng, S, p.gender === "f" && rand(rng, S) < 0.5 ? ["Aaliyah", "Zoe", "Maya", "Nia", "Sofia", "Imani", "Layla", "Ruby"] : ["Jayden", "Elijah", "Marcus", "Mateo", "Isaiah", "Leo", "Theo", "Omar"]);
      const ev = emit(st, ctx, { type: "npc.birth", actors: [id, L.baby.with], parents: [L.baby.ev], vis: vis2(st, p, true), sev: 2, text: `${p.name}${other ? ` and ${other.name}` : ""} welcomed a baby, ${name}.` });
      p.family.kids = (p.family.kids || 0) + 1;
      other && other.family && (other.family.kids = (other.family.kids || 0) + 1);
      ((_b = p.w9).kids || (_b.kids = [])).push({ name, born: abs, ev });
      remember3(p, ev, `${name} was born`, 5, abs);
      L.baby = null;
      out.push({ ev, pid: id, pri: 40, kind: "people" });
      if (salient && p.rel >= 30) shareNews(st, ctx, id, p, ev, `${name} is here. Healthy and loud.`, abs);
    }
    if (age >= 13 && age < 18 && chance(rng, S, 0.011 * k)) {
      const good = chance(rng, S, 0.35 + ((t.caution || 50) + (t.ambition || 50)) / 300 - (p.org ? 0.2 : 0));
      const what = good ? pick(rng, S, ["made the varsity team", "got an award at the school assembly", "aced the semester finals", "got a summer internship lined up"]) : pick(rng, S, ["got suspended for fighting", "is failing two classes", "got caught skipping school", "quit the team"]);
      const ev = emit(st, ctx, { type: good ? "npc.school_win" : "npc.school_trouble", actors: [id], vis: vis2(st, p), sev: 1, text: `${p.name} ${what}.` });
      remember3(p, ev, what, good ? 2 : -2, abs);
      out.push({ ev, pid: id, pri: 16, kind: "people" });
    }
  }
  function shareNews(st, ctx, id, p, ev, text, abs) {
    if (p.w9.cd.share && abs - p.w9.cd.share < 6) return;
    p.w9.cd.share = abs;
    postMessage(st, ctx, { from: id, title: p.name, kind: "share", eventId: ev, expires: abs + 2, text, replies: [{ key: "congrats", label: "That's huge, congrats" }, { key: "meh", label: "Nice" }], data: { beat: "news" } });
  }

  // src/v09/romance.js
  var romance_exports = {};
  __export(romance_exports, {
    COST: () => COST,
    SCENES: () => SCENES,
    STAGES: () => STAGES,
    activeRomances: () => activeRomances,
    applyAdoption: () => applyAdoption,
    askExclusive: () => askExclusive,
    askOut: () => askOut,
    attracted: () => attracted,
    canRomance: () => canRomance,
    canTry: () => canTry,
    compat: () => compat,
    custodyOnSplit: () => custodyOnSplit,
    endRomance: () => endRomance,
    ensureRom: () => ensureRom,
    goOnDate: () => goOnDate,
    interest: () => interest,
    introduce: () => introduce,
    leisure: () => leisure,
    livesWithPlayer: () => livesWithPlayer,
    readCompat: () => readCompat,
    readInterest: () => readInterest,
    refreshScene: () => refreshScene,
    replyRomance: () => replyRomance,
    sceneAvailable: () => sceneAvailable,
    setPrivate: () => setPrivate,
    sharedNotes: () => sharedNotes,
    spend: () => spend,
    startTrying: () => startTrying,
    stopTrying: () => stopTrying,
    syncLegacy: () => syncLegacy,
    tickRomance: () => tickRomance,
    timeReason: () => timeReason,
    wantsKids: () => wantsKids
  });
  var S2 = "romance";
  var STAGES = { talking: "Getting to know each other", dating: "Dating", partner: "Partner", married: "Married", ex: "Ex" };
  var ACTIVE = /* @__PURE__ */ new Set(["dating", "partner", "married"]);
  var COST = { meet: 2, talk: 2, date: 4, family: 3 };
  function ensureRom(st) {
    const w = st.w9;
    w.rom || (w.rom = {});
    w.fam || (w.fam = { trying: null, preg: null, adopt: null, seq: 0, log: [] });
    w.time || (w.time = { wk: null, used: 0 });
    w.scene || (w.scene = { wk: null, pools: {} });
    w.gender || (w.gender = "m");
    return w;
  }
  function leisure(st, ctx) {
    const w = ensureRom(st);
    const abs = nowAbs(st, ctx);
    const c = ctx.cal(st), mo = monthOfWeek(c.week), key = absWeek(c.year, mo.start);
    if (w.time.wk !== key) w.time = { wk: key, used: 0 };
    let cap = st.age < 18 ? 14 : st.job ? 14 : 22;
    if (st.sideJob) cap -= 4;
    if (st.jail > 0) cap = 3;
    if ((st.stats.health || 50) < 30) cap = Math.round(cap * 0.5);
    const kids = (st.family.children || []).filter((c2) => st.people[c2] && st.people[c2].status === "active" && (st.people[c2].age || 0) < 13 && livesWithPlayer(st, c2)).length;
    cap = Math.max(2, cap - kids * 2);
    cap *= mo.weeks;
    return { cap, used: w.time.used, left: Math.max(0, cap - w.time.used) };
  }
  function spend(st, ctx, hours, what) {
    const t = leisure(st, ctx);
    if (t.left < hours) throw ctx.err("not_allowed", `${what} takes ${hours} hours; you have ${t.left} free hours left this month. Advance to next month to continue.`);
    st.w9.time.used += hours;
  }
  var timeReason = (st, ctx, hours) => {
    const t = leisure(st, ctx);
    return t.left < hours ? `Needs ${hours} free hours; ${t.left} left this month` : false;
  };
  var SCENES = [
    { key: "local", label: "Around the neighborhood", hint: "People who live near you" },
    { key: "work", label: "Through work", hint: "Coworkers and people in your line of work" },
    { key: "school", label: "At school", hint: "Classmates and people your age" },
    { key: "friends", label: "Through friends", hint: "Friends of people you already know" },
    { key: "dating", label: "Dating", hint: "Adults who are single and looking" }
  ];
  function sceneAvailable(st, key) {
    if (key === "school") return st.edu && (st.edu.stage === "hs" || st.edu.stage === "college") ? true : "You are not in school";
    if (key === "work") return st.job || st.sideJob || st.teenJob ? true : "You don't have a job";
    if (key === "dating") return st.age >= 18 ? true : "Dating apps and events are for adults";
    if (key === "friends") return Object.values(st.people).some((p) => p.known && p.status === "active" && p.rel >= 40) ? true : "Get closer to someone first";
    if (st.jail > 0) return "Not possible while incarcerated";
    return true;
  }
  var eligibleFor = (st, ctx, key, id, p, district, employer) => {
    if (p.known || p.status !== "active" || id === "amir" || p.group === "family" || (p.away || 0) > 0) return false;
    const age = p.age || 0;
    if (st.age < 18 ? Math.abs(age - st.age) > 3 || age >= 18 : age < 18) return false;
    if (key === "local") return p.home === district;
    if (key === "work") return !!(p.w9 && p.w9.job && employer && (p.w9.job.employer === employer || st.job && p.w9.job.sector === st.job.sector));
    if (key === "school") return age >= 13 && age <= 22;
    if (key === "friends") return Object.entries(p.bonds || {}).some(([k, v]) => v >= 40 && st.people[k] && st.people[k].known && st.people[k].rel >= 40);
    if (key === "dating") return age >= 18 && !(p.family && p.family.partner) && !(p.w9 && p.w9.partnerId) && attracted(st, p);
    return false;
  };
  function refreshScene(st, ctx) {
    const w = ensureRom(st);
    const abs = nowAbs(st, ctx);
    const district = ctx.playerDistrict(st);
    const employer = st.job ? st.job.employer || st.job.title : null;
    let budget = 2;
    const room = Object.keys(st.people).length < 900;
    for (const sc of SCENES) {
      if (sceneAvailable(st, sc.key) !== true) {
        w.scene.pools[sc.key] = [];
        continue;
      }
      const pool = (w.scene.pools[sc.key] || []).filter((id) => st.people[id] && eligibleFor(st, ctx, sc.key, id, st.people[id], district, employer));
      const all = Object.keys(st.people).filter((id) => !pool.includes(id) && eligibleFor(st, ctx, sc.key, id, st.people[id], district, employer));
      if (pool.length >= 4 && chance(st.w9.rng, S2, 0.35)) pool.shift();
      all.sort((a, b) => hash32(st.w9.rng.seed + ":" + abs + ":" + a) - hash32(st.w9.rng.seed + ":" + abs + ":" + b));
      while (pool.length < 4 && all.length) pool.push(all.shift());
      let guard = 0;
      while (sc.key !== "friends" && room && budget > 0 && pool.length < 3 && guard++ < 3) {
        const age = st.age < 18 ? Math.max(13, Math.min(17, st.age + int(st.w9.rng, S2, -1, 1))) : Math.max(18, st.age + int(st.w9.rng, S2, -6, 8));
        const id = ctx.newPerson(st, { age, home: district, group: "friend" });
        if (!id) break;
        const p = st.people[id];
        ctx.npcProfile(st, id, p);
        if (sc.key === "work" && st.job && p.w9 && adultOk(p)) p.w9.job = Object.assign(ctx.makeJob(st, p), { employer: employer || "work" });
        if (sc.key === "dating" && p.family) p.family.partner = null;
        budget--;
        if (!eligibleFor(st, ctx, sc.key, id, p, district, employer)) continue;
        emit(st, ctx, { type: "npc.arrived", actors: [id], vis: "private", sev: 1, text: `${p.name} ${sc.key === "work" ? "started at " + (employer || "work") : sc.key === "school" ? "enrolled at school" : sc.key === "dating" ? "started looking for someone" : "moved into the neighborhood"}.` });
        pool.push(id);
      }
      w.scene.pools[sc.key] = pool.slice(0, 5);
    }
    w.scene.wk = abs;
  }
  var adultOk = (p) => (p.age || 0) >= 18;
  var T = (p, k) => p.traits && p.traits[k] != null ? p.traits[k] : 50;
  function compat(st, id) {
    const p = st.people[id];
    let c = 50;
    const you = { warmth: 40 + (st.rep.trustworthy || 50) / 2, ambition: 30 + (st.stats.smart || 50) / 2, aggression: 30 + (st.rep.fear || 0) / 2 + (st.respect || 0) / 4 };
    c -= Math.abs(T(p, "warmth") - you.warmth) / 4;
    c -= Math.abs(T(p, "ambition") - you.ambition) / 5;
    c -= Math.abs(T(p, "aggression") - you.aggression) / 5;
    if (p.home === st.w9._district) c += 6;
    if (st.gang && st.gang.org && p.org === st.gang.org) c += 5;
    if (p.org && st.gang && st.gang.org && p.org !== st.gang.org) c -= 8;
    if (T(p, "caution") > 65 && (st.heat || 0) > 30) c -= 10;
    return Math.max(0, Math.min(100, Math.round(c + 20)));
  }
  function attracted(st, p) {
    const pref = p.w9 ? p.w9.pref : "opposite";
    const g = st.w9.gender || "m";
    return pref === "any" || (pref === "opposite" ? p.gender !== g : p.gender === g);
  }
  function interest(st, id) {
    const p = st.people[id];
    if (!p || !attracted(st, p)) return 0;
    const r = st.w9.rom[id];
    let i = (p.rel || 0) * 0.45 + compat(st, id) * 0.3 + (st.stats.looks || 0) * 0.15 + (r ? (r.bond || 0) * 0.3 : 0);
    if (T(p, "greed") > 65) i += Math.min(12, Math.log10(1 + Math.max(0, ctxNet(st))) * 2);
    if (p.w9 && p.w9.partnerId || p.family && p.family.partner) i -= 35;
    if (p.w9 && p.w9.appMatch) i += 12;
    return Math.max(0, Math.min(100, Math.round(i)));
  }
  var ctxNet = (st) => (st.cash || 0) + (st.savings || 0);
  function readInterest(st, id) {
    const i = interest(st, id);
    const p = st.people[id];
    if (!attracted(st, p)) return "Not interested in you that way";
    return i >= 65 ? "Clearly into you" : i >= 48 ? "Seems interested" : i >= 32 ? "Friendly, hard to read" : "Keeps it polite";
  }
  function readCompat(st, id) {
    const c = compat(st, id);
    return c >= 70 ? "You click easily" : c >= 52 ? "You get along" : c >= 35 ? "Some friction" : "You rub each other the wrong way";
  }
  function sharedNotes(st, ctx, id) {
    const p = st.people[id];
    const notes = [];
    const d = ctx.playerDistrict(st);
    if (p.home === d) notes.push(`Lives in ${ctx.districtName(st, d)} too`);
    if (p.w9 && p.w9.job) notes.push(`${p.w9.job.title}${p.w9.job.employer ? " at " + p.w9.job.employer : ""}`);
    else if ((p.age || 0) < 18) notes.push("In high school");
    const mutual = Object.entries(p.bonds || {}).filter(([k, v]) => v >= 40 && st.people[k] && st.people[k].known).map(([k]) => st.people[k].short || st.people[k].name);
    if (mutual.length) notes.push(`Knows ${mutual.slice(0, 2).join(" and ")}`);
    if (p.org) notes.push("Runs with a crew");
    return notes;
  }
  function canRomance(st, id) {
    const p = st.people[id];
    if (!p || p.status !== "active") return "Not available";
    if (id === "mom" || p.group === "family" || (st.family.children || []).includes(id)) return "Family";
    if (st.age < 16) return "Not old enough to date";
    if ((p.age || 0) < 16) return "Too young";
    if (st.age >= 18 !== (p.age || 0) >= 18) return "One of you is an adult and one is not";
    if (st.age < 18 && Math.abs((p.age || 0) - st.age) > 3) return "Too big an age gap";
    if (st.jail > 0) return "Not possible while incarcerated";
    return true;
  }
  var rom = (st, id) => {
    var _a;
    return (_a = st.w9.rom)[id] || (_a[id] = { stage: "talking", since: null, bond: 0, dates: 0, lastTime: null, exclusive: false, private: false, ended: null, why: null, started: null });
  };
  var activeRomances = (st) => Object.entries(st.w9.rom || {}).filter(([id, r]) => ACTIVE.has(r.stage) && st.people[id] && st.people[id].status !== "dead").map(([id]) => id);
  function introduce(st, ctx, id, where) {
    ensureRom(st);
    const p = st.people[id];
    if (!p || p.known) throw ctx.err("invalid", "You already know them.");
    spend(st, ctx, COST.meet, "Meeting someone");
    const c = compat(st, id);
    ctx.meet(st, id);
    if (where === "on a dating app" && p.w9) p.w9.appMatch = true;
    p.rel = Math.max(p.rel || 0, Math.round(8 + c / 5 + rand(st.w9.rng, "action") * 8));
    p.trust = Math.max(p.trust || 0, 10);
    const ev = emit(st, ctx, { type: "player.met", actors: ["amir", id], vis: "known", sev: 1, text: `You met ${p.name} ${where || "around the neighborhood"}.` });
    remember(p, ev, "Met the player", 1, nowAbs(st, ctx));
    return `I met ${p.short || p.name} ${where || "around the neighborhood"}. ${c >= 60 ? "We hit it off right away." : c >= 40 ? "We talked for a while." : "It was a little awkward."}`;
  }
  function askOut(st, ctx, id) {
    ensureRom(st);
    const ok = canRomance(st, id);
    if (ok !== true) throw ctx.err("not_allowed", ok);
    const r = st.w9.rom[id];
    if (r && ACTIVE.has(r.stage)) throw ctx.err("not_allowed", "You are already seeing each other.");
    if (r && r.stage === "ex" && nowAbs(st, ctx) - (r.ended || 0) < 12) throw ctx.err("not_allowed", "It is too soon after the breakup.");
    spend(st, ctx, COST.date, "A first date");
    const p = st.people[id];
    const abs = nowAbs(st, ctx);
    const i = interest(st, id);
    const yes = attracted(st, p) && rand(st.w9.rng, "action") < Math.max(0.04, Math.min(0.92, (i - 20) / 45));
    const cost = st.age < 18 ? 20 : 60;
    if (st.cash >= cost) ctx.pay(st, -cost, `Date with ${p.short || p.name}`);
    if (!yes) {
      ctx.relate(st, id, -2, 0);
      ctx.mood(st, { happy: -3 });
      const ev2 = emit(st, ctx, { type: "romance.declined", actors: [id], affected: ["amir"], vis: "known", sev: 1, text: `${p.name} turned down a date with you.` });
      remember(p, ev2, "The player asked me out; I said no", 0, abs);
      const he = heShe(p).toLowerCase();
      const why = !attracted(st, p) ? `said ${he} doesn't see me that way` : p.w9 && p.w9.partnerId || p.family && p.family.partner ? `said ${he} is seeing someone` : `said ${he}'d rather stay friends for now`;
      return `I asked ${p.short || p.name} out. ${heShe(p)} ${why}.`;
    }
    const R = rom(st, id);
    const first = !R.started;
    Object.assign(R, { stage: "dating", since: abs, bond: Math.max(R.bond, 35 + Math.round(i / 5)), dates: R.dates + 1, lastTime: abs, ended: null, why: null, started: R.started || abs });
    ctx.relate(st, id, 8, 4);
    ctx.mood(st, { happy: 6 });
    const ev = emit(st, ctx, { type: "romance.first_date", actors: ["amir", id], vis: "known", sev: 1, text: `You and ${p.name} went on ${first ? "a first date" : "a date again"}.` });
    R.ev = ev;
    remember(p, ev, "First date with the player", 3, abs);
    ctx.memory(st, id, "Asked me out", "romance", 4);
    return `I asked ${p.short || p.name} out and ${heShe(p).toLowerCase()} said yes. ${pick(st.w9.rng, "action", ["We got tacos and walked along the river.", "We went to the open mic and ended up talking past closing.", "We saw a movie and argued about the ending all the way home.", "We played pool in Calder and lost track of time."])}`;
  }
  function goOnDate(st, ctx, id) {
    const R = st.w9.rom[id];
    if (!R || !ACTIVE.has(R.stage)) throw ctx.err("not_allowed", "You are not seeing each other.");
    if (st.jail > 0) throw ctx.err("not_allowed", "Not possible while incarcerated");
    spend(st, ctx, COST.date, "A date");
    const p = st.people[id];
    const abs = nowAbs(st, ctx);
    const cost = st.age < 18 ? 25 : R.stage === "married" ? 90 : 70;
    if (st.cash < cost) throw ctx.err("insufficient", `A date costs about ${ctx.money(cost)}; you have ${ctx.money(st.cash)}.`);
    ctx.pay(st, -cost, `Date with ${p.short || p.name}`);
    const gain = 5 + Math.round(compat(st, id) / 20) + (abs - (R.lastTime || abs) > 3 ? 3 : 0);
    R.bond = Math.min(100, R.bond + gain);
    R.dates++;
    R.lastTime = abs;
    ctx.relate(st, id, 4, 2);
    ctx.mood(st, { happy: 4 });
    return pick(st.w9.rng, "action", [`${p.short || p.name} and I cooked dinner and burned the rice.`, `${p.short || p.name} and I took the ferry at sunset.`, `${p.short || p.name} and I went dancing in Harlow Center.`, `${p.short || p.name} and I spent the afternoon in Linden Park doing nothing at all.`, `${p.short || p.name} and I tried the new noodle place downtown.`]);
  }
  function askExclusive(st, ctx, id) {
    const R = st.w9.rom[id];
    const p = st.people[id];
    if (!R || R.stage !== "dating") throw ctx.err("not_allowed", "Only while dating.");
    if (R.dates < 3) throw ctx.err("not_allowed", "Go on a few more dates first.");
    const abs = nowAbs(st, ctx);
    const others = activeRomances(st).filter((x) => x !== id);
    const ok = R.bond >= 55 && rand(st.w9.rng, "action") < 0.35 + R.bond / 150 - (p.w9 && p.w9.knows && others.some((o) => p.w9.knows[o]) ? 0.25 : 0);
    if (!ok) {
      R.bond = Math.max(0, R.bond - 4);
      return `I asked ${p.short || p.name} to make it official. ${heShe(p)} wants to take it slower.`;
    }
    R.stage = "partner";
    R.exclusive = true;
    R.since = abs;
    if (!st.partner) ctx.setPrimary(st, id);
    const ev = emit(st, ctx, { type: "romance.official", actors: ["amir", id], parents: [R.ev], vis: R.private ? "known" : "public", sev: 2, text: `You and ${p.name} made it official.` });
    R.ev = ev;
    remember(p, ev, "Made it official with the player", 4, abs);
    ctx.mood(st, { happy: 6 });
    return `${p.short || p.name} and I made it official. Just us.${others.length ? ` ${heShe(p)} believes that, at least.` : ""}`;
  }
  function setPrivate(st, ctx, id, on) {
    const R = st.w9.rom[id];
    if (!R || !ACTIVE.has(R.stage)) throw ctx.err("not_allowed", "Not seeing each other.");
    R.private = !!on;
    const p = st.people[id];
    if (on && T(p, "warmth") > 60 && R.stage !== "dating") {
      R.bond = Math.max(0, R.bond - 3);
      return `${p.short || p.name} agreed to keep it between us, though ${heShe(p).toLowerCase()} didn't love the idea.`;
    }
    return on ? `${p.short || p.name} and I agreed to keep things between us for now.` : `${p.short || p.name} and I stopped keeping it quiet.`;
  }
  function endRomance(st, ctx, id, why = "You ended it") {
    const R = st.w9.rom[id];
    if (!R || !ACTIVE.has(R.stage)) throw ctx.err("not_allowed", "Not seeing each other.");
    const p = st.people[id];
    const abs = nowAbs(st, ctx);
    const wasPrimary = st.partner === id;
    let extra = "";
    st.w9._splitting = true;
    try {
      if (wasPrimary) extra = ctx.legacyBreakup(st, why) || "";
    } finally {
      st.w9._splitting = false;
    }
    R.stage = "ex";
    R.ended = abs;
    R.why = why;
    R.exclusive = false;
    ctx.relate(st, id, -15, -10);
    const ev = emit(st, ctx, { type: "romance.ended", actors: ["amir", id], parents: [R.ev], vis: R.private ? "known" : "public", sev: 2, text: `You and ${p.name} broke up.` });
    remember(p, ev, "The player ended things", -4, abs);
    custodyOnSplit(st, ctx, id, ev);
    if (!st.partner) promoteNextPrimary(st, ctx);
    return wasPrimary ? extra : `I ended things with ${p.short || p.name}.`;
  }
  function promoteNextPrimary(st, ctx) {
    const next = activeRomances(st).filter((x) => st.w9.rom[x].stage !== "dating").sort((a, b) => st.w9.rom[b].bond - st.w9.rom[a].bond)[0];
    next && ctx.setPrimary(st, next);
  }
  function tickRomance(st, ctx, out) {
    ensureRom(st);
    const rng = st.w9.rng;
    const abs = nowAbs(st, ctx);
    st.w9._district = ctx.playerDistrict(st);
    syncLegacy(st, ctx);
    const actives = activeRomances(st);
    for (const id of actives) {
      const R = st.w9.rom[id];
      const p = st.people[id];
      const gap = abs - (R.lastTime || R.since || abs);
      const need = R.stage === "dating" ? 5 : 6;
      if (gap > need) R.bond = Math.max(0, R.bond - (R.stage === "dating" ? 3 : 1.5) - (st.jail > 0 ? 1 : 0));
      if (R.stage !== "dating" && st.flags && st.flags.livesWithPartner && st.partner === id) R.bond = Math.min(100, R.bond + 0.6);
      const leave = R.bond < 20 ? 0.18 : R.bond < 32 ? 0.05 : 0;
      if (leave && chance(rng, S2, leave * (R.stage === "married" ? 0.4 : 1))) {
        const text = `${p.short || p.name} ended things with you. "${pick(rng, S2, ["I can't keep waiting for you to show up.", "We want different things.", "I need someone who's actually here.", "I don't feel it anymore."])}"`;
        partnerLeaves(st, ctx, id, text, out);
        continue;
      }
      if (gap >= 5 && R.bond >= 30 && chance(rng, S2, 0.25) && !recentMsg(st, id, abs, 4)) {
        const ev = emit(st, ctx, { type: "romance.check_in", actors: [id], affected: ["amir"], vis: "known", sev: 1, text: `${p.name} wants to see you.` });
        postMessage(st, ctx, { from: id, title: p.name, kind: "date_ask", eventId: ev, expires: abs + 1, text: pick(rng, S2, ["Haven't seen you in a while. Free soon?", "I miss you. Dinner?", "Are we okay? I feel like I never see you.", "Come over Friday?"]), replies: [{ key: "yes", label: "Make plans", hours: COST.date }, { key: "no", label: "Not right now" }] });
        out.push({ ev, pid: id, pri: 62, kind: "message" });
      }
      if (R.stage === "partner" && st.age >= 21 && (p.age || 0) >= 21 && R.bond >= 82 && abs - R.since > 40 && !st.family.married && st.partner === id && chance(rng, S2, 0.02) && !recentMsg(st, id, abs, 10)) {
        const ev = emit(st, ctx, { type: "romance.proposal_by_npc", actors: [id], affected: ["amir"], parents: [R.ev], vis: "known", sev: 2, text: `${p.name} asked you to marry them.` });
        postMessage(st, ctx, { from: id, title: p.name, kind: "proposal", eventId: ev, expires: abs + 2, text: `${p.short || p.name} is down on one knee in the kitchen. "I don't want to do this life with anyone else. Will you marry me?"`, replies: [{ key: "yes", label: "Yes" }, { key: "wait", label: "Not yet" }, { key: "no", label: "No" }] });
        out.push({ ev, pid: id, pri: 85, kind: "message" });
      }
    }
    discovery(st, ctx, actives, out);
    npcAsksOut(st, ctx, out);
    tickFamily(st, ctx, out);
    refreshScene(st, ctx);
  }
  function recentMsg(st, id, abs, weeks) {
    return st.w9.inbox.some((m) => m.from === id && abs - m.wk < weeks);
  }
  function partnerLeaves(st, ctx, id, text, out) {
    const R = st.w9.rom[id];
    const p = st.people[id];
    const abs = nowAbs(st, ctx);
    st.w9._splitting = true;
    try {
      if (st.partner === id) ctx.legacyBreakup(st, `${p.name} left`, true);
    } finally {
      st.w9._splitting = false;
    }
    R.stage = "ex";
    R.ended = abs;
    R.why = "They ended it";
    R.exclusive = false;
    ctx.relate(st, id, -8, -6);
    ctx.mood(st, { happy: -8 });
    const ev = emit(st, ctx, { type: "romance.left", actors: [id], affected: ["amir"], parents: [R.ev], vis: "known", sev: 2, text: `${p.name} broke up with you.` });
    remember(p, ev, "Ended things with the player", -3, abs);
    postMessage(st, ctx, { from: id, title: p.name, kind: "message", eventId: ev, text });
    ctx.journal(st, text.replace(/ with you\./, " with me."));
    custodyOnSplit(st, ctx, id, ev);
    if (!st.partner) promoteNextPrimary(st, ctx);
    out.push({ ev, pid: id, pri: 80, kind: "message" });
  }
  function discovery(st, ctx, actives, out) {
    var _a;
    const rng = st.w9.rng;
    const abs = nowAbs(st, ctx);
    for (const id of actives) {
      const R = st.w9.rom[id];
      if (!R || !ACTIVE.has(R.stage)) continue;
      const p = st.people[id];
      p.w9 || (p.w9 = {});
      (_a = p.w9).knows || (_a.knows = {});
      for (const other of actives) {
        if (other === id || p.w9.knows[other] || !st.w9.rom[other] || !ACTIVE.has(st.w9.rom[other].stage)) continue;
        const o = st.people[other];
        const RO = st.w9.rom[other];
        let pr = 8e-3 + (RO.private ? 0 : 0.025) + (o.home && o.home === p.home ? 0.02 : 0) + (p.bonds && p.bonds[other] || 0) / 2e3 + (st.rep.notoriety || 0) / 4e3;
        if (!chance(rng, S2, pr)) continue;
        p.w9.knows[other] = abs;
        const expects = R.exclusive || R.stage !== "dating";
        const ev = emit(st, ctx, { type: "romance.discovered", actors: [id], affected: ["amir", other], vis: "known", sev: 2, parents: [RO.ev], text: `${p.name} found out you are also seeing ${o.name}.` });
        remember(p, ev, `Found out about ${o.name}`, expects ? -5 : -1, abs);
        if (!expects) {
          R.bond = Math.max(0, R.bond - (T(p, "warmth") > 60 ? 6 : 2));
          out.push({ ev, pid: id, pri: 45, kind: "people" });
          continue;
        }
        R.bond = Math.max(0, R.bond - 25);
        ctx.relate(st, id, -12, -20);
        ctx.memory(st, id, `Was seeing ${o.name} behind my back`, "betrayal", -10);
        if (T(p, "loyalty") > 65 || R.bond < 30 || chance(rng, S2, 0.4)) {
          partnerLeaves(st, ctx, id, `${p.short || p.name} found out about ${o.short || o.name} and ended it. "Don't call me."`, out);
        } else {
          postMessage(st, ctx, { from: id, title: p.name, kind: "confront", eventId: ev, expires: abs + 1, data: { other }, text: `"I know about ${o.short || o.name}. I need you to tell me what this is."`, replies: [{ key: "end_other", label: `End it with ${o.short || o.name}` }, { key: "open", label: "Ask to see other people openly" }, { key: "split", label: "Let them go" }] });
          out.push({ ev, pid: id, pri: 88, kind: "message" });
        }
        break;
      }
    }
  }
  function npcAsksOut(st, ctx, out) {
    if (st.age < 16 || st.jail > 0) return;
    const rng = st.w9.rng;
    const abs = nowAbs(st, ctx);
    if (st.w9.cool.npcAsk && st.w9.cool.npcAsk > abs) return;
    const cands = Object.keys(st.people).filter((id2) => {
      const p2 = st.people[id2];
      return p2.known && canRomance(st, id2) === true && !(st.w9.rom[id2] && ACTIVE.has(st.w9.rom[id2].stage)) && !(st.w9.rom[id2] && st.w9.rom[id2].stage === "ex" && abs - st.w9.rom[id2].ended < 30) && interest(st, id2) >= 58;
    });
    if (!cands.length || !chance(rng, S2, 0.06 * cands.length)) return;
    const id = cands[Math.floor(rand(rng, S2) * cands.length)];
    const p = st.people[id];
    st.w9.cool.npcAsk = abs + 8;
    const ev = emit(st, ctx, { type: "romance.npc_asked", actors: [id], affected: ["amir"], vis: "known", sev: 1, text: `${p.name} asked you out.` });
    postMessage(st, ctx, { from: id, title: p.name, kind: "npc_ask", eventId: ev, expires: abs + 1, text: pick(rng, S2, ["This is going to sound forward, but do you want to get dinner sometime? Just us.", "I keep wanting to talk to you longer. Want to go out this weekend?", "Want to grab food Friday? Like a date. A real one."]), replies: [{ key: "yes", label: "I'd like that", hours: COST.date }, { key: "no", label: "I'd rather stay friends" }] });
    out.push({ ev, pid: id, pri: 70, kind: "message" });
  }
  function syncLegacy(st, ctx) {
    ensureRom(st);
    const abs = nowAbs(st, ctx);
    for (const [id, R] of Object.entries(st.w9.rom)) {
      if (R.primary && ACTIVE.has(R.stage) && st.partner !== id) {
        R.primary = false;
        if (R.stage !== "dating") {
          R.stage = "ex";
          R.ended = abs;
          R.why = R.why || "It ended";
          custodyOnSplit(st, ctx, id, null);
        }
      }
    }
    if (st.partner && st.people[st.partner]) {
      const R = rom(st, st.partner);
      R.primary = true;
      if (!ACTIVE.has(R.stage)) Object.assign(R, { stage: st.family.married ? "married" : "partner", since: R.since || abs, bond: Math.max(R.bond, st.people[st.partner].rel || 50), exclusive: true, started: R.started || abs, lastTime: R.lastTime || abs });
      if (st.family.married) R.stage = "married";
    }
    const life = st.life;
    for (const a of life && life.affairs || []) {
      if (a.status !== "active" || !st.people[a.id]) continue;
      const R = rom(st, a.id);
      if (!ACTIVE.has(R.stage)) Object.assign(R, { stage: "dating", since: R.since || abs, bond: Math.max(R.bond, st.people[a.id].rel || 40), private: true, started: R.started || abs, lastTime: R.lastTime || abs });
    }
  }
  function replyRomance(st, ctx, m, key) {
    const id = m.from;
    const p = st.people[id];
    const R = st.w9.rom[id];
    const abs = nowAbs(st, ctx);
    if (m.kind === "date_ask") {
      if (key === "yes") {
        if (!R || !ACTIVE.has(R.stage)) return `${p.short || p.name} and I aren't together any more.`;
        spend(st, ctx, COST.date, "A date");
        R.bond = Math.min(100, R.bond + 8);
        R.lastTime = abs;
        R.dates++;
        ctx.relate(st, id, 4, 2);
        ctx.mood(st, { happy: 3 });
        return `I made time for ${p.short || p.name}. It was a good night.`;
      }
      R && (R.bond = Math.max(0, R.bond - 4));
      return `I told ${p.short || p.name} I couldn't make it.`;
    }
    if (m.kind === "npc_ask") {
      if (key === "yes") {
        const ok = canRomance(st, id);
        if (ok !== true) return `It couldn't happen: ${ok.toLowerCase()}.`;
        spend(st, ctx, COST.date, "A first date");
        const RR = rom(st, id);
        Object.assign(RR, { stage: "dating", since: abs, bond: Math.max(RR.bond, 45), dates: RR.dates + 1, lastTime: abs, ended: null, why: null, started: RR.started || abs });
        RR.ev = emit(st, ctx, { type: "romance.first_date", actors: ["amir", id], parents: [m.eventId], vis: "known", sev: 1, text: `You and ${p.name} went on a first date.` });
        ctx.relate(st, id, 8, 4);
        ctx.mood(st, { happy: 6 });
        return `I said yes to ${p.short || p.name}. We went out Friday and stayed out late.`;
      }
      ctx.relate(st, id, -2, 0);
      return `I told ${p.short || p.name} I'd rather stay friends. ${heShe(p)} took it well.`;
    }
    if (m.kind === "proposal") {
      if (key === "yes") {
        ctx.marry(st, id);
        R && (R.stage = "married", R.bond = Math.min(100, R.bond + 10));
        emit(st, ctx, { type: "romance.married", actors: ["amir", id], parents: [m.eventId], vis: "public", sev: 3, text: `You married ${p.name}.` });
        return `I said yes. ${p.short || p.name} and I got married.`;
      }
      if (key === "wait") {
        R && (R.bond = Math.max(0, R.bond - 6));
        return `I told ${p.short || p.name} I wasn't ready yet. ${heShe(p)} said ${heShe(p).toLowerCase()} would wait, for now.`;
      }
      R && (R.bond = Math.max(0, R.bond - 30));
      return `I said no. ${p.short || p.name} went quiet for a long time.`;
    }
    if (m.kind === "confront") {
      const other = m.data.other;
      const o = st.people[other];
      if (key === "end_other") {
        if (st.w9.rom[other] && ACTIVE.has(st.w9.rom[other].stage)) endRomance(st, ctx, other, `Chose ${p.name}`);
        R && (R.bond = Math.min(100, R.bond + 6));
        return `I ended things with ${o.short || o.name}. ${p.short || p.name} is still hurt, but stayed.`;
      }
      if (key === "open") {
        const yes = R && T(p, "loyalty") < 55 && rand(st.w9.rng, "action") < 0.45;
        if (yes) {
          R.exclusive = false;
          return `${p.short || p.name} agreed we can both see other people, honestly this time.`;
        }
        partnerLeaves(st, ctx, id, `${p.short || p.name} said no to an open relationship and ended it.`, []);
        return `${p.short || p.name} said no and ended it.`;
      }
      if (R && ACTIVE.has(R.stage)) endRomance(st, ctx, id, "Let them go");
      return `I let ${p.short || p.name} go.`;
    }
    return "";
  }
  function wantsKids(st, id) {
    const p = st.people[id];
    if (!p) return false;
    const base = T(p, "warmth") * 0.6 + (100 - T(p, "ambition")) * 0.2 + ((p.age || 0) > 38 ? -25 : 0) + ((st.family.children || []).length >= 3 ? -40 : 0);
    return base + hash32((st.w9.rng.seed || 0) + ":kids:" + id) % 30 - 15 >= 30;
  }
  function canTry(st, ctx, id) {
    const R = st.w9.rom[id];
    const p = st.people[id];
    if (!R || R.stage !== "partner" && R.stage !== "married") return "Only with a committed partner";
    if (st.age < 18 || (p.age || 0) < 18) return "Both of you must be adults";
    if (st.jail > 0) return "Not possible while incarcerated";
    if (st.w9.fam.preg) return "A baby is already on the way";
    const g = st.w9.gender || "m";
    if (p.gender === g) return "You two would need to adopt";
    if ((g === "f" ? st.age : p.age) > 45) return "Not likely at this age; adoption is possible";
    return true;
  }
  function startTrying(st, ctx, id) {
    const ok = canTry(st, ctx, id);
    if (ok !== true) throw ctx.err("not_allowed", ok);
    const p = st.people[id];
    if (!wantsKids(st, id)) {
      st.w9.rom[id].bond = Math.max(0, st.w9.rom[id].bond - 3);
      return `I brought up kids. ${p.short || p.name} said ${heShe(p).toLowerCase()} isn't ready, maybe not ever. We left it there.`;
    }
    st.w9.fam.trying = { with: id, since: nowAbs(st, ctx) };
    emit(st, ctx, { type: "family.trying", actors: ["amir", id], vis: "known", sev: 1, text: `You and ${p.name} decided to try for a baby.` });
    return `${p.short || p.name} and I decided to start trying for a baby. No promises on when.`;
  }
  function stopTrying(st, ctx) {
    st.w9.fam.trying = null;
    return "We decided to stop trying for now.";
  }
  function applyAdoption(st, ctx, id) {
    const R = id && st.w9.rom[id];
    if (st.age < 21) throw ctx.err("not_allowed", "You must be at least 21 to adopt");
    if (st.jail > 0) throw ctx.err("not_allowed", "Not possible while incarcerated");
    if (st.w9.fam.adopt) throw ctx.err("not_allowed", "An application is already in progress");
    const fee = 4500;
    if (st.cash < fee) throw ctx.err("insufficient", `The agency fee is ${ctx.money(fee)}`);
    if (id && (!R || R.stage !== "partner" && R.stage !== "married")) throw ctx.err("not_allowed", "Adopting together needs a committed partner");
    if (id && !wantsKids(st, id)) return `${st.people[id].short} isn't ready to adopt. We didn't apply.`;
    ctx.pay(st, -fee, "Adoption agency fee");
    const abs = nowAbs(st, ctx);
    const convictions = ctx.convictions(st);
    st.w9.fam.adopt = { with: id || null, applied: abs, review: abs + 12, status: "review", risk: convictions };
    emit(st, ctx, { type: "family.adopt_applied", actors: ["amir"].concat(id ? [id] : []), vis: "known", sev: 1, text: `You applied to adopt${id ? " with " + st.people[id].name : ""}.` });
    return "I filled out the adoption paperwork. A caseworker will review it over the next few months.";
  }
  function tickFamily(st, ctx, out) {
    var _a;
    const f = st.w9.fam;
    const rng = st.w9.rng;
    const abs = nowAbs(st, ctx);
    if (f.trying) {
      const R = st.w9.rom[f.trying.with];
      if (!R || R.stage !== "partner" && R.stage !== "married" || canTry(st, ctx, f.trying.with) !== true) f.trying = null;
      else {
        const p = st.people[f.trying.with];
        const carrierAge = (st.w9.gender || "m") === "f" ? st.age : p.age || 30;
        const pr = carrierAge < 30 ? 0.16 : carrierAge < 35 ? 0.12 : carrierAge < 40 ? 0.08 : 0.03;
        if (chance(rng, S2, pr)) {
          const id = "preg" + ++f.seq;
          const ev = emit(st, ctx, { type: "family.pregnant", actors: ["amir", f.trying.with], parents: [], vis: "known", sev: 2, text: `${(st.w9.gender || "m") === "f" ? "You are" : p.name + " is"} pregnant.` });
          f.preg = { id, with: f.trying.with, carrier: (st.w9.gender || "m") === "f" ? "amir" : f.trying.with, conceived: abs, due: abs + int(rng, S2, 37, 41), status: "expecting", ev };
          f.trying = null;
          postMessage(st, ctx, { from: p ? f.preg.with : null, title: p ? p.name : "Family", kind: "message", eventId: ev, text: `${p.short || p.name} handed you a test with two lines on it. Due around week ${f.preg.due % 52 + 1}.` });
          out.push({ ev, pid: f.preg.with, pri: 92, kind: "message" });
        }
      }
    }
    if (f.preg && f.preg.status === "expecting") {
      const g = abs - f.preg.conceived;
      if (g < 12 && chance(rng, S2, 9e-3)) {
        const withId = f.preg.with;
        const p = st.people[withId];
        const ev = emit(st, ctx, { type: "family.loss", actors: ["amir", withId], parents: [f.preg.ev], vis: "known", sev: 2, text: "The pregnancy ended early." });
        f.log.unshift({ id: f.preg.id, outcome: "loss", wk: abs, ev });
        f.preg = null;
        ctx.mood(st, { happy: -10 });
        p && remember(p, ev, "We lost the pregnancy", -5, abs);
        ctx.journal(st, `We lost the pregnancy early. ${p ? p.short || p.name : "We"} and I held on to each other.`);
        out.push({ ev, pid: withId, pri: 90, kind: "life" });
      } else if (abs >= f.preg.due) {
        birth(st, ctx, out);
      } else if (g === 20) {
        out.push({ ev: emit(st, ctx, { type: "family.midway", actors: ["amir", f.preg.with], parents: [f.preg.ev], vis: "known", sev: 1, text: `Halfway there: the baby is due in about ${f.preg.due - abs} weeks.` }), pid: f.preg.with, pri: 30, kind: "life" });
      }
    }
    if (f.adopt && f.adopt.status === "review" && abs >= f.adopt.review) {
      const approve = chance(rng, S2, Math.max(0.15, 0.85 - f.adopt.risk * 0.25 - (st.cash + st.savings < 3e3 ? 0.2 : 0)));
      if (!approve) {
        const ev = emit(st, ctx, { type: "family.adopt_denied", actors: ["amir"], vis: "known", sev: 1, text: "The adoption agency declined your application." });
        f.adopt = null;
        out.push({ ev, pid: null, pri: 70, kind: "life" });
      } else {
        f.adopt.status = "approved";
        f.adopt.match = abs + int(rng, S2, 8, 30);
        out.push({ ev: emit(st, ctx, { type: "family.adopt_approved", actors: ["amir"], vis: "known", sev: 1, text: "Your adoption application was approved. Now you wait for a match." }), pid: null, pri: 60, kind: "life" });
      }
    }
    if (f.adopt && f.adopt.status === "approved" && abs >= f.adopt.match) {
      const age = int(rng, S2, 0, 6);
      const kid = ctx.addChild(st, { age, coParent: f.adopt.with, adopted: true });
      const k = st.people[kid];
      const ev = emit(st, ctx, { type: "family.adopted", actors: ["amir", kid].concat(f.adopt.with ? [f.adopt.with] : []), vis: "known", sev: 3, text: `${k.short} came home${age ? `, age ${age}` : ""}. You adopted ${k.short}.` });
      f.log.unshift({ id: "adopt", outcome: "adopted", wk: abs, child: kid, ev });
      f.adopt = null;
      ctx.journal(st, `${k.short} came home today${age ? `, ${age} years old and suspicious of everything` : ""}. I adopted ${k.gender === "f" ? "her" : "him"}.`);
      out.push({ ev, pid: kid, pri: 95, kind: "life" });
    }
    for (const c of st.family.children || []) {
      const k = st.people[c];
      if (!k || k.status === "dead") continue;
      k.w9 || (k.w9 = {});
      const fam = (_a = k.w9).fam || (_a.fam = { parents: ["amir"], lives: "amir", born: null });
      if (fam.lastAge == null) fam.lastAge = k.age;
      if (k.age !== fam.lastAge) {
        fam.lastAge = k.age;
        const m = { 1: "took first steps", 5: "started kindergarten", 13: "started middle school with a whole new attitude", 18: "turned eighteen" }[k.age];
        if (m) out.push({ ev: emit(st, ctx, { type: "family.milestone", actors: [c], affected: ["amir"], vis: "known", sev: 1, text: `${k.short} ${m}.` }), pid: c, pri: 50, kind: "life" });
      }
    }
  }
  function birth(st, ctx, out) {
    const f = st.w9.fam;
    const pg = f.preg;
    const abs = nowAbs(st, ctx);
    const kid = ctx.addChild(st, { age: 0, coParent: pg.with, adopted: false });
    const k = st.people[kid];
    const ev = emit(st, ctx, { type: "family.birth", actors: ["amir", pg.with, kid], parents: [pg.ev], vis: "known", sev: 3, text: `${k.short} was born.` });
    f.log.unshift({ id: pg.id, outcome: "birth", wk: abs, child: kid, ev });
    f.preg = null;
    const p = st.people[pg.with];
    p && remember(p, ev, `${k.short} was born`, 6, abs);
    out.push({ ev, pid: kid, pri: 98, kind: "life" });
  }
  function custodyOnSplit(st, ctx, id, parentEv) {
    const kids = (st.family.children || []).filter((c) => st.people[c] && st.people[c].w9 && st.people[c].w9.fam && st.people[c].w9.fam.parents.includes(id) && st.people[c].status !== "dead" && (st.people[c].age || 0) < 18);
    if (!kids.length) return;
    const rng = st.w9.rng;
    const playerCare = kids.reduce((a, c) => a + (st.people[c].rel || 50), 0) / kids.length;
    const playerOk = st.jail <= 0 && (st.heat || 0) < 60;
    const share = !playerOk ? 0 : playerCare >= 70 && rand(rng, "action") < 0.5 ? 0.5 : playerCare >= 55 && rand(rng, "action") < 0.35 ? 1 : 0;
    for (const c of kids) {
      const k = st.people[c];
      k.w9.fam.lives = share === 1 ? "amir" : share === 0.5 ? "shared" : id;
    }
    const names = kids.map((c) => st.people[c].short).join(" and ");
    let text;
    if (share === 1) text = `${names} will live with me. ${st.people[id].short} gets weekends.`;
    else if (share === 0.5) text = `${st.people[id].short} and I will share custody of ${names}, week on, week off.`;
    else {
      text = `${names} will live with ${st.people[id].short}. I'll see them on weekends and pay child support.`;
      for (const c of kids) ctx.addSupport(st, c, id);
    }
    emit(st, ctx, { type: "family.custody", actors: ["amir", id].concat(kids), parents: [parentEv], vis: "known", sev: 2, text });
    ctx.journal(st, text);
  }
  function livesWithPlayer(st, c) {
    const k = st.people[c];
    const l = k && k.w9 && k.w9.fam && k.w9.fam.lives;
    return !l || l === "amir" || l === "shared";
  }
  function remember(p, evId, text, w, abs) {
    var _a;
    if (!p.w9) return;
    (_a = p.w9).mem || (_a.mem = []);
    p.w9.mem.unshift({ ev: evId, text, w, wk: abs });
    if (p.w9.mem.length > 16) p.w9.mem.length = 16;
  }
  var heShe = (p) => p.gender === "f" ? "She" : "He";

  // src/v09/streets.js
  var streets_exports = {};
  __export(streets_exports, {
    ensureOrg: () => ensureOrg,
    joinBlocked: () => joinBlocked,
    orgSize: () => orgSize,
    replyStreet: () => replyStreet,
    tickOrgs: () => tickOrgs,
    tickStreets: () => tickStreets
  });
  var S3 = "streets";
  var FACTIONS = [["Old heads", "loyal to the way things were"], ["Young bloods", "hungry and impatient"], ["Earners", "care about money first"], ["Peacemakers", "want less heat and fewer funerals"]];
  function ensureOrg(st, ctx, org) {
    if (org.w9) return org.w9;
    const rng = st.w9.rng;
    const named = ctx.members(st, org.id).length;
    const target = Math.max(25, Math.min(150, Math.round(25 + (org.reputation || 30) * 1.1 + Math.min(40, (org.treasury || 0) / 6e3))));
    const facs = FACTIONS.slice(0, org.status === "active" ? target > 70 ? 3 : 2 : 1).map(([name, about], i) => ({ id: "f" + i, name, about, share: 0, mood: 50 + int(rng, S3, -10, 10), leader: null }));
    const shares = facs.length === 3 ? [0.45, 0.35, 0.2] : facs.length === 2 ? [0.6, 0.4] : [1];
    facs.forEach((f, i) => f.share = shares[i]);
    org.w9 = { cohort: Math.max(0, target - named), factions: facs, tension: 20 + int(rng, S3, 0, 15), log: [], grudges: [], recruitsYtd: 0, exitsYtd: 0 };
    assignFactionLeaders(st, ctx, org);
    return org.w9;
  }
  function assignFactionLeaders(st, ctx, org) {
    const m = ctx.members(st, org.id).filter((id) => id !== "amir").sort((a, b) => (st.people[b].rank || 0) - (st.people[a].rank || 0));
    org.w9.factions.forEach((f, i) => {
      if (!f.leader || !st.people[f.leader] || st.people[f.leader].org !== org.id || st.people[f.leader].status !== "active") f.leader = m[i] || null;
    });
  }
  function orgSize(st, ctx, org) {
    const w = ensureOrg(st, ctx, org);
    return ctx.members(st, org.id).length + w.cohort;
  }
  function log(org, abs, text, ev) {
    org.w9.log.unshift({ wk: abs, text, ev });
    if (org.w9.log.length > 30) org.w9.log.length = 30;
  }
  function tickOrgs(st, ctx, out) {
    const rng = st.w9.rng;
    const abs = nowAbs(st, ctx);
    for (const org of Object.values(st.orgs || {})) {
      if (org.status !== "active") continue;
      const w = ensureOrg(st, ctx, org);
      const size = orgSize(st, ctx, org);
      const wars = ctx.relations(st, org.id).filter((r) => r.state === "war").length;
      const pay = org.payBudget || 30;
      const join = Math.max(0, (org.reputation || 30) / 9e3 + pay / 18e3 + (org.treasury > 5e4 ? 15e-4 : 0) - wars * 15e-4) * (size < 140 ? 1 : 0.15);
      const leave = Math.max(0, 35e-4 + (100 - (org.stability || 50)) / 25e3 + wars * 2e-3 + (org.treasury < 5e3 ? 4e-3 : 0) + (size > 120 ? 2e-3 : 0));
      const joined = Math.floor(size * join) + (rand(rng, S3) < size * join % 1 ? 1 : 0);
      const left = Math.min(w.cohort, Math.floor(size * leave) + (rand(rng, S3) < size * leave % 1 ? 1 : 0));
      w.cohort += joined - left;
      w.recruitsYtd += joined;
      w.exitsYtd += left;
      if (joined >= 3) log(org, abs, `${joined} new members came in.`);
      if (left >= 3) log(org, abs, `${left} members drifted away.`);
      w.tension = Math.max(0, Math.min(100, w.tension + (wars ? 1.2 : -0.6) + (pay < 25 ? 0.8 : 0) + ((org.stability || 50) < 40 ? 1 : -0.3) + (rand(rng, S3) - 0.5)));
      for (const f of w.factions) f.mood = Math.max(0, Math.min(100, f.mood + (rand(rng, S3) - 0.5) * 4 - (w.tension > 60 ? 1 : 0)));
      const unhappy = w.factions.filter((f) => f.mood < 25 && f.share < 0.5 && w.factions.length > 1);
      if (unhappy.length && w.tension > 70 && chance(rng, S3, 0.04)) {
        const f = unhappy[0];
        const loss = Math.round(w.cohort * f.share);
        w.cohort -= loss;
        const leader = f.leader && st.people[f.leader];
        if (leader && leader.org === org.id && leader.rank < 4) ctx.leaveOrg(st, f.leader);
        w.factions = w.factions.filter((x) => x !== f);
        const tot = w.factions.reduce((a, x) => a + x.share, 0) || 1;
        w.factions.forEach((x) => x.share = x.share / tot);
        w.tension = Math.max(0, w.tension - 30);
        const ev = emit(st, ctx, { type: "org.split", actors: leader ? [f.leader] : [], affected: [], vis: "public", sev: 2, text: `The ${f.name.toLowerCase()} broke away from the ${org.short || org.name}${leader ? `, following ${leader.name}` : ""}. About ${loss} people left with them.` });
        log(org, abs, `The ${f.name} faction broke away (${loss} left).`, ev);
        out.push({ ev, pid: f.leader, pri: 40, kind: "streets" });
      }
      let head = ctx.leader(st, org.id);
      if (head && w.head && head !== w.head) {
        const ev = emit(st, ctx, { type: "org.new_leader", actors: [head], affected: [w.head], vis: "public", sev: 2, text: `${st.people[head].name} now runs the ${org.short || org.name}${st.people[w.head] && st.people[w.head].status === "dead" ? `, after ${st.people[w.head].name}'s death` : ""}.` });
        log(org, abs, `${st.people[head].name} took over.`, ev);
        w.tension = Math.min(100, w.tension + 10);
        out.push({ ev, pid: head, pri: 45, kind: "streets" });
      }
      w.head = head;
      if (!head) {
        const next = ctx.members(st, org.id).filter((id) => id !== "amir" && st.people[id].status === "active").sort((a, b) => (st.people[b].rank || 0) - (st.people[a].rank || 0) || (st.people[b].orgLoyalty || 0) - (st.people[a].orgLoyalty || 0))[0];
        if (next) {
          ctx.setRank(st, next, 4);
          w.head = next;
          const ev = emit(st, ctx, { type: "org.new_leader", actors: [next], vis: "public", sev: 2, text: `${st.people[next].name} now runs the ${org.short || org.name}.` });
          log(org, abs, `${st.people[next].name} took over.`, ev);
          w.tension = Math.min(100, w.tension + 10);
          out.push({ ev, pid: next, pri: 45, kind: "streets" });
        }
      }
      assignFactionLeaders(st, ctx, org);
      for (const d of Object.values(st.districts || {})) {
        const inf = d.influence || (d.influence = {});
        if (!(org.id in inf) && org.home !== d.id) continue;
        const strength = size * ((org.reputation || 30) / 50) * ((org.stability || 50) / 60);
        const drift = (strength / 100 - 0.6) * 0.15 + (rand(rng, S3) - 0.5) * 0.4;
        inf[org.id] = Math.max(0, Math.min(100, (inf[org.id] || 5) + drift));
      }
    }
  }
  function tickStreets(st, ctx, out) {
    const rng = st.w9.rng;
    const abs = nowAbs(st, ctx);
    const w = st.w9;
    w.street || (w.street = { seq: 0, list: [], stepped: {} });
    for (const s of w.street.list) if (s.status === "developing" && abs >= s.resolveWk) resolve(st, ctx, s, out);
    w.street.list = w.street.list.filter((s, i) => i < 80 || s.status === "developing");
    for (const r of ctx.allRelations(st)) {
      if (r.state !== "war" && r.state !== "rival" && r.state !== "tension") continue;
      const base = r.state === "war" ? 0.18 : r.state === "rival" ? 0.07 : 0.03;
      for (let n = 0, p0 = base; n < 3 && chance(rng, S3, p0); n++, p0 *= 0.5) spawnSituation(st, ctx, r, abs, out);
    }
  }
  function spawnSituation(st, ctx, r, abs, out) {
    const rng = st.w9.rng;
    const w = st.w9;
    {
      const A = ctx.members(st, r.a).filter((id2) => id2 !== "amir" && st.people[id2].status === "active");
      const B = ctx.members(st, r.b).filter((id2) => id2 !== "amir" && st.people[id2].status === "active");
      if (!A.length || !B.length) return;
      const a = pick(rng, S3, A), b = pick(rng, S3, B);
      const id = "ss" + ++w.street.seq;
      const grudge = st.orgs[r.a].w9 && st.orgs[r.a].w9.grudges.find((g) => g.against === r.b && !g.done) || null;
      const ev = emit(st, ctx, { type: "street.developing", actors: [a, b], vis: "private", sev: 1, parents: [grudge && grudge.ev], text: `Trouble was building between ${st.people[a].name} of the ${st.orgs[r.a].short} and ${st.people[b].name} of the ${st.orgs[r.b].short}.` });
      if (grudge) grudge.done = abs;
      const s = { id, wk: abs, a, b, orgA: r.a, orgB: r.b, district: st.people[a].home || st.orgs[r.a].home, status: "developing", resolveWk: abs + 1, player: null, ev, outcome: null };
      w.street.list.unshift(s);
      const mine = ctx.playerOrg(st);
      const friend = [a, b].find((x) => st.people[x].known && st.people[x].rel >= 45);
      const sender = mine === r.a ? a : mine === r.b ? b : friend;
      if (!sender || w.street.stepped[r.a + "|" + r.b]) return;
      const other = sender === a ? b : a;
      s.player = "asked";
      s.sender = sender;
      const p = st.people[sender], o = st.people[other];
      postMessage(st, ctx, { from: sender, title: p.name, kind: "street", eventId: ev, expires: abs + 1, data: { sid: id }, text: `It's about to go down with ${o.short || o.name} from the ${st.orgs[other === a ? r.a : r.b].short}. ${pick(rng, S3, ["We could use you there.", "You with us or not?", "I'm going either way.", "Don't leave me out there alone."])}`, replies: [{ key: "join", label: "I'm coming", hours: 6 }, { key: "calm", label: "Try to talk everyone down", hours: 6 }, { key: "decline", label: "I'm staying out of it" }, { key: "step", label: "Step away from this feud for good" }] });
      out.push({ ev, pid: sender, pri: 86, kind: "message" });
    }
  }
  function joinBlocked(st) {
    if (st.jail > 0) return "You are locked up";
    if ((st.stats.health || 0) < 30) return "You're still hurt from last time";
    if (st.age < 14) return "Too young";
    return false;
  }
  function replyStreet(st, ctx, m, key) {
    const s = st.w9.street.list.find((x) => x.id === m.data.sid);
    if (!s || s.status !== "developing") return "It was already over by the time you answered.";
    const p = st.people[m.from];
    if (key === "join" || key === "calm") {
      const why = joinBlocked(st);
      if (why) throw ctx.err("not_allowed", why);
      ctx.spendHours(st, 6, "Going there");
      s.player = key;
      ctx.relate(st, m.from, key === "join" ? 6 : 2, key === "join" ? 4 : 2);
      return key === "join" ? `I told ${p.short || p.name} I was coming.` : `I went to try to cool things down before anyone did something stupid.`;
    }
    if (key === "step") {
      st.w9.street.stepped[s.orgA + "|" + s.orgB] = nowAbs(st, ctx);
      s.player = "declined";
      ctx.relate(st, m.from, -6, -4);
      ctx.standing(st, -4);
      return `I told ${p.short || p.name} I was done with this feud. Not everyone took it well.`;
    }
    s.player = "declined";
    ctx.relate(st, m.from, -3, -1);
    return `I told ${p.short || p.name} I was staying out of it. ${p.gender === "f" ? "She" : "He"} went anyway.`;
  }
  function resolve(st, ctx, s, out) {
    var _a, _b;
    const rng = st.w9.rng;
    const abs = nowAbs(st, ctx);
    const A = st.people[s.a], B = st.people[s.b];
    if (!A || !B || A.status !== "active" || B.status !== "active") {
      s.status = "fizzled";
      s.outcome = "none";
      return;
    }
    const heat = ((A.traits.aggression || 50) + (B.traits.aggression || 50)) / 2 - ((A.traits.caution || 50) + (B.traits.caution || 50)) / 4;
    const calm = s.player === "calm" ? 25 : 0, join = s.player === "join" ? 8 : 0;
    const police = (st.districts[s.district] || {}).police || 40;
    const o = weighted(rng, S3, [
      { k: "none", w: 30 + calm - heat * 0.2 },
      { k: "standoff", w: 25 + calm * 0.6 },
      { k: "hurt", w: 14 + heat * 0.25 + join },
      { k: "serious", w: 4 + heat * 0.1 + join * 0.5 },
      { k: "arrest", w: 6 + police / 10 },
      { k: "bystander", w: 1.2 + heat * 0.02 },
      { k: "death", w: 0.6 + heat * 0.015 + join * 0.1 }
    ]).k;
    s.status = "resolved";
    s.outcome = o;
    s.resolved = abs;
    const there = s.player === "join" || s.player === "calm";
    const victim = chance(rng, S3, 0.5) ? s.a : s.b, other = victim === s.a ? s.b : s.a;
    const V = st.people[victim];
    const place = ctx.districtName(st, s.district);
    const texts = {
      none: `The trouble between ${A.name} and ${B.name} blew over before anything happened.`,
      standoff: `${A.name} and ${B.name}'s people faced off in ${place}, then walked away.`,
      hurt: `${V.name} was hurt in a clash with the ${st.orgs[victim === s.a ? s.orgB : s.orgA].short} in ${place}. ${V.gender === "f" ? "She" : "He"} will recover.`,
      serious: `${V.name} was badly hurt in a clash in ${place} and is in the hospital.`,
      arrest: `Police broke up a confrontation in ${place}. ${V.name} was arrested.`,
      bystander: `A confrontation in ${place} went wrong and a neighbor who had nothing to do with it was hurt.`,
      death: `${V.name} died after a confrontation in ${place}. The neighborhood is in mourning.`
    };
    const sev = { none: 1, standoff: 1, hurt: 2, serious: 3, arrest: 2, bystander: 3, death: 3 }[o];
    const ev = emit(st, ctx, { type: "street." + o, actors: [s.a, s.b].concat(there ? ["amir"] : []), affected: o === "none" || o === "standoff" ? [] : [victim], vis: sev >= 2 || there ? "public" : "known", sev, parents: [s.ev], city: (st.districts[s.district] || {}).city, text: texts[o] });
    s.result = ev;
    const d = st.districts[s.district];
    if (d && sev >= 2) d.community = Math.max(0, (d.community || 50) - sev * 2), d.conflict = Math.min(100, (d.conflict || 0) + sev * 3);
    if (sev >= 2) ctx.news(st, texts[o], s.district);
    if (o === "hurt" || o === "serious") {
      V.w9 || (V.w9 = {});
      ((_a = V.w9).life || (_a.life = { sick: null, saving: null, course: null, baby: null, school: null, owns: [] })).sick = { what: o === "serious" ? "injuries from a fight" : "a beating", until: abs + (o === "serious" ? int(rng, S3, 6, 14) : int(rng, S3, 2, 4)), ev };
      V.mood = "angry";
    }
    if (o === "arrest") ctx.npcJailed(st, victim, ev);
    if (o === "death") ctx.npcDied(st, victim, texts[o], ev);
    if (o === "bystander") ctx.bystander(st, s.district, ev);
    if (sev >= 2) for (const [pid, q] of Object.entries(st.people)) {
      if (pid === victim || q.status !== "active" || !q.bonds) continue;
      const b = q.bonds[victim] || 0;
      if (b >= 40) {
        q.w9 || (q.w9 = {});
        ((_b = q.w9).mem || (_b.mem = [])).unshift({ ev, text: o === "death" ? `Lost ${V.name}` : `${V.name} got hurt`, w: o === "death" ? -6 : -3, wk: abs });
        if (o === "death") q.mood = "grieving";
      }
    }
    if (sev >= 2 && o !== "arrest") {
      const victimsOrg = victim === s.a ? s.orgA : s.orgB, otherOrg = victimsOrg === s.orgA ? s.orgB : s.orgA;
      const vo = st.orgs[victimsOrg];
      vo && vo.w9 && vo.w9.grudges.push({ against: otherOrg, ev, wk: abs });
      ctx.relationShift(st, s.orgA, s.orgB, -sev * 4);
    }
    if (o === "none" || o === "standoff") ctx.relationShift(st, s.orgA, s.orgB, s.player === "calm" ? 4 : 1);
    if (there) {
      if (s.player === "calm" && (o === "none" || o === "standoff")) {
        ctx.rep(st, { trustworthy: 3, respect: 1 });
        ctx.journal(st, `I talked people down in ${place}. Nobody got hurt.`);
      } else if (s.player === "join") ctx.rep(st, { respect: 3, standing: 3, heat: sev * 3 });
      const hurtMe = (o === "hurt" || o === "serious" || o === "bystander") && chance(rng, S3, s.player === "join" ? 0.35 : 0.15);
      if (hurtMe) ctx.hurtPlayer(st, o === "serious" ? 25 : 12, ev);
      if (sev >= 2) {
        const caseId = ctx.openCase(st, { title: o === "death" ? `Death in ${place}` : o === "bystander" ? `Bystander hurt in ${place}` : `Fight in ${place}`, allegation: o === "death" ? "Homicide" : o === "bystander" || o === "serious" ? "Aggravated assault" : "Assault", sev: o === "death" ? 3 : o === "serious" || o === "bystander" ? 2 : 1, involved: [s.a, s.b], district: s.district, evidence: s.player === "calm" ? 8 : 20 + int(rng, S3, 0, 15), ev });
        s.caseId = caseId;
      }
      out.push({ ev, pid: s.sender, pri: 90, kind: "streets" });
    } else if (s.player === "declined" || s.player === "asked") {
      out.push({ ev, pid: s.sender, pri: sev >= 2 ? 70 : 30, kind: "streets" });
      if (sev >= 2 && s.sender && st.people[s.sender]) ctx.memory(st, s.sender, "Wasn't there when it went down", "neutral", -2);
    }
  }

  // src/v09/npc.js
  var ROMANCE_KINDS = /* @__PURE__ */ new Set(["date_ask", "npc_ask", "proposal", "confront"]);
  var S4 = "npc";
  var SECTORS = {
    retail: { name: "Retail", titles: ["Cashier", "Stock associate", "Shift lead", "Store manager"], pay: [24e3, 31e3, 38e3, 54e3] },
    logistics: { name: "Logistics", titles: ["Warehouse associate", "Forklift operator", "Dispatcher", "Logistics supervisor"], pay: [29e3, 35e3, 43e3, 61e3] },
    care: { name: "Health care", titles: ["Home health aide", "Medical assistant", "Registered nurse", "Clinic manager"], pay: [27e3, 36e3, 72e3, 88e3] },
    trades: { name: "Trades", titles: ["Apprentice electrician", "Electrician", "Licensed contractor", "Site foreman"], pay: [31e3, 52e3, 68e3, 84e3] },
    food: { name: "Food service", titles: ["Line cook", "Server", "Sous chef", "Restaurant manager"], pay: [23e3, 26e3, 39e3, 57e3] },
    office: { name: "Office", titles: ["Receptionist", "Office coordinator", "Analyst", "Operations manager"], pay: [3e4, 41e3, 63e3, 92e3] },
    creative: { name: "Creative", titles: ["Part-time designer", "Freelance designer", "Studio producer", "Creative director"], pay: [19e3, 34e3, 55e3, 98e3] },
    transit: { name: "Transit", titles: ["Rideshare driver", "Bus operator", "Route supervisor", "Depot manager"], pay: [26e3, 44e3, 55e3, 7e4] },
    education: { name: "Education", titles: ["Teaching aide", "Teacher", "Senior teacher", "Assistant principal"], pay: [25e3, 48e3, 58e3, 79e3] }
  };
  var EMPLOYERS = {
    retail: ["Haddad Market", "Harlow Center Mall", "Linden Corner Store", "Northgate Pharmacy"],
    logistics: ["Calder Freight", "Ramirez Moving", "Pier Nine Logistics", "Ferris Yards Depot"],
    care: ["Harlow General", "Northgate Clinic", "Bellmont Family Health", "Lakeshore Medical"],
    trades: ["Bellmont Builders", "Ashford Electric", "Calder Roofing", "Millbrook Contractors"],
    food: ["Linden Diner", "Old Quay Grill", "Harlow Noodle Bar", "Ashford Bakery"],
    office: ["Harlow Mutual", "City Records Office", "Ashford Print Co.", "Calder Insurance"],
    creative: ["Pier Nine Studios", "Northgate Print Shop", "Harlow Arts Collective", "Freelance"],
    transit: ["Harlow Transit", "Citywide Rides", "Lakeshore Bus Co.", "Airport Shuttle"],
    education: ["Bellmont High", "Linden Elementary", "Harlow Community College", "Northgate Academy"]
  };
  var VENTURES = ["food truck", "barbershop", "phone repair shop", "cleaning service", "corner cafe", "tattoo studio", "moving company", "nail salon", "auto detailing shop"];
  var sectorFor = (p, rng) => {
    const t = p.traits || {};
    const w = [
      { k: "retail", w: 3 },
      { k: "logistics", w: 2 + (t.aggression || 50) / 60 },
      { k: "care", w: 1 + (t.warmth || 50) / 30 },
      { k: "trades", w: 1.5 + (t.caution || 50) / 60 },
      { k: "food", w: 2.5 },
      { k: "office", w: 1 + (t.ambition || 50) / 40 },
      { k: "creative", w: 0.8 + (t.ambition || 50) / 70 },
      { k: "transit", w: 1.5 },
      { k: "education", w: 0.6 + (t.warmth || 50) / 60 }
    ];
    return weighted(rng, S4, w).k;
  };
  function makeJob(rng, p, level = 0, sector = null, abs = 0) {
    const k = sector && SECTORS[sector] ? sector : sectorFor(p, rng);
    const sec = SECTORS[k];
    const lv = Math.max(0, Math.min(sec.titles.length - 1, level));
    const wage = Math.round(sec.pay[lv] * (0.9 + rand(rng, S4) * 0.2));
    return { sector: k, level: lv, title: sec.titles[lv], employer: pick(rng, S4, EMPLOYERS[k]), wage, since: abs };
  }
  var isStreet = (p) => !!(p.org && p.rank);
  var adult = (p) => (p.age || 0) >= 18;
  var active = (p) => p.status === "active" && !(p.away > 0);
  var isFamily = (st, id, p) => id === "mom" || p.group === "family";
  function ensureProfile(st, ctx, id, p) {
    if (p.w9) return p.w9;
    const rng = st.w9.rng;
    const abs = nowAbs(st, ctx);
    const t = p.traits || {};
    const roll = rand(rng, S4);
    const pref = roll < 0.86 ? "opposite" : roll < 0.94 ? "same" : "any";
    let job = null;
    if (adult(p) && !isStreet(p)) {
      const fixed = ctx.fixedIncome(id);
      if (fixed != null && fixed > 0) job = { sector: "fixed", level: 1, title: p.role || "Working", employer: "", wage: fixed, since: abs - 52 };
      else if (rand(rng, S4) < 0.82) job = makeJob(rng, p, int(rng, S4, 0, (t.ambition || 50) > 70 ? 2 : 1), null, abs - int(rng, S4, 4, 200));
    }
    p.w9 = { v: 1, job, pref, goal: null, mem: [], lastAct: abs - 10, cd: {}, owes: null, partnerId: null, partnerSince: null, venture: null };
    return p.w9;
  }
  function remember2(p, evId, text, w, abs) {
    p.w9.mem.unshift({ ev: evId, text, w, wk: abs });
    if (p.w9.mem.length > 16) {
      p.w9.mem.sort((a, b) => Math.abs(b.w) - Math.abs(a.w) || b.wk - a.wk);
      p.w9.mem.length = 16;
    }
  }
  function needs(st, ctx, id, p) {
    const f = ctx.npcFin(p);
    const liquid = (p.cash || 0) + (f.savings || 0);
    const wage = p.w9.job ? p.w9.job.wage : isStreet(p) ? p.rank * 6e3 : 0;
    const cost = adult(p) ? 16e3 + (p.family && p.family.kids || 0) * 3500 : 0;
    const money = adult(p) ? Math.max(0, Math.min(100, 50 + (cost - wage) / 400 - liquid / 300)) : 0;
    let social = 0;
    for (const v of Object.values(p.bonds || {})) if (v >= 45) social++;
    const partner = p.family && p.family.partner;
    return { money, lonely: Math.max(0, 70 - social * 18), romance: adult(p) && !partner && id !== st.partner ? 40 + (p.traits.warmth || 50) / 3 : 0, purpose: p.w9.job || isStreet(p) || !adult(p) ? 0 : 60, liquid, wage };
  }
  function chooseGoal(st, ctx, id, p, n) {
    const t = p.traits || {};
    const rng = st.w9.rng;
    const opts = [];
    if (adult(p) && !p.w9.job && !isStreet(p)) opts.push({ k: "find_work", w: 4 + n.money / 15 });
    if (p.w9.job && p.w9.job.sector !== "fixed" && p.w9.job.sector !== "own" && (t.ambition || 50) > 45) opts.push({ k: "better_job", w: (t.ambition || 50) / 35 });
    if (n.romance > 0) opts.push({ k: "find_partner", w: n.romance / 45 });
    if (n.lonely > 30) opts.push({ k: "make_friend", w: n.lonely / 30 });
    if (adult(p) && !isFamily(st, id, p) && (n.money > 70 || (t.ambition || 50) > 80)) opts.push({ k: "move", w: 0.4 + n.money / 120 });
    if (adult(p) && (t.ambition || 50) > 68 && n.liquid > 9e3 && !p.w9.venture && !isStreet(p)) opts.push({ k: "venture", w: (t.ambition - 55) / 20 });
    if (p.known && p.rel >= 35 && (t.warmth || 50) > 55 && inviteOk(st, id, p)) opts.push({ k: "see_player", w: 0.6 + (p.rel - 35) / 40 });
    opts.push({ k: "steady", w: 2 + (t.caution || 50) / 40 });
    const g = weighted(rng, S4, opts);
    return g ? g.k : "steady";
  }
  var PLAYER_DISTRICT = null;
  function vis(st, p, notable = false) {
    if (p.known && (p.rel || 0) >= 15) return "known";
    return notable && PLAYER_DISTRICT && p.home === PLAYER_DISTRICT ? "public" : "private";
  }
  function cityOf(st, ctx, p) {
    return p.city || ctx.cityOfDistrict(st, p.home) || "harlow";
  }
  var CTX = null;
  function tickNpcs(st, ctx, out) {
    var _a;
    CTX = ctx;
    const rng = st.w9.rng;
    const abs = nowAbs(st, ctx);
    const regime = ctx.regime(st);
    PLAYER_DISTRICT = ctx.playerDistrict(st);
    const ids = Object.keys(st.people).sort();
    for (const id of ids) {
      const p = st.people[id];
      const pid = p.w9 && p.w9.partnerId;
      if (!pid) continue;
      const q = st.people[pid];
      if (!q || !q.w9 || q.w9.partnerId !== id || q.status === "dead" || p.status === "dead") {
        p.w9.partnerId = null;
        if (q && q.status === "dead" && p.family && p.family.partner === q.name) p.family.partner = null, p.mood = "grieving";
      }
    }
    const byCity = {};
    for (const id of ids) {
      const p = st.people[id];
      if (!active(p) || id === "amir") continue;
      ensureProfile(st, ctx, id, p);
      if (p.w9.job && (!Number.isFinite(p.w9.job.wage) || !p.w9.job.title)) p.w9.job = Object.assign(makeJob(st.w9.rng, p, 0, p.w9.job.sector, abs), p.w9.job.employer ? { employer: p.w9.job.employer } : {});
      (byCity[_a = cityOf(st, ctx, p)] || (byCity[_a] = [])).push(id);
    }
    for (const id of ids) {
      const p = st.people[id];
      if (!p.w9 || !active(p) || (p.age || 0) < 13) continue;
      const n = needs(st, ctx, id, p);
      const salient = !!(p.known && (p.rel || 0) >= 20);
      stepJob(st, ctx, id, p, n, regime, abs, out);
      stepCouple(st, ctx, id, p, abs, out);
      stepLoan(st, ctx, id, p, abs, out);
      lifeBeats(st, ctx, id, p, salient, abs, out, vis, remember2);
      if (p.w9.life && p.w9.life.sick) continue;
      if (!p.w9.goal || abs - p.w9.goal.since > 30) {
        const k = chooseGoal(st, ctx, id, p, n);
        p.w9.goal = { k, since: abs, tries: 0, cause: p.w9.mem[0] && p.w9.mem[0].wk > abs - 8 ? p.w9.mem[0].ev : null };
        trace(st, ctx, id, `goal ${k}: money ${Math.round(n.money)}, lonely ${Math.round(n.lonely)}, romance ${Math.round(n.romance)}, purpose ${n.purpose}`);
      }
      const energy = (0.1 + (p.traits.ambition || 50) / 700 + (n.money > 70 ? 0.08 : 0)) * (salient ? 1.8 : 1);
      if (abs - p.w9.lastAct >= 1 && chance(rng, S4, energy)) {
        p.w9.lastAct = abs;
        p.w9.goal.tries++;
        pursue(st, ctx, id, p, n, byCity, abs, out);
      }
    }
  }
  function stepJob(st, ctx, id, p, n, regime, abs, out) {
    const rng = st.w9.rng;
    const j = p.w9.job;
    if (!j || j.sector === "fixed" || j.sector === "own") return;
    const t = p.traits;
    const shock = regime === "recession" ? 2.6 : regime === "boom" ? 0.45 : regime === "inflation" ? 1.4 : 1;
    if (chance(rng, S4, 16e-4 * shock * (1.3 - (t.caution || 50) / 200))) {
      const ev = emit(st, ctx, { type: "npc.laid_off", actors: [id], city: cityOf(st, ctx, p), vis: vis(st, p, j.level >= 2), sev: 2, text: `${p.name} lost the ${j.title.toLowerCase()} job at ${j.employer}${regime === "recession" ? " as the downturn hit" : ""}.`, changes: { job: null } });
      remember2(p, ev, `Lost my job at ${j.employer}`, -3, abs);
      p.w9.job = null;
      p.w9.goal = { k: "find_work", since: abs, tries: 0, cause: ev };
      p.mood = "stressed";
      out.push({ ev, pid: id, pri: 45, kind: "people" });
      return;
    }
    const sec = SECTORS[j.sector];
    if (sec && j.level < sec.titles.length - 1 && abs - j.since > 30 && chance(rng, S4, 25e-4 * ((t.ambition || 50) / 50))) {
      const old = j.title;
      j.level++;
      j.title = sec.titles[j.level];
      j.wage = Math.round(Math.max(j.wage * 1.12, sec.pay[j.level] * (0.92 + rand(rng, S4) * 0.16)));
      j.since = abs;
      const ev = emit(st, ctx, { type: "npc.promoted", actors: [id], vis: vis(st, p), sev: 1, text: `${p.name} was promoted from ${old.toLowerCase()} to ${j.title.toLowerCase()} at ${j.employer}.` });
      remember2(p, ev, `Promoted to ${j.title}`, 2, abs);
      p.mood = "steady";
      out.push({ ev, pid: id, pri: 25, kind: "people" });
    }
  }
  function stepCouple(st, ctx, id, p, abs, out) {
    const rng = st.w9.rng;
    const pid = p.w9.partnerId;
    if (!pid || id > pid) return;
    const q = st.people[pid];
    if (!q || q.status === "dead" || !q.w9 || q.w9.partnerId !== id) {
      p.w9.partnerId = null;
      if (q && q.status === "dead") {
        p.family.partner = null;
        p.mood = "grieving";
      }
      return;
    }
    const b = p.bonds[pid] || 0;
    const strain = (p.w9.job ? 0 : 0.6) + (q.w9 && q.w9.job ? 0 : 0.6) + ((p.traits.aggression || 50) + (q.traits.aggression || 50)) / 160;
    const drift = (((p.traits.warmth || 50) + (q.traits.warmth || 50)) / 100 - strain) * 0.6 + (rand(rng, S4) - 0.5) * 2;
    p.bonds[pid] = Math.max(-100, Math.min(100, b + drift));
    q.bonds[id] = p.bonds[pid];
    const since = p.w9.partnerSince || abs;
    if (p.bonds[pid] < 25 && chance(rng, S4, 0.04)) {
      const ev = emit(st, ctx, { type: "npc.breakup", actors: [id, pid], vis: vis(st, p) === "known" || vis(st, q) === "known" ? "known" : "private", sev: 2, text: `${p.name} and ${q.name} broke up after ${Math.max(1, Math.round((abs - since) / 4))} months together.` });
      p.family.partner = null;
      q.family.partner = null;
      p.w9.partnerId = q.w9.partnerId = null;
      p.family.married = false;
      q.family.married = false;
      p.bonds[pid] = q.bonds[id] = Math.min(p.bonds[pid], 5);
      remember2(p, ev, `Broke up with ${q.name}`, -3, abs);
      remember2(q, ev, `Broke up with ${p.name}`, -3, abs);
      out.push({ ev, pid: p.known ? id : pid, pri: 35, kind: "people" });
      return;
    }
    if (!p.family.married && abs - since > 60 && p.bonds[pid] > 75 && chance(rng, S4, 0.012)) {
      p.family.married = true;
      q.family.married = true;
      const ev = emit(st, ctx, { type: "npc.married", actors: [id, pid], vis: vis(st, p) === "known" || vis(st, q) === "known" ? "known" : vis(st, p, true), sev: 2, parents: [p.w9.coupleEv], text: `${p.name} and ${q.name} got married.` });
      remember2(p, ev, `Married ${q.name}`, 4, abs);
      remember2(q, ev, `Married ${p.name}`, 4, abs);
      out.push({ ev, pid: p.known ? id : pid, pri: 40, kind: "people" });
    }
  }
  function stepLoan(st, ctx, id, p, abs, out) {
    const rng = st.w9.rng;
    const o = p.w9.owes;
    if (!o) return;
    const f = ctx.npcFin(p);
    const can = (p.cash || 0) + (f.savings || 0) >= o.amt + 500 && p.w9.job;
    const honest = ((p.traits.loyalty || 50) + (100 - (p.traits.greed || 50))) / 200;
    if (can && abs - o.wk >= 3 && chance(rng, S4, 0.06 * honest + 0.02)) {
      const fromSav = Math.min(f.savings || 0, o.amt);
      f.savings -= fromSav;
      p.cash = Math.max(0, (p.cash || 0) - (o.amt - fromSav));
      const ev = emit(st, ctx, { type: "npc.repaid", actors: [id], affected: ["amir"], parents: [o.ev], vis: "known", sev: 1, text: `${p.name} paid back the ${ctx.money(o.amt)} you lent.` });
      ctx.payPlayer(st, o.amt, `Repaid by ${p.name}`);
      ctx.relate(st, id, 4, 8);
      ctx.memory(st, id, "Paid back the money I lent", "kept_word", 3);
      remember2(p, ev, "Paid back the player", 2, abs);
      postMessage(st, ctx, { from: id, title: p.name, text: `Sent you the ${ctx.money(o.amt)}. Thank you for having my back when I needed it.`, eventId: ev });
      p.w9.owes = null;
      out.push({ ev, pid: id, pri: 60, kind: "money" });
    } else if (abs - o.wk > 52 && !o.late) {
      o.late = true;
      const ev = emit(st, ctx, { type: "npc.loan_overdue", actors: [id], affected: ["amir"], parents: [o.ev], vis: "known", sev: 1, text: `It has been a year since you lent ${p.name} ${ctx.money(o.amt)}. Nothing has come back yet.` });
      out.push({ ev, pid: id, pri: 30, kind: "money" });
    }
  }
  function candidatesIn(st, ids, self, n, rng) {
    if (!ids || ids.length < 2) return [];
    const out = [];
    for (let i = 0; i < Math.min(n, ids.length * 2) && out.length < n; i++) {
      const c = ids[Math.floor(rand(rng, S4) * ids.length)];
      if (c !== self && !out.includes(c)) out.push(c);
    }
    return out;
  }
  function attracted2(a, b) {
    const pa = a.w9.pref, ga = a.gender, gb = b.gender;
    return pa === "any" || (pa === "opposite" ? ga !== gb : ga === gb);
  }
  function pursue(st, ctx, id, p, n, byCity, abs, out) {
    const rng = st.w9.rng;
    const g = p.w9.goal;
    const t = p.traits;
    const city = cityOf(st, ctx, p);
    const regime = ctx.regime(st);
    switch (g.k) {
      case "find_work": {
        const odds = 0.22 + (t.ambition || 50) / 400 + Math.min(0.2, g.tries * 0.02) - (regime === "recession" ? 0.1 : 0);
        if (chance(rng, S4, odds)) {
          const sk = p.w9.skill;
          p.w9.job = makeJob(rng, p, sk ? 1 : chance(rng, S4, 0.2) ? 1 : 0, sk ? sk.sector : null, abs);
          const ev = emit(st, ctx, { type: "npc.hired", actors: [id], city, vis: vis(st, p, p.w9.job.level >= 1), sev: 1, parents: [g.cause, sk && sk.ev], text: `${p.name} started work as ${aOrAn(p.w9.job.title)} at ${p.w9.job.employer}.` });
          remember2(p, ev, `Hired at ${p.w9.job.employer}`, 2, abs);
          p.mood = "steady";
          p.w9.goal = null;
          out.push({ ev, pid: id, pri: 30, kind: "people" });
        } else if (g.tries >= 4 && n.money > 60 && p.known && p.rel >= 40 && !p.w9.owes && !p.w9.cd.ask) {
          askPlayerForHelp(st, ctx, id, p, n, g, abs, out);
        }
        break;
      }
      case "better_job": {
        const j = p.w9.job;
        if (!j) {
          p.w9.goal = null;
          break;
        }
        const sk = p.w9.skill && p.w9.skill.sector !== j.sector ? p.w9.skill : null;
        if (chance(rng, S4, 0.18 + (t.ambition || 50) / 500 + (sk ? 0.15 : 0))) {
          const next = makeJob(rng, p, sk ? 1 : j.level + (chance(rng, S4, 0.5) ? 1 : 0), sk ? sk.sector : chance(rng, S4, 0.6) ? j.sector : null, abs);
          if (next.wage > j.wage * 1.05) {
            const ev = emit(st, ctx, { type: "npc.new_job", actors: [id], city, vis: vis(st, p), sev: 1, parents: [sk && sk.ev], text: `${p.name} left ${j.employer} for a better-paid role as ${aOrAn(next.title)} at ${next.employer}.` });
            p.w9.job = next;
            remember2(p, ev, `Moved up to ${next.employer}`, 2, abs);
            out.push({ ev, pid: id, pri: 22, kind: "people" });
          }
          p.w9.goal = null;
        }
        break;
      }
      case "find_partner": {
        const cands = candidatesIn(st, byCity[city], id, 8, rng).filter((c2) => {
          const q2 = st.people[c2];
          return q2 && adult(q2) && q2.w9 && !(q2.family && q2.family.partner) && c2 !== st.partner && id !== st.partner && Math.abs((q2.age || 0) - (p.age || 0)) <= 12 && attracted2(p, q2) && attracted2(q2, p) && !isFamily(st, c2, q2);
        });
        if (!cands.length) break;
        const c = cands.sort((a, b) => (p.bonds[b] || 0) - (p.bonds[a] || 0))[0];
        const q = st.people[c];
        const spark = (p.bonds[c] || 0) / 100 + ((p.traits.warmth || 50) + (q.traits.warmth || 50)) / 300 - Math.abs((p.traits.aggression || 50) - (q.traits.aggression || 50)) / 250;
        p.bonds[c] = Math.min(100, (p.bonds[c] || 0) + 7);
        q.bonds[id] = Math.min(100, (q.bonds[id] || 0) + 5);
        if ((p.bonds[c] || 0) >= 25 && chance(rng, S4, Math.max(0.03, Math.min(0.35, spark * 0.3)))) {
          p.family.partner = q.name;
          q.family.partner = p.name;
          p.w9.partnerId = c;
          q.w9.partnerId = id;
          p.w9.partnerSince = q.w9.partnerSince = abs;
          p.bonds[c] = q.bonds[id] = Math.max(p.bonds[c], 55);
          const ev = emit(st, ctx, { type: "npc.couple", actors: [id, c], city, vis: vis(st, p) === "known" || vis(st, q) === "known" ? "known" : "private", sev: 1, text: `${p.name} and ${q.name} started seeing each other.` });
          p.w9.coupleEv = q.w9.coupleEv = ev;
          remember2(p, ev, `Started dating ${q.name}`, 3, abs);
          remember2(q, ev, `Started dating ${p.name}`, 3, abs);
          p.w9.goal = null;
          q.w9.goal = null;
          out.push({ ev, pid: p.known ? id : c, pri: 28, kind: "people" });
        } else {
          trace(st, ctx, id, `asked ${c} out; ${q.name} said no (spark ${spark.toFixed(2)})`);
          remember2(p, null, `${q.name} turned me down`, -1, abs);
        }
        break;
      }
      case "make_friend": {
        const cands = candidatesIn(st, byCity[city], id, 6, rng).filter((c2) => st.people[c2] && st.people[c2].w9);
        if (!cands.length) break;
        const c = cands[0];
        const q = st.people[c];
        const clash = Math.abs((p.traits.aggression || 50) - (q.traits.aggression || 50)) > 45 && chance(rng, S4, 0.35);
        if (clash) {
          p.bonds[c] = Math.max(-100, (p.bonds[c] || 0) - 15);
          q.bonds[id] = Math.max(-100, (q.bonds[id] || 0) - 15);
          if (p.bonds[c] <= -30 && !p.w9.cd["feud:" + c]) {
            p.w9.cd["feud:" + c] = abs;
            const ev = emit(st, ctx, { type: "npc.falling_out", actors: [id, c], city, vis: vis(st, p) === "known" && vis(st, q) === "known" ? "known" : "private", sev: 1, text: `${p.name} and ${q.name} had a falling out.` });
            remember2(p, ev, `Fell out with ${q.name}`, -2, abs);
            remember2(q, ev, `Fell out with ${p.name}`, -2, abs);
            out.push({ ev, pid: id, pri: 18, kind: "people" });
          }
        } else {
          const before = p.bonds[c] || 0;
          p.bonds[c] = Math.min(100, before + 10);
          q.bonds[id] = Math.min(100, (q.bonds[id] || 0) + 10);
          if (before < 0 && p.bonds[c] >= 0 && p.w9.cd["feud:" + c]) {
            const parent = (p.w9.mem.find((m) => m.ev && /Fell out/.test(m.text) && m.text.includes(q.name)) || {}).ev;
            const ev = emit(st, ctx, { type: "npc.reconciled", actors: [id, c], city, vis: vis(st, p), sev: 1, parents: [parent], text: `${p.name} and ${q.name} patched things up.` });
            delete p.w9.cd["feud:" + c];
            out.push({ ev, pid: id, pri: 16, kind: "people" });
          }
          p.w9.goal = p.bonds[c] >= 45 ? null : p.w9.goal;
        }
        break;
      }
      case "move": {
        const options = ctx.districtsIn(st, city).filter((d) => d.id !== p.home);
        if (!options.length) break;
        const rich = n.wage > 55e3;
        const choice = options.sort((a, b) => (rich ? b.economy - a.economy : a.economy - b.economy) + (a.conflict - b.conflict) * 0.5)[0];
        const from = ctx.districtName(st, p.home);
        p.home = choice.id;
        const ev = emit(st, ctx, { type: "npc.moved", actors: [id], city, vis: vis(st, p, choice.id === PLAYER_DISTRICT), sev: 1, parents: [g.cause], text: `${p.name} moved from ${from} to ${choice.name}${n.money > 70 ? " to cut costs" : rich ? " for a better place" : ""}.` });
        remember2(p, ev, `Moved to ${choice.name}`, 1, abs);
        p.w9.goal = null;
        out.push({ ev, pid: id, pri: 20, kind: "people" });
        break;
      }
      case "venture": {
        const f = ctx.npcFin(p);
        const cost = int(rng, S4, 6e3, 14e3);
        if ((f.savings || 0) + (p.cash || 0) < cost) {
          p.w9.goal = null;
          break;
        }
        const fromSav = Math.min(f.savings || 0, cost);
        f.savings -= fromSav;
        p.cash = Math.max(0, (p.cash || 0) - (cost - fromSav));
        const kind = pick(rng, S4, VENTURES);
        const ev = emit(st, ctx, { type: "npc.venture", actors: [id], city, vis: vis(st, p, true), sev: 2, text: `${p.name} put ${ctx.money(cost)} of savings into opening a ${kind} in ${ctx.districtName(st, p.home)}.` });
        p.w9.venture = { kind, ev, since: abs, health: 50 + ((p.traits.ambition || 50) - 50) / 3, invested: cost };
        p.w9.job = { sector: "own", level: 0, title: `Owner, ${kind}`, employer: `${p.short || p.name}'s ${kind}`, wage: 2e4, since: abs };
        remember2(p, ev, `Opened my ${kind}`, 3, abs);
        p.w9.goal = null;
        out.push({ ev, pid: id, pri: 35, kind: "people" });
        break;
      }
      case "see_player": {
        if (p.w9.cd.invite && abs - p.w9.cd.invite < 10) break;
        p.w9.cd.invite = abs;
        const what = pick(rng, S4, inviteList(st, id, p));
        const ev = emit(st, ctx, { type: "npc.invite", actors: [id], affected: ["amir"], vis: "known", sev: 1, text: `${p.name} invited you to ${what}.` });
        postMessage(st, ctx, { from: id, title: p.name, kind: "invite", eventId: ev, expires: abs + 1, text: `You around this week? There's ${what}. Would be good to see you.`, replies: [{ key: "yes", label: "I'm in" }, { key: "no", label: "Can't make it" }], data: { what } });
        out.push({ ev, pid: id, pri: 55, kind: "message" });
        p.w9.goal = null;
        break;
      }
      default:
        if (g.tries > 6) p.w9.goal = null;
    }
    if (p.w9.venture) stepVenture(st, ctx, id, p, abs, out);
  }
  function stepVenture(st, ctx, id, p, abs, out) {
    const rng = st.w9.rng;
    const v = p.w9.venture;
    const regime = ctx.regime(st);
    v.health += (rand(rng, S4) - 0.48) * 10 + (regime === "boom" ? 1.5 : regime === "recession" ? -2 : 0) + ((p.traits.caution || 50) - 50) / 60;
    v.health = Math.max(0, Math.min(100, v.health));
    if (!p.w9.job || p.w9.job.sector !== "own") p.w9.job = { sector: "own", level: 0, title: `Owner, ${v.kind}`, employer: `${p.short || p.name}'s ${v.kind}`, wage: 2e4, since: abs };
    p.w9.job.wage = Math.round(8e3 + v.health * 900);
    if (v.health < 12 && abs - v.since > 12) {
      const ev = emit(st, ctx, { type: "npc.venture_closed", actors: [id], vis: vis(st, p, true), sev: 2, parents: [v.ev], text: `${p.name}'s ${v.kind} closed after ${Math.round((abs - v.since) / 4)} months.` });
      remember2(p, ev, `My ${v.kind} closed`, -4, abs);
      p.w9.venture = null;
      p.w9.job = null;
      p.mood = "stressed";
      p.w9.goal = { k: "find_work", since: abs, tries: 0, cause: ev };
      out.push({ ev, pid: id, pri: 32, kind: "people" });
    }
  }
  function askPlayerForHelp(st, ctx, id, p, n, g, abs, out) {
    const amt = Math.round((800 + (n.money - 60) * 40) / 50) * 50;
    p.w9.cd.ask = abs;
    const cause = g.cause ? getEvent(st, g.cause) : null;
    const ev = emit(st, ctx, { type: "npc.asked_help", actors: [id], affected: ["amir"], parents: [g.cause], vis: "known", sev: 1, text: `${p.name} asked you to borrow ${ctx.money(amt)}.` });
    postMessage(st, ctx, {
      from: id,
      title: p.name,
      kind: "request",
      eventId: ev,
      expires: abs + 2,
      text: `I hate asking. ${cause && cause.type === "npc.laid_off" ? "Since I lost my job it's been rough." : cause && cause.type === "npc.venture_closed" ? "Since the shop closed I'm behind on everything." : "Things have been rough."} Could you lend me ${ctx.money(amt)}? I'll pay you back when I'm working again.`,
      replies: [
        { key: "lend", label: `Send ${ctx.money(amt)}`, need: amt },
        { key: "no", label: "I can't right now" }
      ],
      data: { amt }
    });
    out.push({ ev, pid: id, pri: 70, kind: "message" });
  }
  function replyMessage(st, ctx, msgId, key) {
    const m = st.w9.inbox.find((x) => x.id === msgId);
    if (!m) throw ctx.err("invalid", "That message is gone.");
    if (m.answered) throw ctx.err("not_allowed", m.answer === "expired" ? "That moment has passed." : "You already answered.");
    const abs = nowAbs(st, ctx);
    if (m.expires != null && m.expires < abs) throw ctx.err("not_allowed", "That moment has passed.");
    const r = m.replies.find((x) => x.key === key);
    if (!r) throw ctx.err("invalid", "Not a valid reply.");
    const p = m.from && st.people[m.from];
    m.read = true;
    let result = "";
    if (ROMANCE_KINDS.has(m.kind) || m.kind === "street") {
      result = m.kind === "street" ? replyStreet(st, ctx, m, key) : replyRomance(st, ctx, m, key);
      m.answered = true;
      m.answer = key;
      return result;
    }
    if (m.kind === "request" && key === "lend") {
      const amt = m.data.amt;
      if (st.cash < amt) throw ctx.err("insufficient", `You need ${ctx.money(amt)} in clean cash.`);
      ctx.payPlayer(st, -amt, `Lent to ${p.name}`);
      const ev = emit(st, ctx, { type: "player.lent", actors: ["amir"], affected: [m.from], parents: [m.eventId], vis: "known", sev: 1, text: `You lent ${p.name} ${ctx.money(amt)}.` });
      p.w9.owes = { amt, wk: abs, ev };
      p.cash = (p.cash || 0) + amt;
      ctx.relate(st, m.from, 8, 6);
      ctx.memory(st, m.from, "Lent me money when I was broke", "loyal", 4);
      remember2(p, ev, "The player lent me money", 3, abs);
      result = `I lent ${p.short || p.name} ${ctx.money(amt)}.`;
    } else if (m.kind === "request") {
      ctx.relate(st, m.from, -3, -1);
      ctx.memory(st, m.from, "Said no when I asked for help", "neutral", -1);
      remember2(p, m.eventId, "The player couldn't help", -1, abs);
      result = `I told ${p.short || p.name} I couldn't help right now.`;
    } else if (m.kind === "invite" && key === "yes") {
      ctx.relate(st, m.from, 6, 3);
      ctx.mood(st, { happy: 3 });
      ctx.memory(st, m.from, `Came to ${m.data.what}`, "neutral", 2);
      remember2(p, m.eventId, "The player showed up", 2, abs);
      emit(st, ctx, { type: "player.attended", actors: ["amir", m.from], parents: [m.eventId], vis: "known", sev: 1, text: `You went to ${m.data.what} with ${p.name}.` });
      result = `I went to ${m.data.what} with ${p.short || p.name}.`;
    } else if (m.kind === "invite") {
      ctx.relate(st, m.from, -1, 0);
      result = `I told ${p.short || p.name} I couldn't make it.`;
    } else if (m.kind === "share") {
      const warm = key === "visit" || key === "congrats";
      ctx.relate(st, m.from, key === "visit" ? 6 : warm ? 4 : 1, key === "visit" ? 3 : 1);
      if (key === "visit") {
        ctx.mood(st, { happy: 1 });
        ctx.memory(st, m.from, "Came by when I was sick", "loyal", 3);
      }
      remember2(p, m.eventId, warm ? "The player was there for me" : "The player replied", warm ? 2 : 0, abs);
      result = key === "visit" ? `I brought food over to ${p.short || p.name}.` : key === "congrats" ? `I told ${p.short || p.name} how proud I was.` : `I sent ${p.short || p.name} a quick reply.`;
    }
    m.answered = true;
    m.answer = key;
    return result;
  }
  var MENTOR = /counselor|coach|director|teacher|pastor|mentor/i;
  function inviteOk(st, id, p) {
    if (CTX && CTX.currentCity(st) !== cityOf(st, CTX, p) && (p.rel || 0) < 60) return false;
    if (st.age >= 18) return adult(p) || (p.age || 0) >= 16;
    if (!adult(p)) return Math.abs((p.age || 0) - st.age) <= 3;
    return id === "mom" || p.group === "family" || MENTOR.test(p.role || "");
  }
  function inviteList(st, id, p) {
    if (st.age < 18 && adult(p)) return id === "mom" || p.group === "family" ? ["a movie night at home", "a trip to see family in Lakeshore", "the church cookout"] : ["the youth league game at the community center", "a volunteer day at the Linden Community Center", "the college fair at Harlow Community College"];
    if (st.age < 18) return ["a pickup game at the Linden courts", "the open mic at the community center", "a cookout in Linden Park", "a study session at the library", "a birthday thing on Saturday"];
    return ["a cookout in Linden Park", "a pickup game at the Linden courts", "dinner at the Old Quay Grill", "a birthday thing on Saturday", "the open mic at the community center", "a night out downtown"];
  }
  var aOrAn = (s) => (/^[aeiou]/i.test(s) ? "an " : "a ") + s.toLowerCase();

  // src/v09/justice.js
  var justice_exports = {};
  __export(justice_exports, {
    STAGE: () => STAGE,
    ensureCase: () => ensureCase,
    resolveStandoff: () => resolveStandoff,
    stageOf: () => stageOf,
    standoffChoices: () => standoffChoices,
    tickCases: () => tickCases
  });
  var S5 = "justice";
  var STAGE = { unreported: "Reported", investigating: "Open investigation", reopened: "Reopened", charged: "In court", cold: "Inactive", convicted: "Resolved: convicted", acquitted: "Resolved: acquitted", dismissed: "Resolved: dismissed", sealed: "Sealed" };
  var stageOf = (c) => STAGE[c.status] || (c.status ? c.status[0].toUpperCase() + c.status.slice(1) : "Reported");
  var OPEN = /* @__PURE__ */ new Set(["unreported", "investigating", "reopened"]);
  function ensureCase(st, ctx, c) {
    if (c.w9) return c.w9;
    const ev = emit(st, ctx, { type: "case.opened", actors: c.involved || ["amir"], vis: "known", sev: c.sev || 1, text: `A case was opened: ${c.title}.` });
    c.w9 = { events: [ev], history: [{ wk: nowAbs(st, ctx), text: "Case on record" }], opened: nowAbs(st, ctx) };
    return c.w9;
  }
  function note(st, ctx, c, text, type, out, pri) {
    const ev = emit(st, ctx, { type, actors: c.involved || ["amir"], vis: "known", sev: c.sev || 1, parents: [c.w9.events[0]], text: `${c.title}: ${text}` });
    c.w9.events.push(ev);
    c.w9.history.unshift({ wk: nowAbs(st, ctx), text });
    c.decisions && c.decisions.push({ year: ctx.year(st), text });
    out && out.push({ ev, pid: null, pri: pri || 40, kind: "legal" });
    return ev;
  }
  function tickCases(st, ctx, out) {
    const rng = st.w9.rng;
    const abs = nowAbs(st, ctx);
    for (const c of st.cases || []) {
      ensureCase(st, ctx, c);
      if (c.status === "cold") {
        const willing = (c.witnesses || []).filter((w) => w.willing).length;
        if (chance(rng, S5, (ctx.reopenChance() + willing * 0.05) / 52)) {
          c.status = "reopened";
          c.evidence = Math.min(100, (c.evidence || 0) + int(rng, S5, 5, 20));
          note(st, ctx, c, "The case was reopened after new information came in.", "case.reopened", out, 60);
        }
        continue;
      }
      if (!OPEN.has(c.status)) continue;
      const age = abs - (c.w9.opened || abs);
      const drift = (c.status === "investigating" ? rand(rng, S5) * 0.18 : rand(rng, S5) * 0.08 - 0.03) + (st.heat || 0) / 2500;
      c.evidence = Math.max(0, Math.min(100, (c.evidence || 0) + drift * ctx.lawyerFactor(st)));
      for (const w of c.witnesses || []) {
        if (w.willing) continue;
        const p = st.people[w.id];
        if (!p) continue;
        const turn = p.informant ? 0.02 : p.status === "jailed" ? 6e-3 : ctx.opinion(st, w.id) < 5 ? 5e-3 : 15e-4;
        if (chance(rng, S5, turn)) {
          w.willing = true;
          c.evidence = Math.min(100, c.evidence + 25);
          if (c.status === "unreported") c.status = "investigating";
          note(st, ctx, c, `${p.name} gave a statement.`, "case.witness", out, 55);
        }
      }
      if (c.status === "unreported" && c.evidence >= 35) {
        c.status = "investigating";
        note(st, ctx, c, "Police opened an investigation.", "case.investigating", out, 45);
      }
      if ((c.status === "investigating" || c.status === "reopened") && c.evidence >= 60 && chance(rng, S5, 0.03) && !ctx.protected(st, c) && !st.queue.some((q) => q.id === "w9_standoff")) {
        note(st, ctx, c, "Officers came to make an arrest.", "case.arrest_attempt", out, 85);
        ctx.queueStandoff(st, c.id);
      } else if (age > 104 && c.evidence < 35 && chance(rng, S5, 8e-3)) {
        c.status = "cold";
        note(st, ctx, c, "The case went inactive.", "case.cold", out, 35);
      }
    }
  }
  function standoffChoices() {
    return [
      { key: "surrender", label: "Surrender calmly", hint: "Cooperation is noted. You go to booking." },
      { key: "negotiate", label: "Ask for your lawyer and talk it through", hint: "Takes longer. Calmer, if they agree." },
      { key: "refuse", label: "Refuse to come out", hint: "Things get tense. More charges are possible." },
      { key: "resist", label: "Resist", hint: "Someone could get hurt, including you. Serious extra charges." }
    ];
  }
  function resolveStandoff(st, ctx, caseId, key) {
    const c = (st.cases || []).find((x) => x.id === caseId);
    if (!c) return "The officers left. Nothing came of it.";
    const rng = st.w9.rng;
    ensureCase(st, ctx, c);
    let text;
    if (key === "surrender") {
      c.cooperated = true;
      text = "I opened the door and put my hands where they could see them. I was booked the same night.";
    } else if (key === "negotiate") {
      const ok = chance(rng, "action", 0.7);
      c.cooperated = ok;
      text = ok ? "I asked for my lawyer and kept talking. It took hours, but it ended quietly at the station." : "I asked for my lawyer. They didn't wait long. I was taken in.";
    } else if (key === "refuse") {
      c.sev = Math.min(3, (c.sev || 1) + (chance(rng, "action", 0.5) ? 1 : 0));
      ctx.rep(st, { heat: 6 });
      text = "I refused to come out. It dragged on until I had no choice. They added to the charges.";
    } else {
      c.sev = Math.min(3, (c.sev || 1) + 1);
      ctx.rep(st, { heat: 12 });
      const hurt = chance(rng, "action", 0.5);
      if (hurt) ctx.hurtPlayer(st, 18, null);
      text = hurt ? "I resisted. I was hurt and taken in anyway, facing more serious charges." : "I resisted and was taken in anyway, facing more serious charges.";
    }
    note(st, ctx, c, key === "surrender" ? "Arrested; cooperated." : key === "negotiate" ? "Arrested after negotiating through counsel." : key === "refuse" ? "Arrested after a standoff." : "Arrested after resisting.", "case.arrested", null);
    ctx.arrest(st, c, text);
    return text;
  }

  // src/v09/music.js
  var music_exports = {};
  __export(music_exports, {
    BUDGETS: () => BUDGETS,
    PAY_EVERY: () => PAY_EVERY,
    RATE_CENTS_PER_1000: () => RATE_CENTS_PER_1000,
    THEMES: () => THEMES,
    answerOffer: () => answerOffer,
    ensureMusic: () => ensureMusic,
    record: () => record,
    release: () => release,
    releaseAlbum: () => releaseAlbum,
    show: () => show,
    signArtist: () => signArtist,
    startArtist: () => startArtist,
    startLabel: () => startLabel,
    themeAvailable: () => themeAvailable,
    tickMusic: () => tickMusic
  });
  var S6 = "music";
  var RATE_CENTS_PER_1000 = 400;
  var PAY_EVERY = 4;
  var BUDGETS = { home: { label: "Home setup", cost: 200, q: 0, weeks: 1 }, studio: { label: "Studio session", cost: 1500, q: 12, weeks: 2 }, pro: { label: "Pro producer", cost: 6e3, q: 22, weeks: 3 } };
  var THEMES = {
    love: { label: "Love", fit: 1.05 },
    struggle: { label: "Struggle", fit: 1.1 },
    hustle: { label: "Hustle", fit: 1 },
    block: { label: "The neighborhood", fit: 1.05 },
    party: { label: "Celebration", fit: 1.12 },
    memorial: { label: "For someone we lost", fit: 1, needs: "loss" },
    response: { label: "Response to a rival artist", fit: 1, needs: "rival" }
  };
  var GENRES = ["hip-hop", "R&B", "drill", "pop rap", "soul"];
  var WORDS = { a: ["Midnight", "Concrete", "Golden", "Northside", "Paper", "Quiet", "Heavy", "Late", "Pier", "Bellmont", "Summer", "Broken", "Velvet", "Last"], b: ["Hours", "Dreams", "Season", "Promises", "Lights", "Blocks", "Letters", "Prayers", "Money", "Roses", "Runway", "Rain", "Gospel", "Echoes"] };
  var LABELS = [["Harlow Sound", 0.2, 8e3], ["Pier Nine Records", 0.18, 15e3], ["Northgate Music Group", 0.16, 4e4]];
  function ensureMusic(st, ctx) {
    const w = st.w9;
    if (w.music) return w.music;
    const m = w.music = { seq: 0, artists: {}, releases: {}, labels: {}, charts: [], ledger: [], owed: {}, paid: {}, shows: [], offers: [], carry: 0, lastPay: null };
    for (const [name, rate, adv] of LABELS) {
      const id = "lb" + ++m.seq;
      m.labels[id] = { id, name, rate, advance: adv, owner: null, roster: [], cut: 1 - rate };
    }
    const rico = st.people.rico && st.people.rico.status !== "dead" ? ["rico"] : [];
    const others = Object.keys(st.people).filter((id) => id !== "rico" && st.people[id].age >= 16 && st.people[id].age <= 34 && st.people[id].status === "active" && /music|verse|rap|sing|studio/i.test((st.people[id].ambitionText || "") + (st.people[id].personality || "") + (st.people[id].about || ""))).slice(0, 3);
    for (const pid of [...rico, ...others]) addArtist(st, ctx, pid, null);
    while (Object.keys(m.artists).length < 6) {
      const pid = ctx.newPerson(st, { age: int(st.w9.rng, S6, 18, 30), home: pick(st.w9.rng, S6, Object.keys(st.districts)), group: "friend" });
      if (!pid) break;
      st.people[pid].role = "Local artist";
      addArtist(st, ctx, pid, null);
    }
    return m;
  }
  function addArtist(st, ctx, pid, stage) {
    const m = st.w9.music;
    const p = st.people[pid];
    const id = pid === "amir" ? "amir" : "ar_" + pid;
    if (m.artists[id]) return m.artists[id];
    const rng = st.w9.rng;
    const a = { id, pid, name: stage || (p ? p.short && p.short !== p.name ? p.short : p.name.split(" ")[0] : "Amir"), genre: pick(rng, S6, GENRES), fans: pid === "amir" ? 0 : int(rng, S6, 300, 6e3), hype: pid === "amir" ? 0 : int(rng, S6, 5, 40), skill: pid === "amir" ? 20 + Math.round((st.stats.smart || 50) / 10) : int(rng, S6, 25, 70), label: null, catalog: [], since: nowAbs(st, ctx), lastRelease: null, beef: {} };
    m.artists[id] = a;
    if (pid !== "amir" && p) p.w9 && (p.w9.artist = id);
    return a;
  }
  function startArtist(st, ctx, stage) {
    const m = ensureMusic(st, ctx);
    if (m.artists.amir) throw ctx.err("not_allowed", "You already have a SoundBlock profile.");
    if (st.age < 14) throw ctx.err("not_allowed", "Too young");
    const a = addArtist(st, ctx, "amir", stage || st.name.split(" ")[0]);
    emit(st, ctx, { type: "music.artist", actors: ["amir"], vis: "known", sev: 1, text: `You started making music as ${a.name}.` });
    return `I made a SoundBlock profile as ${a.name}. Zero followers. Everyone starts somewhere.`;
  }
  function themeAvailable(st, ctx, key) {
    const t = THEMES[key];
    if (!t.needs) return true;
    if (t.needs === "loss") return lossEvent(st) ? true : "Nobody close to you has died";
    if (t.needs === "rival") return rivalArtist(st, ctx) ? true : "No rival artist has come at you";
    return true;
  }
  function lossEvent(st) {
    for (let i = st.w9.events.length - 1; i >= 0; i--) {
      const e = st.w9.events[i];
      if ((e.type === "street.death" || e.type === "npc.died") && e.affected.some((x) => st.people[x] && (st.people[x].rel || 0) >= 35)) return e;
    }
    const dead = Object.entries(st.people).find(([, p]) => p.status === "dead" && p.known && (p.rel || 0) >= 35);
    return dead ? { id: null, affected: [dead[0]], text: `${dead[1].name} passed away.` } : null;
  }
  function rivalArtist(st, ctx) {
    const me = st.w9.music && st.w9.music.artists.amir;
    if (!me) return null;
    const r = Object.entries(me.beef).filter(([, b]) => b.active).sort((x, y) => y[1].wk - x[1].wk)[0];
    return r ? r[0] : null;
  }
  function record(st, ctx, opt) {
    const m = ensureMusic(st, ctx);
    const a = m.artists.amir;
    if (!a) throw ctx.err("not_allowed", "Make a SoundBlock profile first.");
    const b = BUDGETS[opt.budget];
    if (!b || !THEMES[opt.theme]) throw ctx.err("invalid", "Choose a theme and a budget.");
    const ok = themeAvailable(st, ctx, opt.theme);
    if (ok !== true) throw ctx.err("not_allowed", ok);
    if (st.cash < b.cost) throw ctx.err("insufficient", `${b.label} costs ${ctx.money(b.cost)}; you have ${ctx.money(st.cash)}.`);
    if (m.busy && m.busy.until > nowAbs(st, ctx)) throw ctx.err("not_allowed", "You are already recording something.");
    ctx.spendHours(st, 8, "Recording");
    ctx.payPlayer(st, -b.cost, `Recording: ${b.label}`);
    const rng = st.w9.rng;
    const collab = opt.collab && m.artists[opt.collab];
    const quality = Math.max(5, Math.min(100, Math.round(a.skill * 0.6 + b.q + (collab ? collab.skill * 0.2 : 0) + rand(rng, "action") * 18)));
    const id = "rl" + ++m.seq;
    const abs = nowAbs(st, ctx);
    const ref = opt.theme === "memorial" ? lossEvent(st) : null;
    const target = opt.theme === "response" ? rivalArtist(st, ctx) : null;
    const title = opt.theme === "memorial" && ref && ref.affected[0] && st.people[ref.affected[0]] ? `For ${st.people[ref.affected[0]].short || st.people[ref.affected[0]].name}` : opt.theme === "response" && target ? `${pick(rng, "action", ["Say It Twice", "Receipts", "Not My Name", "Second Verse", "Proof"])}` : `${pick(rng, "action", WORDS.a)} ${pick(rng, "action", WORDS.b)}`;
    const splits = collab ? { amir: 0.6, [collab.id]: 0.4 } : { amir: 1 };
    m.releases[id] = { id, artist: "amir", title, kind: "single", theme: opt.theme, quality, budget: opt.budget, collab: collab ? collab.id : null, refs: ref && ref.id ? [ref.id] : [], target, splits, status: "recording", ready: abs + b.weeks, releasedWk: null, promo: 0, streamsWk: 0, total: 0, listeners: 0, chartBest: null, history: [], earned: 0 };
    m.busy = { rid: id, until: abs + b.weeks };
    a.skill = Math.min(95, a.skill + 1.5);
    if (collab && collab.pid && st.people[collab.pid]) ctx.relate(st, collab.pid, 5, 3);
    return `I'm recording "${title}"${collab ? ` with ${collab.name}` : ""}. It'll be ready in about ${b.weeks} week${b.weeks > 1 ? "s" : ""}.`;
  }
  function release(st, ctx, rid, promo = 0) {
    const m = ensureMusic(st, ctx);
    const r = m.releases[rid];
    if (!r || r.artist !== "amir") throw ctx.err("invalid", "Unknown track.");
    if (r.status === "recording") throw ctx.err("not_allowed", "It isn't finished yet.");
    if (r.status !== "ready") throw ctx.err("not_allowed", "Already released.");
    if (promo > 0) {
      if (st.cash < promo) throw ctx.err("insufficient", `You have ${ctx.money(st.cash)}.`);
      ctx.payPlayer(st, -promo, `Promotion for "${r.title}"`);
    }
    doRelease(st, ctx, r, promo);
    return `"${r.title}" is out on SoundBlock${promo ? ` with ${ctx.money(promo)} of promotion` : ""}. No audio here, just the numbers and what people say.`;
  }
  function releaseAlbum(st, ctx, title) {
    const m = ensureMusic(st, ctx);
    const ready = Object.values(m.releases).filter((r) => r.artist === "amir" && r.status === "ready");
    if (ready.length < 4) throw ctx.err("not_allowed", "An album needs at least four finished, unreleased tracks.");
    const id = "rl" + ++m.seq;
    const q = Math.round(ready.reduce((s, r) => s + r.quality, 0) / ready.length + 4);
    const splits = {};
    for (const r of ready) for (const [k, v] of Object.entries(r.splits)) splits[k] = (splits[k] || 0) + v / ready.length;
    m.releases[id] = { id, artist: "amir", title: title || `${pick(st.w9.rng, "action", WORDS.a)} ${pick(st.w9.rng, "action", WORDS.b)}`, kind: "album", tracks: ready.map((r) => r.id), theme: ready[0].theme, quality: Math.min(100, q), budget: "album", collab: null, refs: ready.flatMap((r) => r.refs), target: null, splits: normSplits(splits), status: "ready", releasedWk: null, promo: 0, streamsWk: 0, total: 0, listeners: 0, chartBest: null, history: [], earned: 0 };
    for (const r of ready) r.status = "on album", r.album = id;
    doRelease(st, ctx, m.releases[id], 0);
    return `The album "${m.releases[id].title}" is out: ${ready.length} tracks.`;
  }
  function normSplits(s) {
    const t = Object.values(s).reduce((a, b) => a + b, 0);
    const o = {};
    for (const [k, v] of Object.entries(s)) o[k] = Math.round(v / t * 1e4) / 1e4;
    return o;
  }
  function doRelease(st, ctx, r, promo) {
    var _a, _b;
    const m = st.w9.music;
    const a = m.artists[r.artist];
    const abs = nowAbs(st, ctx);
    r.status = "released";
    r.releasedWk = abs;
    r.promo = promo;
    a.catalog.push(r.id);
    a.lastRelease = abs;
    a.hype = Math.min(100, a.hype + 8 + promo / 400);
    const p = a.pid !== "amir" && st.people[a.pid];
    const vis2 = a.id === "amir" ? "known" : p && p.known ? "known" : "public";
    r.ev = emit(st, ctx, { type: "music.release", actors: [a.pid], affected: r.target ? [m.artists[r.target] && m.artists[r.target].pid].filter(Boolean) : [], parents: r.refs, vis: vis2, sev: 1, text: `${a.name} released ${r.kind === "album" ? "the album" : ""} "${r.title}"${r.theme === "response" && r.target ? `, a response to ${m.artists[r.target].name}` : r.theme === "memorial" ? ", a tribute" : ""}.` });
    if (r.target && m.artists[r.target]) {
      const t = m.artists[r.target];
      ((_a = t.beef)[_b = a.id] || (_a[_b] = { active: true, wk: abs, ev: r.ev, answered: false })).wk = abs;
      t.beef[a.id].active = true;
      t.beef[a.id].ev = r.ev;
    }
  }
  function show(st, ctx) {
    const m = ensureMusic(st, ctx);
    const a = m.artists.amir;
    if (!a) throw ctx.err("not_allowed", "Make a SoundBlock profile first.");
    if (a.fans < 150) throw ctx.err("not_allowed", "Venues want at least 150 fans before booking you.");
    if (st.jail > 0) throw ctx.err("not_allowed", "Not possible while incarcerated");
    ctx.spendHours(st, 6, "A show");
    const rng = st.w9.rng;
    const crowd = Math.round(Math.min(2e3, a.fans * (0.04 + rand(rng, "action") * 0.06)) + 10);
    const gross = crowd * (a.fans > 5e3 ? 25 : a.fans > 1e3 ? 15 : 8);
    const venueCut = Math.round(gross * 0.4);
    const net = gross - venueCut;
    ctx.payPlayer(st, net, `Show: ${crowd} people`);
    a.fans += Math.round(crowd * 0.3);
    a.hype = Math.min(100, a.hype + 3);
    m.shows.unshift({ wk: nowAbs(st, ctx), crowd, gross, net });
    m.shows.length > 20 && (m.shows.length = 20);
    ctx.mood(st, { happy: 4 });
    emit(st, ctx, { type: "music.show", actors: ["amir"], vis: "known", sev: 1, text: `You played a show for ${crowd} people.` });
    return `I played for ${crowd} people. After the venue's cut I took home ${ctx.money(net)}.`;
  }
  function answerOffer(st, ctx, oid, accept) {
    const m = ensureMusic(st, ctx);
    const o = m.offers.find((x) => x.id === oid);
    if (!o || o.status !== "open") throw ctx.err("not_allowed", "That offer is no longer open.");
    if (!accept) {
      o.status = "declined";
      return `I turned down ${m.labels[o.label].name}. I'll stay independent for now.`;
    }
    const L = m.labels[o.label];
    const a = m.artists.amir;
    o.status = "accepted";
    a.label = { id: L.id, rate: L.rate, advance: o.advance, recouped: 0, since: nowAbs(st, ctx), until: nowAbs(st, ctx) + 104 };
    L.roster.push("amir");
    ctx.payPlayer(st, o.advance, `Advance from ${L.name}`);
    a.hype = Math.min(100, a.hype + 10);
    emit(st, ctx, { type: "music.signed", actors: ["amir"], vis: "public", sev: 2, parents: [o.ev], text: `You signed with ${L.name}.` });
    return `I signed with ${L.name}: ${ctx.money(o.advance)} up front. They keep ${Math.round((1 - L.rate) * 100)}% of my streaming money, and my share pays back the advance first.`;
  }
  function startLabel(st, ctx, name) {
    const m = ensureMusic(st, ctx);
    const a = m.artists.amir;
    if (Object.values(m.labels).some((l) => l.owner === "amir")) throw ctx.err("not_allowed", "You already run a label.");
    if (!a || a.fans < 5e3) throw ctx.err("not_allowed", "You need 5,000 fans before artists take your label seriously.");
    if (st.cash < 25e3) throw ctx.err("insufficient", "Starting a label takes $25,000.");
    ctx.payPlayer(st, -25e3, "Starting a record label");
    const id = "lb" + ++m.seq;
    m.labels[id] = { id, name: name || `${a.name} Records`, rate: 0.3, advance: 3e3, owner: "amir", roster: [], cut: 0.7 };
    emit(st, ctx, { type: "music.label", actors: ["amir"], vis: "public", sev: 2, text: `You started ${m.labels[id].name}.` });
    return `${m.labels[id].name} is open. Now I need artists who believe in it.`;
  }
  function signArtist(st, ctx, artistId) {
    const m = ensureMusic(st, ctx);
    const L = Object.values(m.labels).find((l) => l.owner === "amir");
    const t = m.artists[artistId];
    if (!L) throw ctx.err("not_allowed", "Start a label first.");
    if (!t || t.id === "amir" || t.label) throw ctx.err("not_allowed", "They aren't available.");
    if (st.cash < L.advance) throw ctx.err("insufficient", `The advance is ${ctx.money(L.advance)}.`);
    const p = st.people[t.pid];
    const yes = (p ? p.rel || 0 : 30) + m.artists.amir.fans / 400 + rand(st.w9.rng, "action") * 30 > 55;
    if (!yes) return `${t.name} passed. "I want to see what you do with your own music first."`;
    ctx.payPlayer(st, -L.advance, `Advance to ${t.name}`);
    t.label = { id: L.id, rate: L.rate, advance: L.advance, recouped: 0, since: nowAbs(st, ctx), until: nowAbs(st, ctx) + 104 };
    L.roster.push(t.id);
    emit(st, ctx, { type: "music.signed", actors: [t.pid, "amir"], vis: "public", sev: 1, text: `${t.name} signed to ${L.name}.` });
    return `${t.name} signed to ${L.name}.`;
  }
  var ageFactor = (wks, q) => Math.pow(0.5, wks / (4 + q / 12));
  function tickMusic(st, ctx, out) {
    var _a, _b;
    if (!st.w9.music) return;
    const m = st.w9.music;
    const rng = st.w9.rng;
    const abs = nowAbs(st, ctx);
    const losses = st.w9.events.filter((e) => abs - e.wk <= 8 && (e.type === "street.death" || e.type === "npc.died")).length;
    for (const r of Object.values(m.releases)) if (r.status === "recording" && abs >= r.ready) {
      r.status = "ready";
      if (r.artist === "amir") {
        const ev = emit(st, ctx, { type: "music.ready", actors: ["amir"], vis: "known", sev: 1, text: `"${r.title}" is finished and ready to release.` });
        out.push({ ev, pid: null, pri: 55, kind: "music" });
      }
    }
    for (const a of Object.values(m.artists)) {
      if (a.id === "amir") continue;
      const p = st.people[a.pid];
      if (!p || p.status !== "active") continue;
      const since = abs - (a.lastRelease || a.since - 20);
      if (since > 6 && chance(rng, S6, 0.05 + (p.traits.ambition || 50) / 2e3)) {
        const id = "rl" + ++m.seq;
        const beef = Object.entries(a.beef).find(([, b]) => b.active && !b.answered);
        let theme = pick(rng, S6, ["love", "struggle", "hustle", "block", "party"]), target = null, refs = [];
        if (beef) {
          beef[1].answered = true;
          const choice = weighted(rng, S6, [{ k: "respond", w: (p.traits.aggression || 50) / 25 }, { k: "ignore", w: 1.5 }, { k: "peace", w: (p.traits.warmth || 50) / 40 }]).k;
          if (choice === "respond") theme = "response", target = beef[0], refs = [beef[1].ev];
          else if (choice === "peace") {
            const ev = emit(st, ctx, { type: "music.peace", actors: [a.pid], parents: [beef[1].ev], vis: "public", sev: 1, text: `${a.name} said they won't answer ${m.artists[beef[0]].name}: "Nobody needs another funeral over a song."` });
            beef[1].active = false;
            out.push({ ev, pid: a.pid, pri: beef[0] === "amir" ? 70 : 20, kind: "music" });
          } else beef[1].active = false;
        }
        const lost = Object.entries(st.people).find(([, q]) => q.status === "dead" && (p.bonds[q.id] || 0) >= 40);
        if (!target && lost && chance(rng, S6, 0.3)) theme = "memorial";
        const memorialEv = theme === "memorial" ? (st.w9.events.slice().reverse().find((e) => (e.type === "street.death" || e.type === "npc.died") && lost && e.affected.includes(lost[0])) || {}).id : null;
        if (memorialEv) refs.push(memorialEv);
        const r = { id, artist: a.id, title: theme === "memorial" && lost ? `For ${lost[1].short || lost[1].name}` : `${pick(rng, S6, WORDS.a)} ${pick(rng, S6, WORDS.b)}`, kind: "single", theme, quality: Math.max(10, Math.min(95, Math.round(a.skill * 0.8 + rand(rng, S6) * 25))), budget: "npc", collab: null, refs, target, splits: { [a.id]: 1 }, status: "ready", releasedWk: null, promo: Math.round(a.fans / 20), streamsWk: 0, total: 0, listeners: 0, chartBest: null, history: [], earned: 0 };
        m.releases[id] = r;
        doRelease(st, ctx, r, r.promo);
        if (target === "amir") {
          const ev = r.ev;
          postMessage(st, ctx, { from: a.pid, title: `${a.name} on SoundBlock`, kind: "message", eventId: ev, text: `${a.name} put out "${r.title}", a response aimed at you. People are talking.` });
          out.push({ ev, pid: a.pid, pri: 80, kind: "music" });
          ((_a = m.artists.amir.beef)[_b = a.id] || (_a[_b] = { active: true, wk: abs, ev, answered: false })).active = true;
        } else if (p.known) out.push({ ev: r.ev, pid: a.pid, pri: 22, kind: "music" });
      }
      a.skill = Math.min(95, a.skill + 0.05);
    }
    const live = Object.values(m.releases).filter((r) => r.status === "released");
    for (const r of live) {
      const a = m.artists[r.artist];
      const wks = abs - r.releasedWk;
      const reach = 400 + a.fans * 1.6 + a.hype * 120 + (r.promo || 0) * (wks < 4 ? 6 : 0);
      const theme = THEMES[r.theme] || { fit: 1 };
      const context = (r.theme === "memorial" && losses ? 1.25 : 1) * (r.theme === "response" ? wks < 3 ? 1.3 : 0.85 : 1);
      let streams = reach * (0.3 + r.quality / 70) * theme.fit * context * ageFactor(wks, r.quality) * (0.8 + rand(rng, S6) * 0.4) * (r.kind === "album" ? (r.tracks.length || 4) * 0.7 : 1);
      if (wks > 20 && chance(rng, S6, 4e-3 + (r.refs.length ? 4e-3 : 0))) {
        r.resurfaced = (r.resurfaced || 0) + 1;
        streams *= 6;
        const ev = emit(st, ctx, { type: "music.resurfaced", actors: [a.pid], parents: [r.ev], vis: a.id === "amir" ? "known" : "public", sev: 1, text: `"${r.title}" by ${a.name} is getting played again, ${Math.round(wks / 4)} months after it came out.` });
        a.id === "amir" && out.push({ ev, pid: null, pri: 60, kind: "music" });
      }
      streams = Math.round(Math.min(streams, 3e6));
      r.streamsWk = streams;
      r.total += streams;
      r.listeners = Math.round(streams / (6 + rand(rng, S6) * 6));
      r.history.unshift(streams);
      r.history.length > 26 && (r.history.length = 26);
      a.fans = Math.max(0, Math.round(a.fans + streams / 160 * (r.quality / 60) - a.fans * 2e-3));
      accrue(m, r, streams, abs);
    }
    for (const a of Object.values(m.artists)) a.hype = Math.max(0, a.hype * 0.93);
    const top = live.map((r) => ({ rid: r.id, streams: r.streamsWk })).sort((x, y) => y.streams - x.streams).slice(0, 20);
    m.charts.unshift({ wk: abs, top });
    m.charts.length > 26 && (m.charts.length = 26);
    top.forEach((t, i) => {
      const r = m.releases[t.rid];
      const before = r.chartBest;
      r.chartBest = before == null ? i + 1 : Math.min(before, i + 1);
      if (r.artist === "amir" && i < 10 && (before == null || before > 10)) {
        const ev = emit(st, ctx, { type: "music.chart", actors: ["amir"], parents: [r.ev], vis: "public", sev: 2, text: `"${r.title}" entered the SoundBlock city top 10 at number ${i + 1}.` });
        out.push({ ev, pid: null, pri: 75, kind: "music" });
      }
    });
    const me = m.artists.amir;
    if (me && !me.label && me.fans >= 800 && !m.offers.some((o) => o.status === "open") && chance(rng, S6, Math.min(0.15, me.fans / 4e4 + me.hype / 800))) {
      const L = pick(rng, S6, Object.values(m.labels).filter((l) => !l.owner && me.fans >= l.advance / 10));
      if (L) {
        const id = "of" + ++m.seq;
        const advance = Math.round(Math.min(L.advance * 3, L.advance * (0.6 + me.fans / 8e3)) / 500) * 500;
        const ev = emit(st, ctx, { type: "music.offer", actors: ["amir"], vis: "known", sev: 2, text: `${L.name} offered you a record deal.` });
        m.offers.push({ id, label: L.id, advance, rate: L.rate, wk: abs, status: "open", ev, expires: abs + 8 });
        postMessage(st, ctx, { from: null, title: L.name, kind: "message", eventId: ev, text: `${L.name} wants to sign you: ${ctx.money(advance)} advance, ${Math.round(L.rate * 100)}% royalty on streams. Details on your SoundBlock page.` });
        out.push({ ev, pid: null, pri: 82, kind: "music" });
      }
    }
    for (const o of m.offers) if (o.status === "open" && abs > o.expires) o.status = "expired";
    if (abs % PAY_EVERY === 0 && m.lastPay !== abs) payRoyalties(st, ctx, m, abs);
  }
  function accrue(m, r, streams, abs) {
    const cents = Math.floor(streams * RATE_CENTS_PER_1000 / 1e3);
    if (cents <= 0) return;
    r.earned += cents;
    const parts = Object.entries(r.splits);
    let given = 0;
    parts.forEach(([holder, share], i) => {
      const c = i === parts.length - 1 ? cents - given : Math.floor(cents * share);
      given += c;
      const a = m.artists[holder];
      if (a && a.label) {
        const L = m.labels[a.label.id];
        const artistCut = Math.floor(c * a.label.rate);
        const labelCut = c - artistCut;
        owe(m, "label:" + L.id, labelCut, r.id, abs);
        let toArtist = artistCut;
        const left = a.label.advance - a.label.recouped * 1;
        if (left > 0) {
          const rec = Math.min(left * 100, toArtist);
          a.label.recouped += rec / 100;
          toArtist -= rec;
          owe(m, "label:" + L.id, rec, r.id, abs, "recoup");
        }
        owe(m, holder, toArtist, r.id, abs);
      } else owe(m, holder, c, r.id, abs);
    });
  }
  function owe(m, holder, cents, rid, abs, kind = "royalty") {
    if (cents <= 0) return;
    m.owed[holder] = (m.owed[holder] || 0) + cents;
    m.ledger.unshift({ id: "ml" + ++m.seq, wk: abs, holder, cents, rid, kind, status: "owed" });
    if (m.ledger.length > 600) m.ledger.length = 600;
  }
  function payRoyalties(st, ctx, m, abs) {
    m.lastPay = abs;
    for (const [holder, cents] of Object.entries(m.owed)) {
      const dollars2 = Math.floor(cents / 100);
      if (dollars2 <= 0) continue;
      m.owed[holder] = cents - dollars2 * 100;
      m.paid[holder] = (m.paid[holder] || 0) + dollars2 * 100;
      if (holder === "amir") ctx.payPlayer(st, dollars2, "SoundBlock royalties");
      else if (holder.startsWith("label:")) {
        const L = m.labels[holder.slice(6)];
        if (L && L.owner === "amir") ctx.payPlayer(st, dollars2, `${L.name}: label share`);
      } else {
        const a = m.artists[holder];
        const p = a && st.people[a.pid];
        p && (p.cash = (p.cash || 0) + dollars2);
      }
    }
    for (const l of m.ledger) if (l.status === "owed" && l.wk <= abs) l.status = "paid";
  }

  // src/v09/assets.js
  var assets_exports = {};
  __export(assets_exports, {
    FINANCE: () => FINANCE,
    INSURANCE_RATE: () => INSURANCE_RATE,
    JEWELRY: () => JEWELRY,
    buyJewelry: () => buyJewelry,
    ensureAssets: () => ensureAssets,
    jewelryValue: () => jewelryValue,
    sellJewelry: () => sellJewelry,
    setInsured: () => setInsured,
    tickAssets: () => tickAssets,
    travel: () => travel
  });
  var JEWELRY = [
    { id: "chain_s", name: "Gold rope chain", kind: "chain", price: 2400, trend: 0.03 },
    { id: "studs", name: "Diamond stud earrings", kind: "earrings", price: 5200, trend: 0 },
    { id: "bracelet", name: "Tennis bracelet", kind: "bracelet", price: 9800, trend: -0.02 },
    { id: "watch_m", name: "Steel dive watch", kind: "watch", price: 14500, trend: 0.01 },
    { id: "ring", name: "Platinum signet ring", kind: "ring", price: 22e3, trend: 0.02 },
    { id: "chain_l", name: "Iced-out pendant chain", kind: "chain", price: 48e3, trend: -0.06 },
    { id: "watch_l", name: "Gold perpetual-calendar watch", kind: "watch", price: 12e4, trend: 0.04 },
    { id: "set", name: "Custom diamond set", kind: "set", price: 26e4, trend: -0.03 }
  ];
  var INSURANCE_RATE = 0.015;
  var FINANCE = { rate: 0.19, years: 2, down: 0.2 };
  function ensureAssets(st) {
    const w = st.w9;
    w.assets || (w.assets = { seq: 0, jewelry: [], insured: true, trips: [] });
    return w.assets;
  }
  var jewelryValue = (st) => st.w9 && st.w9.assets ? st.w9.assets.jewelry.reduce((a, j) => a + j.value, 0) : 0;
  function buyJewelry(st, ctx, itemId, finance) {
    const A = ensureAssets(st);
    const it = JEWELRY.find((x) => x.id === itemId);
    if (!it) throw ctx.err("invalid", "Unknown piece.");
    if (st.age < 18) throw ctx.err("not_allowed", "You must be 18");
    if (st.jail > 0) throw ctx.err("not_allowed", "Not possible while incarcerated");
    const up = finance ? Math.round(it.price * FINANCE.down) : it.price;
    if (st.cash < up) throw ctx.err("insufficient", `You need ${ctx.money(up)} in clean cash; you have ${ctx.money(st.cash)}.`);
    if (finance && ctx.credit(st) < 580) throw ctx.err("not_allowed", "Your credit score is too low for store financing.");
    ctx.payPlayer(st, -up, `${it.name}${finance ? " (down payment)" : ""}`);
    const id = "jw" + ++A.seq;
    const loan = finance ? ctx.loan(st, { kind: "jewelry", label: `Store financing: ${it.name}`, principal: it.price - up, rate: FINANCE.rate, years: FINANCE.years, ref: id }) : null;
    A.jewelry.push({ id, item: it.id, name: it.name, kind: it.kind, cost: it.price, value: Math.round(it.price * 0.92), loan: loan ? loan.id : null, bought: nowAbs(st, ctx) });
    ctx.envy(st, it.price);
    emit(st, ctx, { type: "asset.bought", actors: ["amir"], vis: it.price >= 4e4 ? "public" : "known", sev: 1, text: `You bought ${/^[aeiou]/i.test(it.name) ? "an" : "a"} ${it.name.toLowerCase()}${finance ? " on store financing" : ""}.` });
    return `I bought ${/^[aeiou]/i.test(it.name) ? "an" : "a"} ${it.name.toLowerCase()}${finance ? ` with ${ctx.money(up)} down; the rest is financed at ${Math.round(FINANCE.rate * 100)}%` : ""}.`;
  }
  function sellJewelry(st, ctx, id) {
    const A = ensureAssets(st);
    const j = A.jewelry.find((x) => x.id === id);
    if (!j) throw ctx.err("invalid", "You don't own that.");
    const offer = Math.round(j.value * 0.75);
    const owed = j.loan ? ctx.debtBalance(st, j.loan) : 0;
    if (j.loan) ctx.payDebt(st, j.loan, Math.min(owed, offer));
    const net = offer - Math.min(owed, offer);
    if (net > 0) ctx.payPlayer(st, net, `Sold ${j.name}`);
    if (owed > offer) ctx.bill(st, `${j.name}: balance left after sale`, owed - offer);
    A.jewelry = A.jewelry.filter((x) => x !== j);
    return `A dealer paid ${ctx.money(offer)} for the ${j.name.toLowerCase()}.${owed ? ` ${ctx.money(Math.min(owed, offer))} went to the store loan.` : ""}${owed > offer ? ` ${ctx.money(owed - offer)} is still owed.` : net ? ` I kept ${ctx.money(net)}.` : ""}`;
  }
  function setInsured(st, ctx, on) {
    ensureAssets(st).insured = !!on;
    return on ? "My jewelry is insured again." : "I stopped insuring my jewelry. If something happens to it, it's gone.";
  }
  function tickAssets(st, ctx, out) {
    const A = ensureAssets(st);
    const rng = st.w9.rng;
    const abs = nowAbs(st, ctx);
    for (const j of A.jewelry) {
      const it = JEWELRY.find((x) => x.id === j.item) || { trend: 0 };
      j.value = Math.max(50, Math.round(j.value * (1 + it.trend / 52 + (rand(rng, "assets") - 0.5) * 4e-3)));
    }
    if (A.jewelry.length && abs % 4 === 0 && A.lastInsured !== abs && A.insured) {
      A.lastInsured = abs;
      const prem = Math.max(1, Math.round(jewelryValue(st) * INSURANCE_RATE / 13));
      ctx.charge(st, prem, "Jewelry insurance");
      A.premiums = (A.premiums || 0) + prem;
    }
    if (A.jewelry.length && chance(rng, "assets", 15e-4 + ctx.envyLevel(st) / 4e4)) {
      const j = A.jewelry[int(rng, "assets", 0, A.jewelry.length - 1)];
      A.jewelry = A.jewelry.filter((x) => x !== j);
      const ev = emit(st, ctx, { type: "asset.stolen", actors: ["amir"], vis: "known", sev: 2, text: `Your ${j.name.toLowerCase()} was stolen.` });
      if (A.insured) ctx.payPlayer(st, Math.round(j.value * 0.9), `Insurance payout: ${j.name}`);
      if (j.loan) ctx.debtNote(st, j.loan);
      out.push({ ev, pid: null, pri: 70, kind: "money" });
    }
  }
  function travel(st, ctx, cityId) {
    const c = ctx.city(cityId);
    if (!c) throw ctx.err("invalid", "Unknown city.");
    if (cityId === ctx.currentCity(st)) throw ctx.err("not_allowed", "You already live here.");
    if (st.jail > 0) throw ctx.err("not_allowed", "Not possible while incarcerated");
    if (st.age < 16) throw ctx.err("not_allowed", "Too young to travel alone");
    const cost = 350;
    if (st.cash < cost) throw ctx.err("insufficient", `A weekend trip costs about ${ctx.money(cost)}.`);
    ctx.spendHours(st, 16, "A weekend trip");
    ctx.payPlayer(st, -cost, `Weekend trip to ${c.name}`);
    const A = ensureAssets(st);
    A.trips.unshift({ wk: nowAbs(st, ctx), city: cityId });
    A.trips.length > 20 && (A.trips.length = 20);
    let saw = 0;
    for (const [id, p] of Object.entries(st.people)) {
      if (p.known && p.status === "active" && ctx.cityOfPerson(st, p) === cityId) ctx.relate(st, id, 4, 1), saw++;
    }
    ctx.mood(st, { happy: 5 });
    ctx.visitCity(st, cityId);
    emit(st, ctx, { type: "player.trip", actors: ["amir"], vis: "known", sev: 1, text: `You spent a weekend in ${c.name}.` });
    return `I spent a weekend in ${c.name}${saw ? ` and caught up with ${saw} ${saw === 1 ? "person" : "people"} I know there` : ""}. Then back home.`;
  }

  // src/v09/tick.js
  var perf = { last: 0 };
  function advanceWeek(st, ctx, token, opt = {}) {
    const w = ensureWorld(st, ctx);
    const abs0 = nowAbs(st, ctx);
    if (token != null && token !== abs0) throw ctx.err("stale", "That week has already been processed.");
    const block = ctx.blocker(st);
    if (block) throw ctx.err("not_allowed", block);
    const rng = w.rng;
    const before = ctx.snapshot(st);
    const cal = ctx.cal(st);
    const lastWeek = cal.week >= 52;
    const npcOut = [];
    const t0 = typeof performance !== "undefined" ? performance.now() : Date.now();
    try {
      withStream(rng, "income", () => ctx.accrue(st));
      ctx.legacyWeekly(st, (name, fn) => withStream(rng, name, fn));
      withStream(rng, "npc", () => tickNpcs(st, ctx, npcOut));
      withStream(rng, "romance", () => tickRomance(st, ctx, npcOut));
      withStream(rng, "streets", () => (tickOrgs(st, ctx, npcOut), tickStreets(st, ctx, npcOut)));
      withStream(rng, "justice", () => tickCases(st, ctx, npcOut));
      withStream(rng, "music", () => (ensureMusic(st, ctx), tickMusic(st, ctx, npcOut)));
      withStream(rng, "assets", () => tickAssets(st, ctx, npcOut));
      const expired = expireMessages(st, ctx);
      for (const m of expired) ctx.onExpired(st, m);
      withStream(rng, "live", () => ctx.scheduleLive(st));
      if (lastWeek) {
        withStream(rng, "annual", () => ctx.yearClose(st));
        emit(st, ctx, { type: "calendar.new_year", actors: ["amir"], vis: "known", sev: 1, text: `A new year began. You turned ${st.age}.` });
      } else ctx.nextWeek(st);
    } catch (e) {
      if (e && e.code) throw e;
      perf.lastError = e && e.stack ? String(e.stack).slice(0, 2e3) : String(e);
      throw ctx.err("tick_failed", `The week could not be processed, so nothing changed. (${e && e.message || e})`);
    }
    const problems = ctx.validate(st);
    if (problems.length) throw ctx.err("tick_failed", `The week was rolled back because the result failed a safety check: ${problems.slice(0, 3).join("; ")}.`);
    const abs1 = nowAbs(st, ctx);
    if (abs1 !== abs0 + 1) throw ctx.err("tick_failed", `The calendar moved ${abs1 - abs0} weeks instead of one, so the week was rolled back.`);
    const cands = ctx.collect(st, before, npcOut);
    if (opt.collect) {
      w.ticks++;
      w.lastTick = { from: abs0, to: abs1 };
      return cands;
    }
    buildBriefing(st, ctx, cands, abs1);
    w.ticks++;
    w.lastTick = { from: abs0, to: abs1 };
    perf.last = Math.round((typeof performance !== "undefined" ? performance.now() : Date.now()) - t0);
    return null;
  }
  function advanceMonth(st, ctx, token) {
    ensureWorld(st, ctx);
    const abs0 = nowAbs(st, ctx);
    if (token != null && token !== abs0) throw ctx.err("stale", "That month has already been processed.");
    const block = ctx.blocker(st);
    if (block) throw ctx.err("not_allowed", block);
    const c = ctx.cal(st);
    const mo = monthOfWeek(c.week);
    const weeks = mo.end - c.week + 1;
    const all = [];
    let done = 0, stopped = null;
    for (let i = 0; i < weeks; i++) {
      all.push(...advanceWeek(st, ctx, null, { collect: true }));
      done++;
      if (i < weeks - 1) {
        const b = ctx.blocker(st);
        if (b) {
          stopped = b;
          break;
        }
      }
    }
    buildBriefing(st, ctx, all, nowAbs(st, ctx), { max: 5, weeks: done, stopped });
    return null;
  }
  function blockerText(st, ctx) {
    const abs = nowAbs(st, ctx);
    const n = pendingReplies(st, abs).filter((m) => m.kind === "decision" && m.mandatory).length;
    return n ? "Answer the decision waiting in your messages first" : null;
  }

  // src/v09/commerce.js
  var commerce_exports = {};
  __export(commerce_exports, {
    FEES: () => FEES,
    LIMITS: () => LIMITS,
    acceptDispute: () => acceptDispute,
    capture: () => capture,
    contestDispute: () => contestDispute,
    demandMult: () => demandMult,
    ensureCm: () => ensureCm,
    evidenceFor: () => evidenceFor,
    fatigue: () => fatigue,
    openDispute: () => openDispute,
    refundUnits: () => refundUnits,
    season: () => season,
    week: () => week
  });
  var S7 = "commerce";
  var FEES = { pct: 0.029, fixedCents: 30, disputeCents: 1500 };
  var LIMITS = { reserveAt: 0.012, holdAt: 0.025, suspendAt: 0.045, reservePct: 0.1, reserveWeeks: 8, window: 8 };
  var REASONS = { lost: "Never arrived", defect: "Defective or not as described", billing: "Charged incorrectly", fraud: "Card holder says they didn't authorize it", refund_denied: "Refund was refused" };
  function ensureCm(t) {
    var _a;
    const c = (_a = t.cb).w9 || (_a.w9 = {});
    c.v || (c.v = 1);
    c.seq || (c.seq = 0);
    c.proc || (c.proc = { pending: 0, available: 0, reserve: 0 });
    c.reserves || (c.reserves = []);
    c.batches || (c.batches = []);
    c.disputes || (c.disputes = []);
    c.journal || (c.journal = []);
    c.keys || (c.keys = {});
    c.carry || (c.carry = {});
    c.recv || (c.recv = 0);
    c.weeks || (c.weeks = []);
    c.status || (c.status = "active");
    c.policy || (c.policy = { refunds: "auto" });
    c.reviews || (c.reviews = { score: 4.4, count: 0 });
    c.totals || (c.totals = { gross: 0, refunds: 0, chargebacks: 0, won: 0, fees: 0, disputeFees: 0, payouts: 0, debits: 0, orders: 0, declined: 0 });
    c.competitors || (c.competitors = null);
    return c;
  }
  function post(c, wk, type, cents, ref, note2) {
    const key = type + ":" + ref;
    if (c.keys[key]) return false;
    c.keys[key] = wk;
    c.journal.unshift({ id: "j" + ++c.seq, wk, type, cents, ref, note: note2 || "" });
    if (c.journal.length > 500) c.journal.length = 500;
    return true;
  }
  function dollars(c, field, cents) {
    const acc = (c.carry[field] || 0) + cents;
    const d = Math.trunc(acc / 100);
    c.carry[field] = acc - d * 100;
    return d;
  }
  function syncRecv(c, t, L, deltaDollars) {
    c.recv += deltaDollars;
    L.receivable(t, deltaDollars);
  }
  function capture(e, t, L, lines, wk) {
    const c = ensureCm(t);
    let gross = 0, cogs = 0, units = 0;
    const declineRate = c.status === "suspended" ? 1 : 0.018 + (c.status === "hold" ? 0.01 : 0);
    for (const ln of lines) {
      if (!ln.units) continue;
      let orders = Math.max(1, ln.orders || ln.units);
      const per = ln.units / orders;
      const declinedOrders = Math.min(orders, Math.round(orders * declineRate + (rand(e.w9.rng, S7) < orders * declineRate % 1 ? 1 : 0)));
      const declinedUnits = Math.min(ln.units, Math.round(declinedOrders * per));
      if (declinedUnits) L.restock(t, ln.pid, declinedUnits, ln.price, ln.cost, false);
      c.totals.declined += declinedOrders;
      orders -= declinedOrders;
      const u = ln.units - declinedUnits;
      if (u <= 0 || orders <= 0) continue;
      const id = "ob" + ++c.seq;
      const g = u * ln.price * 100;
      const fee = Math.round(g * FEES.pct) + FEES.fixedCents * orders;
      const lead = int(e.w9.rng, S7, 1, 2) + (L.ops(t) < 0.2 && chance(e.w9.rng, S7, 0.25) ? 1 : 0);
      const b = { id, wk, pid: ln.pid, name: ln.name, units: u, orders, price: ln.price * 100, cost: Math.round(ln.cost * 100), gross: g, fee, status: "shipped", deliveryWk: wk + lead, lost: 0, refundedUnits: 0, refunded: 0, disputed: 0, denied: 0, orderRecs: [] };
      c.batches.unshift(b);
      post(c, wk, "capture", g, id, `${u} \xD7 ${ln.name}`);
      post(c, wk, "fee", -fee, id);
      c.proc.pending += g - fee;
      c.totals.gross += g;
      c.totals.fees += fee;
      c.totals.orders += orders;
      const feeD = dollars(c, "fee", fee);
      L.expense(t, "processing", feeD);
      syncRecv(c, t, L, u * ln.price - feeD);
      gross += u * ln.price;
      cogs += Math.round(u * ln.cost);
      units += u;
    }
    compactBatches(c, wk);
    return { gross, cogs, units };
  }
  function week(e, t, L, wk) {
    const c = ensureCm(t);
    const rng = e.w9.rng;
    const quality = L.avgQuality(t);
    const ops = L.ops(t);
    const support = L.support(t);
    const wkStats = { wk, gross: 0, refunds: 0, chargebacks: 0, disputes: 0, orders: 0, lost: 0, late: 0, payout: 0 };
    for (const b of c.batches) {
      if (b.status !== "shipped" || b.deliveryWk > wk) continue;
      const lostRate = 4e-3 + (ops < 0.15 ? 0.012 : 0) + (quality < 40 ? 4e-3 : 0);
      b.lost = Math.min(b.units, Math.round(b.units * lostRate + (rand(rng, S7) < b.units * lostRate % 1 ? 1 : 0)));
      b.status = "delivered";
      b.deliveredWk = wk;
      if (b.deliveryWk - b.wk > 2) wkStats.late += b.orders;
      wkStats.lost += b.lost;
    }
    for (const b of c.batches) {
      if (b.status !== "delivered" || wk - b.deliveredWk > 4 || b.refundedUnits + b.disputedUnits >= b.units) continue;
      const rate2 = 45e-4 + Math.max(0, 60 - quality) / 6e3;
      const exp = (b.units - b.refundedUnits) * rate2 + (wk === b.deliveredWk ? b.lost * 0.6 : 0);
      let n = Math.floor(exp) + (rand(rng, S7) < exp % 1 ? 1 : 0);
      n = Math.min(n, b.units - b.refundedUnits - (b.disputedUnits || 0));
      if (n <= 0) continue;
      if (c.policy.refunds === "review") {
        const approve = Math.round(n * 0.55);
        b.denied += n - approve;
        n = approve;
      }
      if (n > 0) {
        const saleable = Math.round(n * (quality >= 50 ? 0.7 : 0.4));
        const r = refundUnits(e, t, L, b, n, saleable, wk, "Customer refund");
        wkStats.refunds += r;
      }
    }
    for (const b of c.batches) {
      if (b.status !== "delivered") continue;
      const age = wk - b.deliveredWk;
      if (age < 2 || age > 12) continue;
      const open = b.units - b.refundedUnits - (b.disputedUnits || 0);
      if (open <= 0) continue;
      const perWeek = (9e-4 + b.lost / Math.max(1, b.units) * 0.06 + b.denied / Math.max(1, b.units) * 0.05 + Math.max(0, 55 - quality) / 4e4) * (support > 0 ? 0.75 : 1);
      const exp = b.orders * perWeek;
      const n = Math.floor(exp) + (rand(rng, S7) < exp % 1 ? 1 : 0);
      for (let i = 0; i < n; i++) {
        const reason = b.lost && chance(rng, S7, 0.5) ? "lost" : b.denied && chance(rng, S7, 0.5) ? "refund_denied" : quality < 45 && chance(rng, S7, 0.5) ? "defect" : chance(rng, S7, 0.2) ? "billing" : "fraud";
        const d = openDispute(e, t, L, b, reason, wk);
        if (d) wkStats.disputes++, wkStats.chargebacks += d.principal;
      }
    }
    for (const d of c.disputes) {
      if (d.status === "needs_response" && wk > d.due) acceptDispute(e, t, L, d.id, wk, true);
      else if (d.status === "contested" && wk >= d.resolveWk) resolveDispute(e, t, L, d, wk);
    }
    const recent = c.weeks.slice(0, LIMITS.window - 1);
    const orders8 = recent.reduce((a, w) => a + w.orders, 0) + c.batches.filter((b) => b.wk === wk - 1).reduce((a, b) => a + b.orders, 0);
    const disputes8 = recent.reduce((a, w) => a + w.disputes, 0) + wkStats.disputes;
    const rate = orders8 >= 40 ? disputes8 / orders8 : 0;
    const before = c.status;
    c.status = rate >= LIMITS.suspendAt ? "suspended" : rate >= LIMITS.holdAt ? "hold" : rate >= LIMITS.reserveAt ? "reserve" : before === "suspended" && rate > LIMITS.holdAt * 0.6 ? "suspended" : "active";
    c.disputeRate = rate;
    if (c.status !== before) L.note(e, t, statusText(c.status, rate), "w9pay");
    if (c.proc.pending) {
      let move = c.proc.pending;
      if (c.status !== "active") {
        const hold = Math.round(move * LIMITS.reservePct);
        c.reserves.push({ cents: hold, release: wk + LIMITS.reserveWeeks });
        c.proc.reserve += hold;
        move -= hold;
      }
      c.proc.available += move;
      c.proc.pending = 0;
    }
    for (const r of c.reserves) if (!r.done && r.release <= wk && c.status !== "suspended") {
      r.done = true;
      c.proc.reserve -= r.cents;
      c.proc.available += r.cents;
    }
    c.reserves = c.reserves.filter((r) => !r.done);
    if (c.proc.available >= 100 && (c.status === "active" || c.status === "reserve")) {
      const d = Math.floor(c.proc.available / 100);
      c.proc.available -= d * 100;
      post(c, wk, "payout", -d * 100, "po" + wk);
      c.totals.payouts += d * 100;
      L.cashIn(e, t, d, `Payout from payment processor`);
      syncRecv(c, t, L, -d);
      wkStats.payout = d;
    } else if (c.proc.available < 0) {
      const owe2 = Math.ceil(-c.proc.available / 100);
      const paid = L.cashOut(e, t, owe2, "Payment processor debit (negative balance)");
      if (paid > 0) {
        c.proc.available += paid * 100;
        post(c, wk, "debit", paid * 100, "db" + wk);
        c.totals.debits += paid * 100;
        syncRecv(c, t, L, paid);
      }
    }
    const delivered = c.batches.filter((b) => b.deliveredWk === wk);
    if (delivered.length) {
      const u = delivered.reduce((a, b) => a + b.units, 0);
      const bad = delivered.reduce((a, b) => a + b.lost + (b.deliveryWk - b.wk > 2 ? b.orders * 0.5 : 0), 0);
      const exp = 2.6 + quality / 40 - bad / Math.max(1, u) * 8 - (c.policy.refunds === "review" ? 0.15 : 0);
      c.reviews.score = Math.max(1, Math.min(5, c.reviews.score * 0.85 + Math.max(1, Math.min(5, exp)) * 0.15));
      c.reviews.count += Math.round(u * 0.08);
    }
    stepCompetitors(e, t, L, wk);
    wkStats.gross = c.batches.filter((b) => b.wk === wk - 1).reduce((a, b) => a + b.gross, 0);
    wkStats.orders = c.batches.filter((b) => b.wk === wk - 1).reduce((a, b) => a + b.orders, 0);
    c.weeks.unshift(wkStats);
    if (c.weeks.length > 52) c.weeks.length = 52;
    return wkStats;
  }
  function statusText(s, rate) {
    const pct = (rate * 100).toFixed(1);
    return s === "suspended" ? `The payment processor suspended card payments: ${pct}% of recent orders became disputes. Cut disputes to restore the account.` : s === "hold" ? `The payment processor is holding payouts: disputes are at ${pct}% of recent orders.` : s === "reserve" ? `The payment processor now keeps a 10% rolling reserve for 8 weeks: disputes are at ${pct}%.` : `The payment processor restored normal payouts.`;
  }
  function materialize(c, b, units, wk, kind) {
    const per = b.units / b.orders;
    const u = Math.max(1, Math.min(units, Math.round(per)));
    const o = { id: `${b.id}-${b.orderRecs.length + 1}`, units: u, amount: u * b.price, refunded: 0, dispute: null, status: "delivered", created: b.wk, kind };
    b.orderRecs.push(o);
    return o;
  }
  function refundUnits(e, t, L, b, units, saleable, wk, label, orderRec) {
    const c = ensureCm(t);
    const remainingUnits = b.units - b.refundedUnits - (b.disputedUnits || 0);
    const n = Math.min(units, remainingUnits);
    if (n <= 0) return 0;
    const cents = n * b.price;
    const ref = orderRec ? orderRec.id : `${b.id}:r${b.refundedUnits}+${n}`;
    if (!post(c, wk, "refund", -cents, ref, label)) return 0;
    b.refundedUnits += n;
    b.refunded += cents;
    if (orderRec) orderRec.refunded += cents;
    c.proc.available -= cents;
    c.totals.refunds += cents;
    L.revenue(t, -n * (b.price / 100), "refunds");
    syncRecv(c, t, L, -n * (b.price / 100));
    if (saleable > 0) L.restock(t, b.pid, Math.min(saleable, n), b.price / 100, b.cost / 100, true);
    return cents;
  }
  function openDispute(e, t, L, b, reason, wk) {
    const c = ensureCm(t);
    const o = materialize(c, b, 1, wk, "dispute");
    const principal = Math.min(o.amount, (b.units - b.refundedUnits - (b.disputedUnits || 0)) * b.price, o.amount - o.refunded);
    if (principal <= 0) return null;
    const id = "dp" + ++c.seq;
    if (!post(c, wk, "chargeback", -principal, id)) return null;
    post(c, wk, "dispute_fee", -FEES.disputeCents, id);
    b.disputedUnits = (b.disputedUnits || 0) + o.units;
    b.disputed += principal;
    o.dispute = id;
    const d = { id, batch: b.id, order: o.id, product: b.name, principal, reason, why: REASONS[reason], opened: wk, due: wk + 2, status: "needs_response", evidence: null, resolveWk: null, outcome: null, tracked: b.status === "delivered" && b.lost === 0 };
    c.disputes.unshift(d);
    c.proc.available -= principal + FEES.disputeCents;
    c.totals.chargebacks += principal;
    c.totals.disputeFees += FEES.disputeCents;
    L.revenue(t, -principal / 100, "chargebacks");
    const dfee = dollars(c, "dfee", FEES.disputeCents);
    L.expense(t, "dispute_fees", dfee);
    syncRecv(c, t, L, -principal / 100 - dfee);
    L.disputeOpened(e, t, d);
    if (c.disputes.length > 200) c.disputes = c.disputes.filter((x, i) => i < 150 || x.status === "needs_response" || x.status === "contested");
    return d;
  }
  function evidenceFor(t, L, d) {
    let q = 0.25 + (d.tracked ? 0.3 : 0) + L.avgQuality(t) / 400 + (L.support(t) > 0 ? 0.12 : 0);
    if (d.reason === "fraud") q -= 0.1;
    if (d.reason === "lost" && !d.tracked) q -= 0.2;
    if (d.reason === "refund_denied") q -= 0.08;
    return Math.max(0.05, Math.min(0.85, q));
  }
  function contestDispute(e, t, L, id, wk) {
    const c = ensureCm(t);
    const d = c.disputes.find((x) => x.id === id);
    if (!d || d.status !== "needs_response") throw L.err("not_allowed", "That dispute is no longer waiting for a response.");
    d.status = "contested";
    d.evidence = evidenceFor(t, L, d);
    d.resolveWk = wk + int(e.w9.rng, "action", 3, 6);
    return `You sent the processor your evidence for the ${d.product} order. A decision usually takes three to six weeks.`;
  }
  function acceptDispute(e, t, L, id, wk, auto) {
    const c = ensureCm(t);
    const d = c.disputes.find((x) => x.id === id);
    if (!d || d.status !== "needs_response") throw L.err("not_allowed", "That dispute is no longer waiting for a response.");
    d.status = "lost";
    d.outcome = auto ? "No response in time" : "Accepted";
    d.closed = wk;
    return `You accepted the dispute on the ${d.product} order. The ${L.money(d.principal / 100)} stays with the customer.`;
  }
  function resolveDispute(e, t, L, d, wk) {
    const c = ensureCm(t);
    const won = chance(e.w9.rng, S7, d.evidence * 0.85);
    d.closed = wk;
    if (won) {
      if (!post(c, wk, "dispute_won", d.principal, d.id)) return;
      d.status = "won";
      d.outcome = "Decided in your favor";
      c.proc.available += d.principal;
      c.totals.won += d.principal;
      L.revenue(t, d.principal / 100, "chargebacks_won");
      syncRecv(c, t, L, d.principal / 100);
    } else {
      d.status = "lost";
      d.outcome = "Decided for the customer";
    }
    L.note(e, t, `Dispute on the ${d.product} order: ${d.outcome.toLowerCase()}.`, "w9pay");
  }
  function compactBatches(c, wk) {
    if (c.batches.length <= 120) return;
    const keep = c.batches.filter((b) => wk - b.wk < 20 || b.orderRecs.some((o) => o.dispute));
    c.archived = (c.archived || 0) + (c.batches.length - keep.length);
    c.batches = keep.slice(0, 160);
    for (const k of Object.keys(c.keys)) if (c.keys[k] < wk - 30 && !/^(payout|debit):/.test(k)) delete c.keys[k];
  }
  var RIVALS = ["Northside Thread", "Harlow Heat Apparel", "Calder Grey", "Pier 9 Supply", "Rook & Rose", "Common Ground Clothing"];
  function stepCompetitors(e, t, L, wk) {
    const c = ensureCm(t);
    const rng = e.w9.rng;
    if (!c.competitors) {
      c.competitors = RIVALS.slice(0, 4).map((name) => ({ name, appeal: 30 + Math.round(rand(rng, S7) * 40), price: 35 + Math.round(rand(rng, S7) * 50), trend: 0, since: wk }));
    }
    for (const r of c.competitors) {
      r.trend = r.trend * 0.8 + (rand(rng, S7) - 0.5) * 3;
      r.appeal = Math.max(5, Math.min(100, r.appeal + r.trend));
      if (chance(rng, S7, 0.01)) {
        r.price = Math.max(20, Math.round(r.price * (0.85 + rand(rng, S7) * 0.1)));
        r.news = { wk, text: `${r.name} cut prices to ${L.money(r.price)}.` };
        L.note(e, t, r.news.text, null);
      }
      if (r.appeal < 8 && chance(rng, S7, 0.05)) r.closed = wk;
    }
    c.competitors = c.competitors.filter((r) => !r.closed);
    if (c.competitors.length < 3 && chance(rng, S7, 0.03)) {
      const name = pick(rng, S7, RIVALS.filter((n) => !c.competitors.some((r) => r.name === n)));
      name && (c.competitors.push({ name, appeal: 25, price: 40, trend: 2, since: wk }), L.note(e, t, `A new brand, ${name}, launched in your market.`, null));
    }
  }
  function season(weekOfYear) {
    const w = weekOfYear;
    return w >= 46 && w <= 51 ? 1.45 : w >= 32 && w <= 36 ? 1.15 : w >= 5 && w <= 10 ? 0.8 : 1;
  }
  function demandMult(e, t, L, product, price, weekOfYear) {
    const c = ensureCm(t);
    const comp = (c.competitors || []).reduce((a, r) => a + r.appeal * (product.price > r.price ? 1.15 : 0.85), 0);
    const ours = 40 + (t.cb.brandScore || 0) * 0.5 + (product.quality || 50) * 0.3;
    const share = Math.max(0.55, Math.min(1.3, ours * 3 / (ours * 3 + comp * 0.35) / 0.72));
    const rev = 1 + (c.reviews.score - 4) * 0.2;
    const status = c.status === "suspended" ? 0.08 : c.status === "hold" ? 0.92 : 1;
    return season(weekOfYear) * share * rev * status;
  }
  var fatigue = (weeksRunning) => 1 / (1 + Math.max(0, weeksRunning - 2) / 10);

  // src/v09/storage.js
  var import_lz_string = __toESM(require_lz_string());
  var pack = (text) => "LZ1:" + import_lz_string.default.compressToUTF16(text);
  var unpack = (text) => typeof text === "string" && text.startsWith("LZ1:") ? import_lz_string.default.decompressFromUTF16(text.slice(4)) : text;
  function storeBackup(ls, key, rawText) {
    if (!ls || !rawText) return { ok: false, why: "no storage" };
    try {
      if (ls.getItem(key)) return { ok: true, existed: true };
      ls.setItem(key, pack(rawText));
      return { ok: true };
    } catch (e) {
      return { ok: false, why: e && e.name || "error" };
    }
  }

  // src/v09/index.js
  var VERSION = "0.9.0-dev";
  return __toCommonJS(index_exports);
})();
