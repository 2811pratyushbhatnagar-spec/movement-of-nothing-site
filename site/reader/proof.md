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
