/* Movement of Nothing · finite symbolic experiment.
 * See proof.md for the precise interpretation and its limits. No network or DOM.
 */
const Seed = (() => {
  "use strict";
  const PLUS = "B⁺", MINUS = "B⁻";
  const opposite = op => op === PLUS ? MINUS : PLUS;
  function limit(n, max) {
    if (!Number.isInteger(n) || n < 0 || n > max) {
      throw new RangeError("Choose an integer between 0 and " + max + ".");
    }
  }

  // Hash-cons ordered tuples. Sharing is local to a computation, never global.
  // Pointers, not expanded strings, represent shared subtrees during evaluation.
  function arena() {
    const table = new Map();
    function make(op, left, right) {
      const key = op + ":" + (left?.id ?? "") + ":" + (right?.id ?? "");
      if (!table.has(key)) {
        table.set(key, Object.freeze({id: table.size, op, left, right}));
      }
      return table.get(key);
    }
    const s = make("s");
    const R = x => make("R", x);
    const pair = (op, x, y) => make(op, x, y);
    const rendered = new Map();
    function print(t) {
      if (rendered.has(t)) return rendered.get(t);
      const value = t.op === "s" ? "s" : t.op === "R" ? "R(" + print(t.left) + ")" :
        t.op + "(" + print(t.left) + "," + print(t.right) + ")";
      rendered.set(t, value);
      return value;
    }
    return {s, R, pair, print};
  }

  // Normalize a role term under an accumulated rejection parity.
  // The minus case uses the derived law in proof.md, never a swap of arguments.
  function normalizer(a) {
    const cache = [new Map(), new Map()];
    function visit(t, parity = 0) {
      const found = cache[parity].get(t);
      if (found) return found;
      let out;
      if (t.op === "s") out = parity ? a.R(a.s) : a.s;
      else if (t.op === "R") out = visit(t.left, 1 - parity);
      else out = a.pair(parity ? opposite(t.op) : t.op,
                        visit(t.left, parity), visit(t.right, parity));
      cache[parity].set(t, out);
      return out;
    }
    return visit;
  }

  function countNodes(t) {
    const seen = new Set();
    function walk(node) {
      if (!node || seen.has(node)) return;
      seen.add(node);
      walk(node.left);
      walk(node.right);
    }
    walk(t);
    return seen.size;
  }

  function run(k = 3) {
    limit(k, 10);
    const a = arena(), b = arena(), norm = normalizer(a);
    let roleN = a.s, roleE = a.s;
    // Independent oriented recursion. No normalizer calls or role-view inputs.
    let orientedN = b.s, pos = b.s, neg = b.R(b.s);
    const rows = [];
    for (let i = 0; i <= k; i++) {
      const N = a.print(norm(roleN)), E = a.print(norm(roleE));
      const n = b.print(orientedN), e = b.print(pos);
      rows.push({k: i, N, E, n, e, rawN: a.print(roleN), rawE: a.print(roleE),
                 equal: N === n && E === e, nodes: countNodes(pos)});
      if (i === k) break;
      roleN = a.R(roleE);
      roleE = a.pair(PLUS, roleE, roleN);
      orientedN = neg;
      [pos, neg] = [b.pair(PLUS, pos, neg), b.pair(MINUS, neg, pos)];
    }
    return rows;
  }

  // A finite round applies each operation once to the entire preceding set.
  function branch(depth = 2) {
    limit(depth, 3);
    const a = arena(), norm = normalizer(a), all = new Set([a.s]);
    const layers = [{depth: 0, added: 1, total: 1, terms: ["s"]}];
    for (let i = 1; i <= depth; i++) {
      const prior = [...all], terms = [];
      function keep(t) {
        if (all.has(t)) return;
        all.add(t);
        terms.push(a.print(t));
      }
      for (const x of prior) keep(norm(x, 1));
      for (const x of prior) {
        for (const y of prior) {
          keep(a.pair(PLUS, x, y));
          keep(a.pair(MINUS, x, y));
        }
      }
      layers.push({depth: i, added: terms.length, total: all.size, terms});
    }
    return layers;
  }

  // Parse the displayed syntax as data. ASCII B+ and B- are accepted for typing.
  function parse(input, a) {
    if (typeof input !== "string") throw new TypeError("A term must be text.");
    if (input.length > 65536) throw new RangeError("Term too long.");
    const src = input.replace(/\s+/gu, "").replace(/B\+/gu, PLUS).replace(/B[-−]/gu, MINUS);
    let at = 0;
    function eat(char) {
      if (src[at] !== char) throw new SyntaxError("Expected " + char + " at " + at);
      at++;
    }
    function term(depth) {
      if (depth > 128) throw new RangeError("Term nested too deeply.");
      if (src[at] === "s") { at++; return a.s; }
      if (src[at] === "R") {
        at++;
        eat("(");
        const x = term(depth + 1);
        eat(")");
        return a.R(x);
      }
      const op = src.slice(at, at + 2);
      if (op !== PLUS && op !== MINUS) throw new SyntaxError("Expected s, R or a bundle at " + at);
      at += 2;
      eat("(");
      const left = term(depth + 1);
      eat(",");
      const right = term(depth + 1);
      eat(")");
      return a.pair(op, left, right);
    }
    const out = term(0);
    if (at !== src.length) throw new SyntaxError("Unexpected suffix at " + at);
    return out;
  }

  function normalize(term) {
    const a = arena();
    return a.print(normalizer(a)(parse(term, a)));
  }

  // Evaluate the input tree directly. This permits checking raw terms against
  // normal forms in models which satisfy extra laws such as commutativity.
  function read(term, context = "union", seed = 0) {
    if (context !== "union" && context !== "intersection") throw new RangeError("Unknown context.");
    limit(seed, 1);
    const a = arena(), root = parse(term, a), memo = new Map();
    const join = context === "union" ? PLUS : MINUS;
    function evaluate(t) {
      if (memo.has(t)) return memo.get(t);
      let answer;
      if (t.op === "s") answer = seed;
      else if (t.op === "R") answer = 1 - evaluate(t.left);
      else {
        const x = evaluate(t.left), y = evaluate(t.right);
        answer = t.op === join ? Math.max(x, y) : Math.min(x, y);
      }
      memo.set(t, answer);
      return answer;
    }
    return String(evaluate(root));
  }
  return Object.freeze({run, branch, normalize, read});
})();
if (typeof module !== "undefined" && module.exports) module.exports = Seed;
