#!/usr/bin/env python3
"""Atomic fact-fixes for data/papers/ml/admm-nonconvex-icassp2015.json.
Load-modify-dump with race guards; aborts (writes nothing) if any anchor moved."""
import json, os, tempfile

P = 'data/papers/ml/admm-nonconvex-icassp2015.json'
d = json.load(open(P))

def sub(field, old, new, label):
    n = field.count(old)
    assert n == 1, f'{label}: anchor count={n} for {old[:60]!r}'
    return field.replace(old, new)

# ---------- race guards ----------
assert d['tldr'].startswith('ADMM is used everywhere'), 'tldr raced'
assert 'worst-case nonconvex first-order methods' in d['method'], 'method raced'
ke = d['key_equations']
assert '(1.1)' in ke[0]['explanation'], 'ke0 raced'
assert r'\eps' in d['metrics'][1]['context'], 'metrics1 raced'
assert d['sources'][-1] == 'https://www.semanticscholar.org/arxiv/1410.1390', 'sources raced'
assert d['prerequisites_v2'][3]['concept'] == 'Proximal operator', 'pv3 raced'
assert '(3.3)' in ke[10]['symbols'][1]['meaning'], 'ke10 raced'
assert len(ke) == 11, 'ke length raced'

# ---------- 1. tldr ----------
d['tldr'] = (r"ADMM is used in many nonconvex applications, yet convergence could not be proved "
             r"without assumptions on the iterates. This paper proves convergence to stationary "
             r"points at an $O(1/\epsilon)$ rate when the penalty is large enough.")

# ---------- 2. one_liner ----------
d['one_liner'] = (r"Nonconvex ADMM converges to stationary points with no assumptions on the "
                  r"iterates, at an $O(1/\epsilon)$ rate; the sharing reformulation converges "
                  r"for any number of blocks.")

# ---------- 3. idea_in_5 ----------
d['idea_in_5'] = (r"ADMM alternates easy block minimizations with dual updates, long used on "
                  r"nonconvex problems. But earlier convergence proofs assumed the iterates "
                  r"behaved - unverifiable. This paper proves convergence with no such assumptions "
                  r"for nonconvex consensus and sharing problems. The trick: the dual equals the "
                  r"negative gradient of the local term, so a large penalty makes the augmented "
                  r"Lagrangian decrease every iteration. Iterates provably settle at stationary "
                  r"points at an $O(1/\epsilon)$ rate, and the sharing variant converges for any "
                  r"number of blocks.")

# ---------- 4. why_it_matters ----------
d['why_it_matters'] = (r"ADMM powers applications the paper lists - nonnegative matrix factorization, "
                       r"phase retrieval, tensor decomposition, distributed clustering, matrix completion, "
                       r"asset allocation - usually on nonconvex problems. Existing convergence analyses "
                       r"for several of these assumed the iterates behaved (limit points exist, successive "
                       r"differences vanish) - assumptions about the output, not the problem. This paper "
                       r"removes them for broad families, gives computable bounds on the penalty parameter, "
                       r"and - for a sharing reformulation - proves convergence for any number of blocks: "
                       r"a theoretical green light for an algorithm practitioners already trusted.")

# ---------- 5. problem ----------
d['problem'] = (r"ADMM solves problems of the form $\min \sum_{k=1}^K g_k(x_k) + \ell(x_1,\dots,x_K)$ "
                r"subject to the linear coupling constraint $\sum_k A_k x_k = q$ by alternating exact "
                r"minimization over each block $x_k$ with a dual ascent step on the multiplier y. For "
                r"two-block convex problems the theory is mature, but for three or more blocks the "
                r"classical method can even diverge in the convex case, and for nonconvex objectives "
                r"the situation was worse: existing convergence analyses for applications such as "
                r"polynomial optimization, matrix separation, matrix completion and asset allocation "
                r"all assumed the sequence of iterates has limit points and that successive differences "
                r"go to zero - assumptions about the output, not about the problem, and impossible to "
                r"check in advance. The open question this paper answers: can ADMM be proved to converge "
                r"for nonconvex problems with NO assumptions on the iterates?")

# ---------- 6. impact ----------
d['impact'] = (r"Gave an iterate-free global convergence theory for nonconvex ADMM, legitimizing a "
               r"workhorse algorithm used in nonnegative matrix factorization, phase retrieval, tensor "
               r"decomposition, distributed clustering and matrix completion. The Lyapunov-function "
               r"proof technique (dual = negative gradient identity, augmented Lagrangian as potential "
               r"function) is packaged in Section 4 as a reusable recipe (Assumption D) for verifying "
               r"convergence case by case, and the convex sharing corollary - any number of blocks, "
               r"$\rho > \sqrt{2}L$, standard dual stepsize - settles the question the paper flags as "
               r"previously open: whether classical ADMM converges for the multi-block sharing problem "
               r"even in the convex case.")

# ---------- 7. experiments ----------
d['experiments'] = (r"None - this is a theory paper: zero figures, zero numerical experiments. Its "
                    r"'results' are Theorems 2.4, 2.5, 2.10, 3.4 and Corollary 3.5: global convergence "
                    r"to stationary points with no assumptions on the iterates, an $O(1/\epsilon)$ "
                    r"iteration complexity, convergence for any number of blocks in the sharing "
                    r"reformulation, and the convex-case penalty condition $\rho > \sqrt{2}L$.")

# ---------- 8. limitations ----------
d['limitations'] = sub(d['limitations'],
    "The general problem class (1.1) is covered",
    "The general problem class (1) is covered", 'limitations')

# ---------- 9. reading_guide ----------
d['reading_guide'] = sub(d['reading_guide'],
    "the ICASSP 2015 conference paper is a 4-page summary of the same theorems.",
    "the ICASSP 2015 conference paper is the conference version of the same work, as the journal "
    "paper's footnote states.", 'reading_guide')

# ---------- 10. discussion_questions ----------
d['discussion_questions'][2] = sub(d['discussion_questions'][2],
    "the single-constraint reformulation (3.2) the right vehicle?",
    "the single-constraint reformulation the right vehicle?", 'dq2')
d['discussion_questions'][3] = sub(d['discussion_questions'][3],
    "where the dual update (2.17) only holds in expectation?",
    "where the dual update only holds in expectation?", 'dq3')

# ---------- 11. glossary ----------
gz = {g['term']: g for g in d['glossary']}
gz['Sharing problem']['explanation'] = (
    r"Blocks coupled through $\ell(\sum_k A_k x_k)$; reformulated into a single constraint on an "
    r"auxiliary variable.")
gz['Iteration complexity']['explanation'] = (
    r"Number of iterations needed to reach a target accuracy; Theorem 2.5 bounds it by "
    r"$T(\epsilon) \le C(\mathcal{L}(x^1) - \underline{f})/\epsilon$.")

# ---------- 12. sources ----------
d['sources'].pop()

# ---------- 13. diagram.mermaid ----------
d['diagram']['mermaid'] = sub(d['diagram']['mermaid'],
    "Thm 2.5: P(t) <= C/t, i.e. O(1/eps)",
    "Thm 2.5: T(eps) <= C*gap/eps, i.e. O(1/eps)", 'mermaid-rate')
d['diagram']['mermaid'] = sub(d['diagram']['mermaid'],
    "-->|any K blocks| H[",
    "-->|sharing: any K| H[", 'mermaid-edge')

# ---------- 14. toy_example ----------
d['toy_example'] = (
    r"Take the convex sharing case with $\ell$ having Lipschitz constant $L = 1$ (illustrative "
    r"numbers). Corollary 3.5 says $\rho > \sqrt{2} \cdot 1 \approx 1.41$ suffices - so set "
    r"$\rho = 2$, and every block, however many ($K = 5$, $K = 50$, ...), updates by: solve the "
    r"quadratic-penalized subproblem, then $y \leftarrow y + 2(\sum_k A_k x_k - x_0)$. Convergence "
    r"then holds for any $K$, deterministically under a cyclic schedule. The speed is quantified "
    r"for the consensus problem: Theorem 2.5 says the first time $T$ at which the stationarity "
    r"measure $P$ drops to $\epsilon$ obeys $\epsilon \le C(\mathcal{L}(x^1) - \underline{f})/T$, "
    r"so halving $\epsilon$ roughly doubles the work - the $O(1/\epsilon)$ law.")

# ---------- 15. walkthrough ----------
d['walkthrough'][0]['what'] = (
    r"Blocks $x_k$ with local terms $g_k$ (possibly nonconvex) coupled by a smooth $\ell$ and "
    r"the linear constraint $\sum_k A_k x_k = q$.")
d['walkthrough'][7]['why'] = (
    r"Theorem 2.5 turns convergence into a budget: stationarity residual below epsilon is "
    r"guaranteed within C * gap / epsilon iterations.")
d['walkthrough'][8]['what'] = (
    r"Reformulate $\min \sum_k g_k + \ell(\sum_k A_k x_k)$ with one auxiliary variable; prove "
    r"convergence for any K; the convex case needs only $\rho > \sqrt{2}L$.")

# ---------- 16. pseudocode ----------
d['pseudocode']['code'] = sub(d['pseudocode']['code'],
    "(negative coefficients)", "(positive coefficients)", 'pseudo-sign')
d['pseudocode']['code'] = sub(d['pseudocode']['code'],
    "eps <= C(L(x^1)-f)/T", "eps <= C*(L(x^1)-f_min)/T", 'pseudo-rate')
d['pseudocode']['code'] = sub(d['pseudocode']['code'],
    "sharing case (3.2):", "sharing case (76):", 'pseudo-share')

# ---------- 17. metrics[1].context ----------
d['metrics'][1]['context'] = (
    r"Theorem 2.5 (eq 42): the hitting time $T(\epsilon)$ at which $P \le \epsilon$ obeys "
    r"$\epsilon \le C(\mathcal{L}(x^1) - \underline{f})/T(\epsilon)$ - an $O(1/\epsilon)$ complexity.")

# ---------- 18. results_takeaways ----------
d['results_takeaways'][1]['claim'] = (
    r"Theorem 2.5 gives an $O(1/\epsilon)$ iteration complexity for reaching stationarity.")
d['results_takeaways'][1]['evidence'] = (
    r"Theorem 2.5: the hitting time $T(\epsilon)$ at which the stationarity measure $P$ drops to "
    r"$\epsilon$ obeys $\epsilon \le C(\mathcal{L}(x^1) - \underline{f})/T(\epsilon)$, i.e. "
    r"$T(\epsilon) = O(1/\epsilon)$.")
d['results_takeaways'][2]['evidence'] = (
    r"Theorem 3.4 proves convergence for the single-constraint reformulation of the sharing "
    r"problem (76); Corollary 3.5 covers the fully convex case with only $\rho > \sqrt{2}L$.")

# ---------- 19. prerequisites_v2[3] ----------
d['prerequisites_v2'][3]['one_line'] = (
    r"$\mathrm{prox}_h[z] = \arg\min_x\; h(x) + \tfrac{1}{2}\|x - z\|^2$; the building block of "
    r"the $x_0$-update.")

# ---------- 20. key_equations ----------
ke[0]['explanation'] = sub(ke[0]['explanation'], "The general problem (1.1):",
                           "The general problem (1):", 'ke0')
ke[1]['explanation'] = sub(ke[1]['explanation'], "The augmented Lagrangian (1.2):",
                           "The augmented Lagrangian (2):", 'ke1')
ke[2]['explanation'] = sub(ke[2]['explanation'], "Classical ADMM (1.3)-(1.4):",
                           "Classical ADMM (3)-(4):", 'ke2')
ke[3]['explanation'] = sub(ke[3]['explanation'], "consensus algorithm (2.5):",
                           "consensus algorithm (15):", 'ke3')
ke[4]['explanation'] = sub(ke[4]['explanation'], "(constant $L_k)$", "(constant $L_k$)", 'ke4')
ke[8]['explanation'] = sub(ke[8]['explanation'],
    "- the O(1/epsilon) rate known to be worst-case optimal for nonconvex first-order methods.",
    "- an O(1/epsilon) iteration complexity.", 'ke8')
ke[8]['intuition'] = (
    r"Halving the target residual roughly doubles the work - the standard $O(1/\epsilon)$ "
    r"trade-off: convergence is guaranteed, but precision is expensive.")
ke[9]['explanation'] = (
    r"The sharing reformulation (76) of $\min \sum_k g_k(x_k) + \ell(\sum_k A_k x_k)$: ONE "
    r"auxiliary variable $x_0$ and ONE linear constraint replace the coupled objective. Applying "
    r"ADMM gives a K+1-block algorithm - and Theorem 3.4 proves it converges to stationary points "
    r"for ANY K, even when each $g_k$ is nonconvex (smooth with Lipschitz gradients) or convex and "
    r"possibly nonsmooth (Assumption C), whenever rho is large enough.")
ke[10]['symbols'][1]['meaning'] = sub(ke[10]['symbols'][1]['meaning'],
    "single penalty parameter of the augmented Lagrangian (3.3)",
    "single penalty parameter of the augmented Lagrangian", 'ke10')

# ---------- 21. method ----------
m = d['method']
m = sub(m, ", which is negative unless the iterates stop moving",
        ", which vanishes only when the iterates stop moving", 'method-a')
m = sub(m, r"i.e. the $O(1/\epsilon)$ rate matched by worst-case nonconvex first-order methods.",
        r"i.e. an $O(1/\epsilon)$ iteration complexity.", 'method-b')
m = sub(m,
    "Second, the same machinery extends to proximal variants (Algorithm 3, analyzed under Assumption B "
    "and Theorem 2.10) where each block update adds its own proximal term and may be solved inexactly - "
    "removing the need for exact subproblem solutions and allowing simple closed-form updates in applications.",
    "Second, the same machinery extends to a proximal variant of the consensus algorithm (Algorithm 3, "
    "analyzed under Assumption B and Theorem 2.10) where each block update adds its own proximal term; "
    "and in the sharing section the authors note that a proximal version of Algorithm 4 can drop the "
    "strong-convexity requirement and allow inexact and simple updates for each block variable (that "
    "analysis is not presented in the paper).", 'method-c')
m = sub(m, r"with each $g_k$ merely convex and $\ell$ smooth, and Corollary 3.5 show",
        r"even when each $g_k$ is nonconvex (smooth with Lipschitz gradients, or convex and possibly "
        r"nonsmooth, per Assumption C), and Corollary 3.5 show", 'method-d')
m = sub(m, "the coupling smooth and convex per block (D3)",
        "the coupling smooth with Lipschitz gradient and convex in each block variable (D3)", 'method-e1')
m = sub(m, r"with convex $f$ and nonconvex $g$, showing",
        r"with $f$ convex (possibly nonsmooth) and $g$ possibly nonconvex, showing", 'method-e2')
d['method'] = m

# ---------- report + atomic write ----------
def wc(s): return len(s.split())
print('method words:', wc(d['method']))
print('tldr:', wc(d['tldr']), '| one_liner:', wc(d['one_liner']),
      '| idea_in_5:', wc(d['idea_in_5']), '| toy:', wc(d['toy_example']))
print('wt7.why:', wc(d['walkthrough'][7]['why']), '| ke8.intuition:', wc(ke[8]['intuition']))
leftovers = []
blob = json.dumps(d, ensure_ascii=False)
for bad in ['worst-case', 'first-order', '(1.1)', '(1.2)', '(1.3)', '(3.2)', '(2.17)', '(2.5)',
            '(3.3)', 'merely convex', '4-page', 'semanticscholar', 'negative coefficients']:
    if bad in blob:
        leftovers.append(bad)
print('leftovers:', leftovers)
s = json.dumps(d, indent=2, ensure_ascii=False) + '\n'
fd, tmp = tempfile.mkstemp(dir='data/papers/ml', suffix='.tmp')
with os.fdopen(fd, 'w') as f:
    f.write(s)
os.replace(tmp, P)
print('WROTE', P)