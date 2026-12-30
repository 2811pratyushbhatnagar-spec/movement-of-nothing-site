# Movement of Nothing • Reproduction kit 1.4

Pratyush Bhatnagar · AI-assisted reading and research draft · 30 December 2026

## Start in a browser

Extract the ZIP and open **index.html**. No server, account or connection is required. The book begins with recognition. Choose Run to step through the recursion, Investigate or Relations to change the graph, or Verify to repeat the calculations and save a JSON record. External references and the issue tracker require a connection.

Try `R(B-(s,R(s)))` in the seed. Its ordered normal form is `B⁺(R(s),s)`. The union reading yields 1 and the intersection reading yields 0. Enter your own expression and change the starting bit. Equal results in one model need not mean equal expressions.

## Reproduce from a terminal

With Node.js 22 or 24 in the extracted folder, run

```sh
node --test engine.test.cjs
node reproduce.cjs
```

Tested on Node 24. No npm packages are needed. The tests use engine.js. The standalone runner embeds the same engine and prints all results as JSON. It exits with an error if an invariant fails. Compare with results.json, the reference run, or the browser export. For a direct comparison run

```sh
node -e "require('node:assert/strict').deepEqual(require('./reproduce.cjs').reproduce(),require('./results.json'))"
```

Silence and exit code zero indicate a match. SHA256SUMS.txt covers every other file in the kit. Check with sha256sum -c SHA256SUMS.txt where available. File integrity and scientific validity are separate questions.

## Reading the output

- The nine tests include an independent enumeration of raw terms. proof.md states the assumptions and the argument for all finite stages.
- The runner checks stages 0–10, term heights 0–3 and every labelled simple graph on four points. A stage follows one recursive path. A height bounds the whole grammar.
- The six low-to-high bits of mask select AB, AC, AD, BC, BD, CD. Each graph records its active edges, unweighted distances from A in A–D order (null means unreachable), and entropy in bits across AB | CD for the indicated equal-amplitude graph state.
- Compare masks 33 (siblings) and 51 (one bit apart). They use the same four leaf addresses and different adjacency rules. The two rejection equations leave this choice free. Neither metric nor physical interaction has been derived from the seed.
- Expected entropy counts at 0, 1 and 2 bits are 4, 36 and 24. The reader explains the independent matrix calculation.

## Extend carefully

Keep a clean reference copy. Name the premise you are changing, predict one difference, run both versions and record the smallest example that disagrees. A changed model deserves its own result file. For reproduction reports include the edition, platform, exact input, expected and observed results and any changed assumptions. Share only material suitable for public review in the [project issue tracker](https://github.com/2811pratyushbhatnagar-spec/movement-of-nothing-site/issues).

The kit contains public-facing material only. It excludes the private research library. No new licence or deployment is implied.

## A rule as its own subject

Choose **Self-trace**. At depth one, start with s and then with the encoded instruction. Switch the rule to swap the two positions. The ordered expression changes, while the Boolean readings cannot detect this swap. This separates structural equality from equality of observations. Set the observed bit to 1 and see which readings survive.

The instruction syntax has one input X and three constructors, reversal and two ordered joins. The code uses s for X, B⁻(s, child) for reversal, B⁺(left,right) for a positive join and B⁻(R(s),B⁺(left,right)) for a negative join. Every code is already a normal term. The tags are disjoint. By structural induction, decoding an encoded tree recovers the same program. The reader supplies the decoding convention.

The runner checks all 37 programs of height at most two, tests the swapped-order control, and compares the recovered original with both previous implementations through depth ten. This covers the update instruction, not the entire environment that interprets it.

## Who reads the rule?

Choose **Read the reader** on the opening screen. First compare the original question with the nested pair. Switch to Boolean answers and select reader 04. The two ordered trees differ although the four Boolean answers agree. For the reasoning and the limits of this test, see the interpreter discussion in proof.md.

In reproduce.cjs the interpreter object exports table, loadTable, fold, observe, match, probes and check. For example, run this from the kit folder.

    node -e "const I=require('./reproduce.cjs').Interpreter; console.log(I.match([I.probes[0]],0), I.match([I.probes[2]],0))"

For the actual ordered original probe the two negative flags are free, giving [0,8,16,24]. The nested result is [0]. The four survivors for all Boolean tests are [0,4,16,20].

## Blind trial

On the home screen choose **Try a blind trial**. Look for the single leaf at the first fork, then the one at the second fork. Recover the table, pick a different instruction and compare the prediction with the hidden reader. Try reader 01, which skips reversal, to see why a fork with two identical leaves hides ordering.

To run a fixed example from the terminal, use

    node -e "const {Recognition:R,Interpreter:I}=require('./reproduce.cjs'); const a=I.observe(R.probe,23); console.log(a,R.recover(a),R.predict(a,I.probes[0]))"

See proof.md for the scope and minimum-size argument. The JSON field recognition includes the cumulative raw program counts and numbers of distinguishing probes at heights zero through three. The profiles group readers by their answers to the two Boolean tests.

## Investigate and apply

Run Models.check() from the exported Models object or inspect models in results.json. Dynamics keys give F(0) followed by F(1). For Models.model(mask) the low bit gives B⁺(0,0), then 01, 10, 11 in ascending bit order. The browser prints these outputs from left to right. Models.access([12,3,0],9) recovers parity by combining the first two tests. Replace 3 with 2 and both parities occur equally often. Models.graph(41,0,1) selects the path, AB | CD and parity flip. See proof.md for all four arguments.

For the offline worksheet choose Apply or use these prompts on paper. Name the decision and deadline. Record observations and sources separately from interpretations. Leave room for uncertainty and privacy. Identify costs, decision authority and a real way to decline. Name an objection and a repair. Choose a small next step or stop. State when enough is enough and what would reopen the question. Keep completed sheets private.
