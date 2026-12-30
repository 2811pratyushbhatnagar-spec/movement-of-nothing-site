"use strict";
const assert = require("node:assert/strict");
const test = require("node:test");
const fs = require("node:fs");
const vm = require("node:vm");
const Seed = require("./engine.js");
const R = x => "R(" + x + ")";
const P = (a,b) => "B⁺(" + a + "," + b + ")";
const M = (a,b) => "B⁻(" + a + "," + b + ")";
const rawLayers = [["s"]];
for (let d = 1; d <= 3; d++) {
  const prior = rawLayers[d-1];
  const current = ["s", ...prior.map(R)];
  for (const a of prior) for (const b of prior) current.push(P(a,b), M(a,b));
  rawLayers.push(current);
}

test("The same module runs as a plain inline script with no Node globals", () => {
  const text = fs.readFileSync(require.resolve("./engine.js"), "utf8");
  assert.doesNotMatch(text, /<\/script/i);
  const result = vm.runInNewContext(text + "\nJSON.stringify(Seed.run(3));", {});
  assert.equal(result, JSON.stringify(Seed.run(3)));
});

test("Independent views agree at every stage through 10 and preserve repeated subterms", () => {
  const rows = Seed.run(10);
  assert.equal(rows.length,11);
  assert.deepEqual([rows[0].N, rows[0].E], ["s", "s"]);
  assert.deepEqual([rows[1].N, rows[1].E], [R("s"), P("s",R("s"))]);
  assert.deepEqual([rows[2].N, rows[2].E], [M(R("s"),"s"), P(P("s",R("s")),M(R("s"),"s"))]);
  for (const row of rows) {
    const k = row.k;
    assert.equal(row.N, row.n);
    assert.equal(row.E, row.e);
    assert.equal(row.equal, true);
    assert.equal(Seed.normalize(row.rawE), row.e);
    assert.equal(Seed.normalize(row.rawN), row.n);
    assert.equal(row.nodes, 2*k+1);
    assert.equal(row.E.match(/s/g).length, 2**k);
    assert.equal(row.E.match(/B/g)?.length || 0, 2**k - 1);
    if (k > 0) {
      assert.equal(row.rawN, R(rows[k-1].rawE));
      assert.equal(row.rawE, P(rows[k-1].rawE,row.rawN));
    }
  }
});

test("Normal forms preserve order, multiplicity, signs and parentheses", () => {
  const s = "s", r = R(s);
  assert.equal(Seed.normalize(" R( B+(s, R(s)) ) "), M(r,s));
  assert.equal(Seed.normalize("R(B-(R(s), s))"), P(s,r));
  assert.equal(Seed.normalize("R(B−(R(s), s))"), P(s,r));
  for (const [a,b] of [[P(s,r),P(r,s)],[P(s,s),s],[P(s,s),M(s,s)],
                      [P(P(s,s),s),P(s,P(s,s))],[s,r]]) {
    assert.notEqual(Seed.normalize(a),Seed.normalize(b));
  }
});

test("Enumerating all raw terms independently reproduces all four normalized frontiers", () => {
  const layers = Seed.branch(3);
  assert.deepEqual(rawLayers.map(x=>x.length), [1,4,37,2776]);
  assert.deepEqual(layers.map(x=>x.total),[1,4,34,2314]);
  assert.deepEqual(layers.map(x=>x.added),[1,3,30,2280]);
  const seen = new Set();
  for (const {depth,added,total,terms} of layers) {
    assert.equal(terms.length,added);
    for (const t of terms) {
      assert.equal(seen.has(t),false);
      assert.equal(Seed.normalize(t),t);
      seen.add(t);
    }
    assert.equal(seen.size,total);
    assert.deepEqual(seen, new Set(rawLayers[depth].map(Seed.normalize)));
  }
});

test("Both rejection laws and involution agree on all pairs through raw height 2", () => {
  for (const a of rawLayers[2]) {
    assert.equal(Seed.normalize(R(R(a))), Seed.normalize(a));
    for (const b of rawLayers[2]) {
      assert.equal(Seed.normalize(R(P(a,b))),Seed.normalize(M(R(a),R(b))));
      assert.equal(Seed.normalize(R(M(a,b))),Seed.normalize(P(R(a),R(b))));
    }
  }
});

test("Direct interpretation agrees with normalization on 2,776 raw terms × four readings", () => {
  for (const a of rawLayers[3]) {
    const normal = Seed.normalize(a);
    assert.equal(Seed.normalize(normal), normal);
    for (const context of ["union","intersection"]) {
      for (const bit of [0,1]) assert.equal(Seed.read(a,context,bit),Seed.read(normal,context,bit));
    }
  }
});

test("Both concrete models can stabilize even as the expressions grow", () => {
  for (const context of ["union","intersection"]) {
    for (const bit of [0,1]) {
      const steady = context === "union" ? 1 : 0;
      for (const row of Seed.run(10)) {
        assert.equal(Seed.read(row.rawE,context,bit),String(row.k === 0 ? bit : steady));
        assert.equal(Seed.read(row.N,context,bit),String(row.k===0 ? bit : row.k===1 ? 1-bit : 1-steady));
      }
    }
  }
  assert.equal(Seed.read(P("s",R("s")),"union"),Seed.read(P(R("s"),"s"),"union"));
});

test("Every two-element involution and every binary plus table force the dual minus law", () => {
  let count = 0;
  for (const flip of [x => x, x => 1 - x]) {
    for (let table = 0; table < 16; table++) {
      const plus = (x,y) => (table >> (2*x+y)) & 1;
      const minus = (x,y) => flip(plus(flip(x),flip(y)));
      for (const x of [0,1]) for (const y of [0,1]) {
        assert.equal(flip(plus(x,y)),minus(flip(x),flip(y)));
        assert.equal(flip(minus(x,y)),plus(flip(x),flip(y)));
      }
      count++;
    }
  }
  assert.equal(count,32);
});

test("Malformed terms, unsupported models and unbounded requests are rejected", () => {
  for (const t of ["","x","s,s","R","R(s","B(s,s)","B⁺(s)","B⁻(s,s,s)","s()","s;throw 1"]) {
    assert.throws(()=>Seed.normalize(t),SyntaxError);
  }
  assert.throws(()=>Seed.read("s","anything"),RangeError);
  assert.throws(()=>Seed.read("s","union",2),RangeError);
  assert.throws(()=>Seed.normalize(1),TypeError);
  assert.throws(()=>Seed.normalize("R(".repeat(129)+"s"+")".repeat(129)),RangeError);
  assert.throws(()=>Seed.normalize("s".repeat(65537)),RangeError);
  for (const n of [-1,0.5,11,Infinity,NaN,"1",null]) assert.throws(()=>Seed.run(n),RangeError);
  assert.throws(()=>Seed.branch(4),RangeError);
});
