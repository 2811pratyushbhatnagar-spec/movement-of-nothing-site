# What follows from the two rejection rules?

**Conditional result.** If rejection is an involution and distributes over positive bundles by reversing their orientation and rejecting both arguments, the corresponding negative rule follows. This gives two ways to calculate every step of the finite recursion. Both yield the same ordered expression after normalization. Interpreting the expressions can erase distinctions that the expression trees preserve.

## Sources and choices

This edition formalises the ordered reading of rejection and bundling in Pratyush Bhatnagar’s Movement of Nothing. The premises below suffice to reproduce the argument.

- One formal mark **s** plays both initial roles, **N₀ = E₀ = s**. This is consistent with the manuscript’s first step. It neither endows pure absence with an operation nor identifies this mark with the separate Gate D boundary.
- The domain is closed under a total unary operation R and two total binary operations B⁺ and B⁻. All variables range over this same domain. The signs distinguish orientations. A binary bundle has no presumed inverse.
- The syntax preserves left and right arguments, nesting and multiplicity. No commutativity, associativity, idempotence, set inclusion or physical interpretation is assumed. Particular models may satisfy extra identities.
- The two laws hold universally. They also apply to terms containing R or B⁻.

## 1. Deriving the negative rule

Assume, for all x and y,

```text
R(R(x))       = x
R(B⁺(x,y))    = B⁻(R(x),R(y)).
```

Substitute R(x) and R(y) into the second law. Use the first law twice on the right.

```text
R(B⁺(R(x),R(y))) = B⁻(R(R(x)),R(R(y))) = B⁻(x,y).
```

Apply R to both sides and cancel the outer pair of rejections.

```text
R(B⁻(x,y)) = B⁺(R(x),R(y)).
```

This argument needs both substituted terms to be admissible. If an application uses a partial operator, distinct types, or a law restricted to the displayed positive steps, its author must justify the substitution before importing this conclusion.

## 2. Why the printed forms decide equality under these laws

A normal form is an ordered binary tree. Each internal node has a plus or minus sign. Each leaf is s or R(s). Define the dual of a normal tree by toggling each sign and exchanging the two leaf symbols, preserving argument order. Toggling twice returns the tree.

Normalize s to itself, a bundle to a node with normalized children, and R(t) to the dual of the normalized t. These instructions terminate by recursion on proper subterms. The implementation carries the pending rejection parity through the tree and caches the result for each node and parity.

**Soundness.** The formulas in §1 justify moving an outer R through either bundle. At a leaf, double rejection cancels. Induction on the term proves equality with its normal form.

**Separation.** Take the normal trees themselves as a model. Use the two ordered node constructors as the bundle operations and the dual operation as R. This model satisfies both assumed laws, and evaluating a term in it returns its normal form. Two distinct normal trees therefore cannot be universally equal under just these assumptions. Together with soundness this gives a decision procedure for ground terms over s.

For example, B⁺(s,R(s)) and B⁺(R(s),s) are different trees. A context that identifies them supplies more equalities. The rules alone neither require every bundle operation to commute nor forbid commutative models.

## 3. Independent calculations of the same path

The **role calculation** explicitly builds the unreduced terms.

```text
N₀ = E₀ = s
Nₖ₊₁ = R(Eₖ)
Eₖ₊₁ = B⁺(Eₖ,Nₖ₊₁)
```

The **orientation calculation** starts with an affirmative tree and its dual. It never calls the role normalizer.

```text
P₀ = s                 D₀ = R(s)
Pₖ₊₁ = B⁺(Pₖ,Dₖ)       Dₖ₊₁ = B⁻(Dₖ,Pₖ)
```

Initially P₀ represents E₀, and D₀ represents R(E₀). If the invariant holds at k, the positive node represents the next E. Its rejection gives B⁻(Dₖ,Pₖ) by distribution and double rejection. This proves the invariant at k+1. Consequently the orientation calculation reports Pₖ for Eₖ, s for N₀ and Dₖ for Nₖ₊₁. The displayed pair agrees at every finite stage under the assumed laws.

| Stage | Normal N | Normal E | Distinct nodes needed for E |
| --- | --- | --- | --- |
| 0 | s | s | 1 |
| 1 | R(s) | B⁺(s,R(s)) | 3 |
| 2 | B⁻(R(s),s) | B⁺(B⁺(s,R(s)),B⁻(R(s),s)) | 5 |

An expanded Eₖ contains 2ᵏ occurrences of s and 2ᵏ − 1 binary nodes. In the shared graph, for k ≥ 1, one needs s, R(s), both orientations at each intermediate level 1 through k − 1, and the positive root. These are distinct by height and sign. This gives 2k + 1 nodes, also correct at k = 0. The normalizer and the orientation recurrence use separate local tables of shared nodes. Only the printed strings expand repeated subtrees.

## 4. Branching away from the path

Start with S₀ = {s}. In one round retain every previous form, close once under R, and form both ordered bundles from all pairs in the previous set. Normalize and remove exact duplicates. Depth here counts rounds before normalization. It differs from the index k of the chosen path, whose update applies two operations sequentially.

| Round | All raw terms of height at most this round | Newly seen normal forms | Total normal forms |
| --- | ---: | ---: | ---: |
| 0 | 1 | 1 | 1 |
| 1 | 4 | 3 | 4 |
| 2 | 37 | 30 | 34 |
| 3 | 2,776 | 2,280 | 2,314 |

After round 1 the retained set is closed under the dual. A subsequent round consists of the two leaves and all signed ordered pairs of the preceding forms. Earlier bundles are included because the sets grow by inclusion. Thus the total follows a₁ = 4 and a₍d+1₎ = 2 + 2a_d² for d ≥ 1. The fourth round alone would bring the total to 10,709,194 terms. The interactive display stops at three rounds. These are finite sets of expressions under a fixed grammar. No universality claim follows.

## 5. What changes with a context?

Think of a set with one element. A bit records whether that element belongs to a subset. Both readings use complement for R. In the **union** reading, B⁺ is union and B⁻ is intersection. In the **intersection** reading, the operations exchange roles. Both satisfy double complement and the two De Morgan rules.

| Starting mark | E₀ | E₁ and all later E in the union reading | E₁ and all later E in the intersection reading |
| --- | ---: | ---: | ---: |
| Empty subset | 0 | 1 | 0 |
| Full subset | 1 | 1 | 0 |

Every bit combined with its complement yields the full set under union and the empty set under intersection. Thus both models stabilize after at most one update even though the normal trees keep growing. If R is the identity and both bundle operations choose the left argument, even R(s) = s is possible under the two assumed laws alone.

A strict inclusion claim needs additional structure. A domain with a defined inclusion relation and a proof that each update strictly extends its input would be a start. A limit, the continuum and physical dynamics require further arguments. None is supplied by counting tree nodes or by agreement between the two calculations.

## Repeating the checks

Run `node --test engine.test.cjs` from the directory containing [the implementation](engine.js) and [tests](engine.test.cjs). No packages are required. The nine tests include exhaustive generation of all 2,776 raw terms through height three, comparisons across both contexts and both seed values, the 32 choices of a two-element involution and a binary positive table, and direct comparisons of the two paths through stage ten. The proofs above address arbitrary finite stages.

| JavaScript call | Return value |
| --- | --- |
| `Seed.run(k)` | Rows from 0 through k, up to 10. Fields N and E are normalized role terms, n and e the orientation results, rawN and rawE the unreduced terms, equal the comparison, nodes the distinct node count for E. |
| `Seed.branch(d)` | Layers 0 through d, up to 3. Each layer contains its depth, added count, cumulative total and newly introduced terms. |
| `Seed.normalize(term)` | Canonical expression. Use s, R(s), B⁺(x,y) or B⁻(x,y) with actual terms in place of x and y. ASCII B+ and B- work too. |
| `Seed.read(term, context, bit)` | A string, 0 or 1. Choose `union` or `intersection` and a numeric starting bit, default 0. |


## Can the two laws interpret a coded instruction?

Take the free ordered term model modulo the two rejection laws. Let L count occurrences of the mark, even when subtrees are shared in memory. Reversal leaves L unchanged and each binary bundle adds the L values of its children. Each rewrite preserves L in either direction, including when applied in a larger context.

**Boundary result.** No fixed term U(c,x) in these constructors can evaluate all encoded unary programs on all inputs, returning their ordinary term results. This applies to any coding c of a program as a closed term independent of x, with no extra decoder applied to the result.

Indeed, by induction on U,

    L(U(c,x)) = a L(c) + b L(x) + d

where a and b are the occurrences of the two variables and d counts literal marks. For each fixed program, compare x = s and x = B⁺(s,s). The difference is b. The identity program requires b = 1. The copy program B⁺(X,X) requires b = 2. A single term cannot meet both requirements. This argument concerns fixed expressions. It permits a different expression per program, and leaves open what is possible with additional operations, a different relation of equality or a separate decoding process.

### A sufficient extension

Use the reader's four program tags. The input slot is s. Reversal has code B⁻(s, child). A positive join has code B⁺(left,right). A negative join has code B⁻(R(s), B⁺(left,right)). On this restricted set of codes the four patterns are disjoint. The interpreter reads the outer pattern and descends to strictly smaller instruction subtrees. For the reference table it substitutes the input at every slot, reverses the result for a reversal tag and combines child results in the indicated order for a join. This terminates on finite well-formed codes and agrees with ordinary substitution by structural induction. The software enforces resource limits.

A table is encoded by B⁺(u,B⁺(B⁺(a,b),B⁺(c,d))). In order these flags say to skip reversal, change positive sign, swap positive arguments, change negative sign, swap negative arguments. Each flag is s for 0 or R(s) for 1. Read the first flag as the least significant bit. This encodes a policy for a traversal. The traversal itself, tag meanings and common normalizer are explicit assumptions.

### Identification at input s

Among these 32 tables the reference is 00. With the instruction B⁺(X,R(X)), the exact ordered normal form fixes the first three flags and does not exercise either negative flag. The same four tables agree under any number of iterations of that instruction, since the current input is data, never decoded as a new instruction.

Try B⁺(X,B⁻(X,R(X))). The outer children have sizes one and two, fixing the outer order. Their parent fixes the outer sign. The inner sign is visible, and its children must be s followed by R(s), which fixes the use of reversal and inner order. Thus a single probe identifies table 00 within the specified family. An arbitrary interpreter could still imitate the target on those inputs.

For a Boolean comparison use both values of s in both dual readings. At each join, either OR or AND gives the same answer after swapping children. Induction shows that neither order flag can ever be observed with these tests. For the reference table the positive probe yields 1100 and the negative one yields 0011. Skipping reversal would give 0101 for each. With reversal established, exchanging either sign changes the relevant probe. Thus exactly four tables agree with 00 on all Boolean observations in this family.

The checks compare an independent direct traversal against substitution on 37 programs and four inputs, confirm reference replay through depth ten and test simultaneous swaps across all 32 tables and 37 programs. The arbitrary-depth conclusions above rely on the arguments, not on a finite sample.


## A shortest single probe for all 32 readers

Assume one free variable X, one shared input s, the 32 tables specified above, and exact access to the ordered normal tree. Each reader uses the same settings throughout. A probe is a raw instruction tree, evaluated before the common normalization. The observation excludes the traversal log, table number and runtime.

**Claim.** One probe identifies every table. Minimum leaf count is four, minimum total syntax nodes eight and minimum height three (X has height zero). One expression reaches all three minima.

    B⁺(R(X), B⁻(X, B⁺(X,X)))

Read the answer from its outermost fork down its long branch.

1. The outer sign reveals the positive sign choice. The one-leaf child starts on the left, so its observed position reveals the positive swap. That leaf is s precisely when reversal was skipped.
2. The next sign reveals the negative sign choice. This fork also starts with a one-leaf child on the left, so its position reveals the negative swap.
3. The last pair must have the outer sign and two s children. The second single leaf must be s. These redundant features allow the decoder to reject some incompatible observations. They do not certify that an arbitrary source belongs to this family.

There is no reversal above a join here. The common normalization therefore leaves these five observations intact. The decoder reconstructs the settings directly from the answer, then encodes those settings and interprets new programs. It receives no hidden table number.

**Lower bound.** Restrict attention to the 16 tables that skip reversal. At every cherry (two leaf children after ignoring unary nodes) both children give s. Swapping at such a join cannot be observed. To distinguish every table, each of the two written join signs needs a non-cherry occurrence. With at most three leaves a full binary tree has at most one non-cherry. With height at most two only the root could be one. Four leaves require three joins, and at least one reversal is required to distinguish skipping from applying reversal. This proves all three lower bounds, even with arbitrarily many redundant unary operations in the leaf-count argument.

**What is lost when only bits are recorded?** For each probe record OR with s = 0 then 1, followed by AND with s = 0 then 1, using the dual operation for negative joins. By induction, when reversal is skipped every subtree returns its starting bit. All 16 such tables are indistinguishable. For the remaining tables commutativity removes the two order choices. The positive and negative probes pairing X with R(X) detect both sign choices and distinguish these tables from those skipping reversal. Thus the exact partition over all probes has sizes 16, 4, 4, 4 and 4. This strengthens the earlier conclusion about reader 00.

**Enumeration.** With h measured from a leaf, the number of raw programs satisfies a₀ = 1 and aₕ₊₁ = 1 + aₕ + 2aₕ². Of the 2,776 programs through height three, 480 give distinct ordered answers across all 32 tables. The decoder is tested on the single displayed probe. For each recovered table its predictions for the other 2,775 programs are compared with a second evaluator that works directly on the raw program. Both use the same normalizer. These 88,800 comparisons are consistency checks within the model, not independent evidence about minds or physical systems.


## What follows from the rule? · 1.4

1. Following a left branch copies a sign. Following a right branch reverses it. Induction on the address gives the sign (−1) raised to its Hamming weight, the Thue–Morse sequence in sign form. A full binary tree with 2ᵏ leaves has 2ᵏ − 1 internal nodes. At k = 4 this count is composite.
2. Fix a nonempty common carrier and total involution R. For any map F on the carrier choose B⁺(x,Rx) = F(x), filling every other entry with its first argument. This is consistent since the first argument identifies x. Define B⁻(x,y) = R(B⁺(Rx,Ry)). Substitution and R² = id yield R(B⁺(x,y)) = B⁻(Rx,Ry) and R(B⁻(x,y)) = B⁺(Rx,Ry). Thus an interpreted update may be arbitrary under these assumptions. For bit complement only two entries of the four-entry table are constrained, giving four tables per map.
3. Over the binary field let A be a matrix of tests and p the all-ones row. When p = uA, the parity of x is u(Ax). Otherwise p lies outside the row span. Since the orthogonal complement of the kernel is the row span (by rank-nullity and inclusion), some v in the kernel has pv = 1. Translation by v pairs opposite parities in every nonempty fibre. This counts addresses without assuming a statistical model. The enumeration allows zero and repeated rows, with 0–3 ordered rows of width four. Of 4,369 matrices, 1,523 determine parity and 2,846 give balanced fibres.
4. Choose the graph phase from the sum of endpoint products modulo two. For each two-versus-two cut the sign matrix S has row and column signs from within-side edges and the optional linear parity term. These signs preserve singular values. The remaining entries are (−1) raised to xᵀMy for crossing block M. Distinct binary characters are orthogonal by pairing opposite signs in a differing bit. Thus rank r produces 2ʳ mutually orthogonal row types with equal multiplicities. SSᵀ/16 has 2ʳ equal nonzero eigenvalues, giving r bits of entropy. The runner tests the matrix identity for all 64 graphs, three cuts and two phase settings. No physical selection rule follows.
