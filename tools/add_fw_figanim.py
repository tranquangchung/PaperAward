import json

P = "data/papers/ml/frank-wolfe-icml2013.json"
d = json.load(open(P))
assert d.get("figure_anim") is None or "figure_anim" not in d

d["figure_anim"] = {
    "figure": "assets/figs/frank-wolfe-icml2013/fig1.png",
    "source": "A step of this algorithm is illustrated in the inset figure: At a current position x, the algorithm considers the linearization of the objective function, and moves towards a minimizer of this linear function (taken over the same domain).",
    "steps": [
        {
            "caption": "One Frank-Wolfe step in a single view: a smooth convex objective $f$ (blue bowl) is minimized over a compact convex set $\\mathcal{D}$ (grey cube). Nothing is ever projected onto $\\mathcal{D}$ - every move is a straight-line step toward a vertex of the feasible set.",
            "focus": None,
        },
        {
            "caption": "The blue bowl is the objective $f$; the pink dot at its floor is the current iterate $x$ with value $f(x)$. Convexity makes the bowl curve upward everywhere, which is what guarantees the linear model of the next step never undercuts $f$ along the way.",
            "focus": [0.06, 0.04, 0.90, 0.52],
        },
        {
            "caption": "The brown tilted plane is the linearization: at $x$ the algorithm replaces $f$ by its linear approximation and asks where that linear function is smallest over all of $\\mathcal{D}$. The dotted double arrow labelled $g(x)$ on the left measures how far the linearized objective drops between the current value $f(x)$ and its minimizer - the quantity the duality gap later certifies.",
            "focus": [0.03, 0.28, 0.95, 0.78],
        },
        {
            "caption": "The red sphere $s$ is the linear minimization oracle's answer: the vertex of $\\mathcal{D}$ minimizing $\\langle s, \\nabla f(x) \\rangle$. No projection is computed - the constrained search collapses to picking the corner of the cube that best opposes the gradient.",
            "focus": [0.12, 0.75, 0.83, 1.0],
        },
        {
            "caption": "The green arrow is the step direction $s - x$: the iterate moves $x^{(k+1)} = (1-\\gamma)\\, x^{(k)} + \\gamma s$ toward $s$ with step size $\\gamma \\in [0,1]$. By convexity the new point stays inside $\\mathcal{D}$ automatically, so the whole method is projection-free.",
            "focus": [0.42, 0.76, 0.82, 1.0],
        },
    ],
}
json.dump(d, open(P, "w"), indent=2, ensure_ascii=False)
open(P, "a").write("\n")
print("written")