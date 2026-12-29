import json
OUT = "data/papers/vision/nsvf-neurips2020.json"
P = {}
P["id"] = "nsvf-neurips2020"
P["title"] = "Neural Sparse Voxel Fields"
P["authors"] = ["Lingjie Liu", "Jiatao Gu", "Kyaw Zaw Lin", "Tat-Seng Chua", "Christian Theobalt"]
P["year"] = 2020
P["conference"] = "NeurIPS"
P["venue"] = "NeurIPS 2020"
P["domain"] = "vision"
P["arxiv_id"] = "2007.11571"
P["pdf_url"] = "https://arxiv.org/pdf/2007.11571"
P["code_url"] = "https://github.com/facebookresearch/NSVF"
P["difficulty"] = 4
P["award"] = None
P["tags"] = ["nerf", "neural rendering", "voxel", "novel view synthesis", "octree", "volume rendering"]
P["one_liner"] = "A neural radiance field built from sparse voxels with learned embeddings, so rays sample only occupied space - matching NeRF quality while rendering 10-20x faster."
P["tldr"] = "NSVF swaps NeRF's global MLP for a sparse voxel grid: eight learned corner embeddings per voxel define a local field. Rays sample only hit voxels; empty ones are pruned; the grid refines progressively - beating NeRF's quality, 10-20x faster."
P["idea_in_5"] = "NeRF evaluates a global MLP at uniformly sampled points along every ray, most of them in empty space. NSVF instead stores the scene in sparse voxels, each holding eight learned corner embeddings that define a local neural field. A ray therefore only samples voxels it passes through. Empty voxels are self-pruned while the grid refines progressively, like an octree growing into the scene. The result beats NeRF on four synthetic benchmarks and renders 10-20x faster."
P["problem"] = "NeRF represents a scene as one MLP over 5D inputs (position plus view direction) and renders each ray by integrating along its full length. The network is queried at dozens to hundreds of points per ray, but most of those points sit in empty space where nothing needs to be evaluated. That uniform sampling wastes both training and rendering compute, and the single global MLP has to memorize the entire scene, which slows convergence and hurts quality on complex or multi-object scenes."
P["why_it_matters"] = "Sparse voxels put the network's capacity where the geometry actually is. Rendering skips empty space by construction rather than by approximation, which makes NSVF about 10-20x faster than NeRF at comparable or better quality, with a compact model (about 16 MB including the MLP). The same structure supports editing by moving voxels, multi-scene training with shared MLPs, and dynamic scenes via a frame-conditioned hypernetwork."
P["impact"] = "NSVF is one of the first hybrid explicit-implicit scene representations and a direct ancestor of later voxel- and grid-based accelerators such as Plenoxels and instant-ngp. Its voxel-bounded field formulation, self-pruning, and progressive octree training became a standard recipe for making NeRF-style rendering practical on real, large-scale captures."
P["method"] = (
    "**The representation: sparse voxels with learned embeddings.** NeRF models a scene with a single MLP that maps a 3D point and a view direction to density $\\sigma$ and color $\\mathbf{c}$, and is queried everywhere along each ray. NSVF keeps that input-output behavior but changes what stores the field. The scene is enclosed by a set of sparse bounding voxels $\\mathcal{V} = \\{V^1, \\dots, V^K\\}$, and each voxel $V^i$ carries eight learnable feature vectors $e^i_g(p^*_1), \\dots, e^i_g(p^*_8) \\in \\mathbb{R}^d$, one at each of its corners (32 dimensions at the first stage). The field inside a voxel is an MLP with parameters shared across all voxels: $F_\\theta(p, \\mathbf{v}) = F^i_\\theta(g^i(p), \\mathbf{v})$ if $p \\in V^i$, where $g^i(p) = \\zeta(\\chi(e^i_g(p^*_1), \\dots, e^i_g(p^*_8)))$ - trilinear interpolation $\\chi$ of the eight corner embeddings, followed by positional encoding $\\zeta$. Points outside every voxel simply have no field, so the network is never called in empty space. The formulation subsumes NeRF as a special case: if the embeddings are set to the coordinates themselves, $g^i(p)$ reduces to the positional encoding of $p$, recovering a global MLP field; with identity embeddings and identity networks it recovers explicit voxel storage as in Neural Volumes."
    "\n\n**Sampling: ray-voxel intersection and early termination.** For each camera ray, NSVF computes which voxels the ray intersects (ray vs. axis-aligned bounding-box tests) and samples points only inside those hit voxels, at spacing $\\tau = l/8$ where $l$ is the current voxel edge length. Each sample's feature is obtained by the same trilinear interpolation plus positional encoding, evaluated by the shared MLP. Samples are alpha-composited front-to-back: each contributes $T_i (1 - \\exp(-\\sigma_i \\delta_i))\\, \\mathbf{c}_i$, where $T_i$ is the remaining transmittance. After every sample the algorithm checks the accumulated transmittance $A$: once $A < \\epsilon$ with $\\epsilon = 0.01$, the ray terminates early, because whatever lies behind an essentially opaque surface cannot change the pixel. This gives NSVF its sampling advantage over uniform ray marching - the Figure 1 comparison shows uniform sampling marching through empty space, importance sampling still needing a coarse pre-pass, and sparse-voxel sampling landing directly on occupied regions. A learned per-pixel background opacity $A_{bg}$, regularized toward a beta distribution, supplies the color behind everything: the final pixel adds $T \\cdot A_{bg} \\cdot \\mathbf{c}_{bg}$."
    "\n\n**Training: loss, self-pruning, and progressive refinement.** Everything is differentiable, so NSVF trains end-to-end from posed images with the loss $L = \\sum_{(p_0,\\mathbf{v}) \\in \\mathcal{R}} \\lVert C(p_0, \\mathbf{v}) - C^*(p_0, \\mathbf{v}) \\rVert_2^2 + \\lambda\\, \\Omega(A(p_0, \\mathbf{v}))$, a photometric term over a batch of rays plus the beta-distribution background regularizer from Neural Volumes. Two mechanisms keep the grid sparse and adaptive. Self-pruning: every 2500 steps, each voxel is probed at $G = 163$ uniformly sampled points; if the minimum transmittance over the probes, $\\min_j \\exp(-\\sigma(g^i(p^j)))$, exceeds $\\gamma = 0.5$, the voxel is empty enough that the whole voxel and its embeddings are deleted. Progressive training: the initial grid uses edge length $l \\approx \\sqrt[3]{V/1000}$ over the scene's bounding box (about 1000 voxels); after each stage the surviving voxels are subdivided into eight children, halving both $l$ and $\\tau$, with the new vertices' features initialized by trilinear interpolation of the parent's corners - so model capacity grows into detail. Synthetic scenes use 4 stages and real scenes 3, with refinement at 5k, 25k, and 75k steps. Training runs 100-150k iterations with Adam (learning rate 0.001, linear decay), batches of 4 images with 2048 rays each, on a 32 GB V100."
    "\n\n**Scaling to multi-scene and dynamic settings.** For multiple scenes or objects, NSVF shares one MLP but keeps separate voxel embeddings per object; a NeRF baseline needs a hypernetwork to compete and still loses clearly (average PSNR 30.68 vs. 25.71 on the multi-scene benchmark). For the dynamic Maria sequence, a grid of voxels is initialized once over the bounding box of all frames and shared across frames, while a hypernetwork conditioned on the frame index generates the per-frame field - reaching 38.92 PSNR against NeRF's 34.19. Because geometry lives in voxels, scenes can also be edited directly: duplicating or moving voxels composes new scenes, and zooming re-voxelizes a region at finer scale. The full model is compact - about 16 MB including roughly 2 MB for the MLPs, depending on whether 10k or 100k voxels are used."
)
P["walkthrough"] = [
    {"step": 1, "title": "Initialize a coarse voxel grid",
     "what": "Enclose the scene in a bounding box of volume $V$; set voxel edge $l \\approx \\sqrt[3]{V/1000}$, giving roughly 1000 voxels.",
     "why": "A tiny starting grid is cheap to train and already captures coarse geometry."},
    {"step": 2, "title": "Attach eight embeddings per voxel",
     "what": "Store a 32-dim learnable vector at each of the 8 corners of every voxel; these are the only per-voxel parameters.",
     "why": "Corner embeddings let one shared MLP encode region-specific geometry, materials, and color."},
    {"step": 3, "title": "Evaluate points via interpolation",
     "what": "For a point $p$, trilinearly interpolate the 8 corner embeddings, apply positional encoding $\\zeta$, and feed the result with view direction $\\mathbf{v}$ to the shared MLP.",
     "why": "The MLP never sees raw coordinates, so it learns scene structure instead of memorizing positions."},
    {"step": 4, "title": "Intersect rays with voxels",
     "what": "For each ray, compute which voxel bounding boxes it hits; sample points only inside those voxels, spaced $\\tau = l/8$ apart.",
     "why": "Empty space is never queried - this is where the speedup over uniform ray marching comes from."},
    {"step": 5, "title": "Composite with a learned background",
     "what": "Alpha-composite samples front-to-back; finally add $T \\cdot A_{bg} \\cdot \\mathbf{c}_{bg}$ using a learned per-pixel background opacity.",
     "why": "Pixels not covered by geometry still need a color; the regularized $A_{bg}$ supplies it."},
    {"step": 6, "title": "Terminate rays early",
     "what": "After each sample, if accumulated transmittance $A < \\epsilon$ with $\\epsilon = 0.01$, stop marching this ray.",
     "why": "Behind an opaque surface the remaining samples cannot change the pixel, so they are wasted work."},
    {"step": 7, "title": "Train with photometric loss",
     "what": "Minimize $\\lVert C - C^* \\rVert_2^2$ over ray batches plus the beta-distribution regularizer $\\lambda\\,\\Omega(A)$; Adam, lr 0.001, 100-150k iterations.",
     "why": "No 3D supervision is needed - only posed images drive the whole representation."},
    {"step": 8, "title": "Self-prune empty voxels",
     "what": "Every 2500 steps, probe each voxel at $G = 163$ points; delete it if $\\min_j \\exp(-\\sigma(g^i(p^j))) > \\gamma = 0.5$.",
     "why": "Voxels that never occlude anything are pure overhead; pruning keeps the grid sparse."},
    {"step": 9, "title": "Progressively refine the octree",
     "what": "At 5k/25k/75k steps, subdivide surviving voxels into 8 children (halve $l$ and $\\tau$); new corner features start from interpolated parent values.",
     "why": "Capacity grows where geometry demands it - 4 stages for synthetic, 3 for real scenes."},
]
P["key_equations"] = [
    {"name": "Volume rendering integral",
     "latex": "C(\\mathbf{r}) = \\int_{t_n}^{t_f} T(t)\\, \\sigma(\\mathbf{r}(t))\\, \\mathbf{c}(\\mathbf{r}(t), \\mathbf{d})\\, dt, \\quad T(t) = \\exp\\Big(-\\int_{t_n}^{t} \\sigma(\\mathbf{r}(s))\\, ds\\Big)",
     "explanation": "The pixel color is the integral of density-weighted color along the ray, attenuated by transmittance $T(t)$ - the probability of having reached $t$ without hitting anything. NSVF inherits this model from NeRF; the contributions of the paper are what $\\sigma$ and $\\mathbf{c}$ are computed from and where samples are taken.",
     "intuition": "Every point on the ray contributes its color weighted by how much light survives to reach it.",
     "symbols": [
         {"symbol": "$\\mathbf{r}$", "meaning": "camera ray, parametrized by distance $t$"},
         {"symbol": "$\\sigma$", "meaning": "volume density (opacity per unit length) at a point"},
         {"symbol": "$\\mathbf{c}$", "meaning": "emitted color, depending on point and view direction"},
         {"symbol": "$T(t)$", "meaning": "transmittance - fraction of light reaching distance $t$"},
         {"symbol": "$t_n, t_f$", "meaning": "near and far bounds of the ray segment"},
     ]},
    {"name": "Discrete accumulation with early termination and background",
     "latex": "\\hat{C} = \\sum_{i=1}^{N} T_i \\big(1 - \\exp(-\\sigma_i \\delta_i)\\big)\\, \\mathbf{c}_i \\;+\\; T_{N+1}\\, A_{bg}\\, \\mathbf{c}_{bg}",
     "explanation": "The rendered pixel sums front-to-back alpha compositing over the $N$ sampled points (spacing $\\delta_i$). The ray stops as soon as accumulated transmittance $A < \\epsilon = 0.01$; anything behind that surface is invisible, so sampling ends. Uncovered rays fall back to the learned per-pixel background opacity $A_{bg}$ times a background color.",
     "intuition": "Opaque surfaces hide everything behind them, so the ray can stop the moment it hits one.",
     "symbols": [
         {"symbol": "$\\alpha_i = 1 - \\exp(-\\sigma_i \\delta_i)$", "meaning": "opacity of the $i$-th sample interval"},
         {"symbol": "$T_i$", "meaning": "transmittance entering sample $i$"},
         {"symbol": "$\\delta_i$", "meaning": "distance between consecutive samples (spacing $\\tau = l/8$)"},
         {"symbol": "$A_{bg}, \\mathbf{c}_{bg}$", "meaning": "learned background opacity and color"},
         {"symbol": "$\\epsilon$", "meaning": "early-termination threshold, 0.01"},
     ]},
    {"name": "Voxel-bounded implicit field",
     "latex": "F_\\theta(p, \\mathbf{v}) = F^i_\\theta\\big(g^i(p), \\mathbf{v}\\big) \\quad \\text{if } p \\in V^i",
     "explanation": "The scene field is only defined inside the sparse voxel set $\\mathcal{V} = \\{V^1, \\dots, V^K\\}$. Each voxel-boundary map $F^i_\\theta$ shares one set of MLP parameters $\\theta$, so total model size does not grow with the number of voxels - only the embeddings do. Points outside all voxels are simply never evaluated.",
     "intuition": "One small network serves the whole scene; each voxel supplies the local context it reads.",
     "symbols": [
         {"symbol": "$p$", "meaning": "3D query point"},
         {"symbol": "$\\mathbf{v}$", "meaning": "ray/view direction"},
         {"symbol": "$V^i$", "meaning": "the $i$-th sparse voxel"},
         {"symbol": "$F^i_\\theta$", "meaning": "MLP mapping feature plus direction to $(\\mathbf{c}, \\sigma)$"},
         {"symbol": "$\\theta$", "meaning": "shared MLP parameters (~2 MB for the whole model)"},
     ]},
    {"name": "Voxel feature via corner embeddings",
     "latex": "g^i(p) = \\zeta\\big(\\chi(e^i_g(p^*_1), \\dots, e^i_g(p^*_8))\\big)",
     "explanation": "The MLP input at point $p$ is not its coordinate but a feature aggregated from the voxel's eight corner embeddings $e^i_g(p^*_k) \\in \\mathbb{R}^d$ (32-dim at stage 1), combined by trilinear interpolation $\\chi$ and expanded by positional encoding $\\zeta$. Setting embeddings equal to coordinates recovers NeRF; this is why the paper calls NeRF a special case of NSVF.",
     "intuition": "Each voxel is a tiny learned sketch of its region; a point reads a smooth blend of its eight corners.",
     "symbols": [
         {"symbol": "$p^*_1, \\dots, p^*_8$", "meaning": "the eight corner vertices of voxel $V^i$"},
         {"symbol": "$e^i_g(p^*_k)$", "meaning": "learnable embedding at corner $k$ of voxel $i$"},
         {"symbol": "$\\chi$", "meaning": "trilinear interpolation over the eight corners"},
         {"symbol": "$\\zeta$", "meaning": "positional encoding (sinusoidal, as in NeRF)"},
     ]},
    {"name": "Training loss",
     "latex": "L = \\sum_{(p_0, \\mathbf{v}) \\in \\mathcal{R}} \\lVert C(p_0, \\mathbf{v}) - C^*(p_0, \\mathbf{v}) \\rVert_2^2 + \\lambda\\, \\Omega\\big(A(p_0, \\mathbf{v})\\big)",
     "explanation": "End-to-end photometric supervision: rendered color $C$ vs. ground-truth $C^*$ over a batch of rays $\\mathcal{R}$, plus $\\Omega$, the beta-distribution regularizer on background opacity $A$ borrowed from Neural Volumes. It keeps the background model well-posed where rays see no geometry. On ScanNet an extra depth term $L_{depth} = \\sum |Z - Z^*|_1$ is added when depth is available.",
     "intuition": "Match the pixels; let gradients sculpt embeddings, prune empty voxels, and grow the octree.",
     "symbols": [
         {"symbol": "$\\mathcal{R}$", "meaning": "batch of sampled rays (4 images x 2048 rays per batch)"},
         {"symbol": "$C^*$", "meaning": "ground-truth pixel color"},
         {"symbol": "$\\Omega$", "meaning": "beta-distribution regularizer on background opacity"},
         {"symbol": "$\\lambda$", "meaning": "weight of the background regularizer"},
     ]},
    {"name": "Self-pruning rule",
     "latex": "\\text{prune } V^i \\quad \\text{if} \\quad \\min_{j=1, \\dots, G} \\exp\\big(-\\sigma(g^i(p^j))\\big) > \\gamma",
     "explanation": "Every 2500 steps, each voxel is probed at $G = 163$ uniformly sampled points $p^j$. The term $\\exp(-\\sigma)$ is transmittance; if even the most opaque probe still lets more than $\\gamma = 0.5$ of light through, the voxel blocks nothing and is deleted along with its embeddings. Pruning uses only the model's own density predictions - hence 'self'-pruning.",
     "intuition": "If light passes through every probe point mostly unblocked, the voxel is empty - remove it.",
     "symbols": [
         {"symbol": "$G$", "meaning": "number of probe points per voxel (163)"},
         {"symbol": "$p^j$", "meaning": "$j$-th uniformly sampled probe inside $V^i$"},
         {"symbol": "$\\exp(-\\sigma)$", "meaning": "transmittance of a probe point"},
         {"symbol": "$\\gamma$", "meaning": "pruning threshold on min transmittance (0.5)"},
     ]},
]
P["glossary"] = [
    {"term": "Voxel-bounded implicit field",
     "explanation": "A neural field (MLP) that is only defined inside one voxel of a sparse grid, fed by that voxel's corner embeddings instead of raw coordinates. All voxels share one set of MLP weights, so adding voxels costs only embeddings."},
    {"term": "Sparse voxel grid / octree",
     "explanation": "A 3D grid that keeps only voxels near scene content. NSVF grows it like an octree: start with ~1000 coarse voxels, subdivide survivors into 8 children at each stage, delete empty ones."},
    {"term": "Self-pruning",
     "explanation": "Periodic deletion of voxels whose density predictions show they block nothing: if transmittance $\\exp(-\\sigma)$ exceeds $\\gamma = 0.5$ at all 163 probe points, the voxel is removed using only the model's own outputs."},
    {"term": "Progressive training",
     "explanation": "Training in stages: after each stage, voxel edge $l$ and sample spacing $\\tau$ are halved and every surviving voxel is subdivided, so resolution and model capacity grow where the scene needs detail."},
    {"term": "Early termination",
     "explanation": "Stopping a ray's sampling once accumulated transmittance $A$ drops below $\\epsilon = 0.01$ - behind an opaque surface, further samples cannot change the rendered pixel."},
    {"term": "Background opacity $A_{bg}$",
     "explanation": "A learned per-pixel value, regularized toward a beta distribution, giving the color seen where no geometry accumulates - rendered as $T \\cdot A_{bg} \\cdot \\mathbf{c}_{bg}$."},
]
P["keywords"] = [
    {"term": "neural sparse voxel fields", "meaning": "hybrid representation: sparse voxels + shared neural field"},
    {"term": "voxel embeddings", "meaning": "learned corner features replacing raw coordinates as MLP input"},
    {"term": "importance sampling", "meaning": "concentrating samples where content is; NSVF gets this for free from voxels"},
    {"term": "self-pruning", "meaning": "deleting voxels the model's own density says are empty"},
    {"term": "progressive training", "meaning": "staged octree subdivision that grows resolution and capacity"},
    {"term": "early termination", "meaning": "stopping rays once accumulated opacity exceeds a threshold"},
]
P["prerequisites"] = "You should be comfortable with NeRF-style volume rendering - density, transmittance, and alpha compositing along a ray - since NSVF keeps the rendering model and changes only where samples come from. Familiarity with MLPs, gradient descent, and the idea of positional encoding helps; trilinear interpolation and octrees are used but explained in the text. No knowledge of classical graphics pipelines is required."
P["prerequisites_v2"] = [
    {"concept": "Volume rendering", "one_line": "Pixel color is an integral of density-weighted color along a ray, attenuated by transmittance.", "learn": None},
    {"concept": "MLPs and gradient descent", "one_line": "NSVF's field is one shared MLP trained end-to-end from images by backpropagation.", "learn": "gradient-descent"},
    {"concept": "Embeddings", "one_line": "Voxel corners store learned vectors, like table lookups, instead of raw coordinates.", "learn": "embeddings"},
    {"concept": "Positional encoding", "one_line": "Sinusoidal features let the MLP represent high-frequency detail; NSVF applies them to interpolated voxel features.", "learn": None},
    {"concept": "Octrees", "one_line": "A tree that subdivides space recursively - NSVF's grid grows and prunes exactly like one.", "learn": None},
]
P["read_first"] = ["nerf-eccv2020"]
P["read_next"] = ["plenoxels-cvpr2022", "instant-ngp-siggraph2022", "mipnerf-iccv2021"]
P["reading_guide"] = "Read Section 1 first for the sampling argument - Figure 1 is the whole pitch. Section 3 is the method: 3.1 defines the voxel-bounded field (Equations 3-4), 3.2 the rendering with early termination, 3.3 self-pruning and progressive training (Equation 6). Table 1 is the main evidence (four synthetic benchmarks); Figure 7's ablation shows why embeddings and positional encoding both matter. Skim Section 4.3 for multi-scene and dynamic results (Tables 2 and 8) if you care about scaling beyond single objects."
P["pseudocode"] = """```
# render one ray r through the current NSVF stage (voxel edge l, spacing tau = l/8)
C = 0                          # accumulated color
T = 1                          # remaining transmittance
for each voxel V hit by ray r:               # via ray vs. AABB intersection
    for each sample point p in the hit segment, spaced tau apart:
        e = trilinear_interp(8 corner embeddings of V, p)
        sigma, c = shared_MLP(positional_encoding(e), view_dir)
        alpha = 1 - exp(-sigma * delta)      # delta = sample spacing
        C = C + T * alpha * c
        T = T * (1 - alpha)
        if T <= 0.01: break                  # early termination, epsilon = 0.01
C = C + T * A_bg * c_bg                      # learned per-pixel background

# every 2500 training steps: self-pruning pass
for each voxel V:
    probe G = 163 uniform points p_j in V
    if min_j exp(-sigma(field(p_j))) > 0.5: delete V   # gamma = 0.5

# stage boundaries (e.g. steps 5k / 25k / 75k): progressive refinement
subdivide every surviving voxel into 8 children    # l, tau halved
new corner embeddings = trilinear interp of parent's corners
```"""
P["paper_figures"] = [
    {"file": "assets/figs/hml3286/fig1_sampling.png", "label": "Figure 1", "section": "idea",
     "what_to_see": "Three sampling strategies side by side: (a) NeRF-style uniform sampling marches through empty space; (b) importance sampling needs a coarse first pass and still lands some samples in voids; (c) NSVF's sparse-voxel sampling places points only inside voxels that contain geometry.",
     "caption": "Figure 1: Illustrations of (a) uniform sampling; (b) importance sampling based on the results in (a); (c) the proposed sampling approach based on sparse voxels."},
    {"file": "assets/figs/hml3286/fig2_pruning.png", "label": "Figure 2", "section": "method",
     "what_to_see": "The training lifecycle: a coarse grid starts around the scene, empty voxels get deleted by self-pruning as densities sharpen, and surviving voxels are subdivided into finer children - the grid morphs into an octree hugging the geometry.",
     "caption": "Figure 2: Illustration of self-pruning and progressive training"},
    {"file": "assets/figs/hml3286/fig3_qualitative.png", "label": "Figure 3", "section": "story",
     "what_to_see": "Test-view comparisons on single-scene datasets: rows are SRN, NV, NeRF, NSVF, and ground truth. SRN and NV show blur and floaters, NeRF is close but softer, and NSVF is visually closest to ground truth - the wineholder and family closeups make the difference obvious.",
     "caption": "Figure 3: Comparisons on test views for scenes from the single-scene datasets. For wineholder and family, closeups are shown for clearer visual comparison."},
]
P["results_tables"] = [
    {"title": "Single-scene datasets: test-view quality (PSNR / SSIM / LPIPS). NSVF0 = NSVF without early termination. NeRF's Tanks and Temples row from the paper's Table 1.",
     "columns": ["Method", "Synthetic-NeRF", "Synthetic-NSVF", "BlendedMVS", "Tanks and Temples"],
     "rows": [
         ["SRN", "22.26 / 0.846 / 0.170", "24.33 / 0.882 / 0.141", "20.51 / 0.770 / 0.294", "24.10 / 0.847 / 0.251"],
         ["NV", "26.05 / 0.893 / 0.160", "25.83 / 0.892 / 0.124", "23.03 / 0.793 / 0.243", "23.70 / 0.834 / 0.260"],
         ["NeRF", "31.01 / 0.947 / 0.081", "30.81 / 0.952 / 0.043", "24.15 / 0.828 / 0.192", "25.78 / 0.864 / 0.198"],
         ["NSVF0 (no early term.)", "31.75 / 0.954 / 0.048", "35.18 / 0.979 / 0.015", "26.89 / 0.898 / 0.114", "28.48 / 0.901 / 0.155"],
         ["NSVF", "31.74 / 0.953 / 0.047", "35.13 / 0.979 / 0.015", "26.90 / 0.898 / 0.113", "28.40 / 0.900 / 0.153"],
     ]},
    {"title": "Multi-scene benchmark: average over 8 Synthetic-NeRF objects plus wineholder and train, one shared MLP with per-object voxel embeddings. NeRF baseline uses a hypernetwork; – = not applicable.",
     "columns": ["Method", "PSNR", "SSIM", "LPIPS"],
     "rows": [
         ["NeRF (hypernetwork)", "25.71", "0.891", "0.175"],
         ["NSVF (shared MLP)", "30.68", "0.947", "0.043"],
     ]},
    {"title": "Representation ablation on wineholder: positional encoding (POS) and voxel embeddings (EMB) each matter, and jointly they matter more.",
     "columns": ["Variant", "PSNR", "SSIM", "LPIPS"],
     "rows": [
         ["NSVF (full)", "32.04", "0.965", "0.020"],
         ["w/o positional encoding", "30.89", "0.954", "0.043"],
         ["w/o voxel embeddings", "27.02", "0.931", "0.077"],
         ["w/o both", "24.47", "0.906", "0.118"],
     ]},
    {"title": "ScanNet (one room): reconstruction error RMSE in meters plus image quality (PSNR / SSIM / LPIPS). 'w/ depth' initializes voxels from scanned points and adds a depth loss. NV failed to converge here, so no row.",
     "columns": ["Method", "RMSE", "PSNR", "SSIM", "LPIPS"],
     "rows": [
         ["SRN", "14.764", "18.25", "0.592", "0.586"],
         ["NeRF", "0.681", "22.99", "0.620", "0.369"],
         ["NSVF w/o depth", "0.210", "25.07", "0.668", "0.315"],
         ["NSVF w/ depth", "0.079", "25.48", "0.688", "0.301"],
     ]},
    {"title": "Maria dynamic sequence (200 frames): shared initial voxel grid over all frames + hypernetwork conditioned on frame index.",
     "columns": ["Method", "PSNR", "SSIM", "LPIPS"],
     "rows": [
         ["SRN", "29.12", "0.969", "0.036"],
         ["NV", "33.86", "0.979", "0.027"],
         ["NeRF", "34.19", "0.980", "0.026"],
         ["NSVF", "38.92", "0.991", "0.010"],
     ]},
]
P["results_takeaways"] = [
    {"claim": "Sparse voxels beat NeRF on all four single-scene benchmarks, at equal or better quality with far fewer wasted samples",
     "evidence": "NSVF reaches 31.74 / 35.13 / 26.90 / 28.40 PSNR on Synthetic-NeRF, Synthetic-NSVF, BlendedMVS, and Tanks and Temples vs. NeRF's 31.01 / 30.81 / 24.15 / 25.78; the biggest gap is on Synthetic-NSVF (+4.3 dB) and LPIPS drops from 0.043 to 0.015 there.",
     "source": "Table 1"},
    {"claim": "Both representation ingredients are needed, and early termination is nearly free",
     "evidence": "Removing positional encoding drops wineholder PSNR from 32.04 to 30.89 and removing voxel embeddings to 27.02 (both: 24.47). Disabling early termination (NSVF0) changes scores by at most 0.05 PSNR while saving samples.",
     "source": "Figure 7 table and Table 1 (NSVF0 vs NSVF)"},
    {"claim": "The advantage carries to real and dynamic scenes",
     "evidence": "On ScanNet, NSVF cuts NeRF's geometry RMSE from 0.681 to 0.210 without depth (0.079 with depth initialization) and raises PSNR from 22.99 to 25.48; on the Maria sequence it reaches 38.92 PSNR vs. NeRF's 34.19 with a frame-conditioned hypernetwork.",
     "source": "Table 8"},
]
P["metrics"] = [
    {"name": "PSNR", "meaning": "peak signal-to-noise ratio of rendered vs. ground-truth views (dB)", "better": "higher", "context": "main quality number; NSVF leads every benchmark, e.g. 35.13 vs 30.81 on Synthetic-NSVF"},
    {"name": "LPIPS", "meaning": "perceptual distance in deep-feature space; lower means visually closer", "better": "lower", "context": "NSVF's LPIPS is 2-3x lower than NeRF's on synthetic scenes (0.015 vs 0.043 on Synthetic-NSVF)"},
    {"name": "RMSE", "meaning": "geometry error in meters against reconstructed depth (ScanNet)", "better": "lower", "context": "0.210 for NSVF without depth vs 0.681 for NeRF; 0.079 with depth initialization"},
]
P["self_check"] = [
    {"q": "Why does uniform sampling waste computation in scenes like the ones in Figure 1?",
     "a": "A uniform ray spends most of its samples in empty space: density predictions there are near zero, so the samples contribute nothing to the pixel color yet still cost MLP evaluations. Sparse voxels exist only near geometry, so almost every sample lands where density is non-negligible."},
    {"q": "How does self-pruning decide a voxel is empty, and what role do the 163 probe points and threshold 0.5 play?",
     "a": "Every 2500 steps, each voxel is probed at $G = 163$ uniformly distributed points. If the minimum transmittance $\\exp(-\\sigma)$ over those points exceeds $\\gamma = 0.5$, a ray would lose less than half its light even crossing the densest part of the voxel, so the voxel is deleted. Using the minimum over probes is conservative: a voxel survives if any probed point blocks enough light."},
    {"q": "How does NSVF reduce to the original NeRF as a special case?",
     "a": "If each voxel's corner embeddings all equal the world position of the voxel corner ($e_g^i(p^*) = p^*$) and the MLP applies positional encoding to the interpolated input, the field becomes a function of position alone - NeRF's representation - while the sparse grid still prunes empty space."},
]
P["discussion_questions"] = [
    "Self-pruning deletes voxels based on the model's current density predictions. What happens if the model is wrong early - does a voxel pruned at step 2500 ever get a chance to be re-created, and does progressive subdivision compensate for it?",
    "Multi-scene training needs one embedding table per object even though the MLP is shared. Where is the memory going, and how does that compare with a hypernetwork approach in which one network generates parameters per object?",
    "The paper reports 10-20x training speedups over NeRF. Which part of the pipeline do you think dominates the remaining compute now - sampling, MLP forward passes, or the ray-voxel intersection bookkeeping - and what would you profile first?",
    "ScanNet runs needed depth sensors to initialize voxels and a depth loss. Is a sparse-voxel grid fundamentally harder to bootstrap from poses alone than a coordinate MLP, or is this an artifact of the training schedule?",
]
P["remember"] = [
    "Empty space costs nothing: sample only inside occupied voxels.",
    "Eight corner embeddings per voxel, trilinearly interpolated, feed one shared MLP.",
    "Prune voxels whose transmittance stays high at every probe point.",
]
P["toy_example"] = "Toy example (invented numbers, not from the paper). Suppose one ray passes through a single occupied voxel and hits a sample with density $\\sigma = 2.0$ at segment length $\\delta = 0.5$. Then $\\alpha = 1 - e^{-\\sigma\\delta} = 1 - e^{-1} \\approx 0.63$: about 63% of the light reaching this sample is absorbed. With a predicted color $\\mathbf{c} = (0.8, 0.4, 0.2)$, the sample contributes $0.63 \\cdot (0.8, 0.4, 0.2) = (0.50, 0.25, 0.13)$ to the pixel, and remaining transmittance drops to $T \\approx 0.37$. If the voxel is a thin surface instead, the next sample's $\\alpha$ might push $T$ below $\\epsilon = 0.01$ and the ray stops right there - no samples wasted behind the surface."
P["limitations"] = "The paper is candid about several constraints. Pruning is one-way: once a voxel is deleted it can only be re-created by progressive subdivision at a later stage, so the pruning threshold $\\gamma = 0.5$ and the probe schedule are load-bearing hyperparameters. Multi-scene and dynamic scenes require extra machinery - per-object embedding tables that grow with the number of scenes, or a frame-conditioned hypernetwork for video - so the storage advantage of a single 16MB model applies to single scenes. The ScanNet experiments rely on reconstructed depth to initialize voxels and a depth supervision term; without depth sensors the pipeline is less direct. Training uses 100k-150k iterations on a V100, and quality still depends on the same alpha-compositing assumptions as NeRF: translucency and view-dependent effects outside the model's capacity remain hard."
P["experiments"] = "Evaluation spans eight benchmark groups. Single-scene: Synthetic-NeRF (8 objects), the harder Synthetic-NSVF (8 objects), BlendedMVS (4 real-capture scenes), and Tanks and Temples (5 scenes) - Table 1. A multi-scene benchmark trains one shared MLP over all Synthetic-NeRF objects plus wineholder and train with per-object voxel embeddings (Table 2). Ablations on wineholder isolate positional encoding and voxel embeddings (Figure 7) and the pruning/progressive schedule (Table 7: one-round 29.77 vs progressive 32.04 PSNR), plus a sensitivity sweep of the early-termination threshold $\\epsilon$ (Table 6: 0.01 gives the best quality/speed trade-off). Real data: one ScanNet room with and without depth initialization, and the 200-frame Maria dynamic sequence (Table 8). Downstream uses shown include voxel editing and composition, zooming to arbitrary detail levels, and multi-scene rendering."
P["analogy"] = "Rendering a building with NeRF is like shining a flashlight through every cubic meter of a block, empty rooms included. NSVF first draws a floor plan of only the occupied rooms, then shines the light room by room - and demolishes any room the blueprints show is empty."
P["diagram"] = {"mermaid": "flowchart LR\n  R[Ray r] --> IX[Ray-voxel intersection]\n  IX --> SMP[Sample points inside hit voxels, spacing tau]\n  SMP --> EMB[Trilinear interp of 8 corner embeddings + positional encoding]\n  EMB --> MLP[Shared MLP: density sigma and color c]\n  MLP --> AC[Alpha composite: C += T * alpha * c]\n  AC --> ET{Transmittance T below eps = 0.01?}\n  ET -- yes --> BG[Add learned background]\n  ET -- no --> SMP\n  BG --> PIX[Pixel color]\n  MLP -.-> PR[Self-pruning every 2500 steps]\n  PR -.-> PR2[Subdivide survivors at stage boundaries]"}
P["time_to_read"] = {"quick": 15, "full": 50}
P["sources"] = ["https://arxiv.org/abs/2007.11571", "https://github.com/facebookresearch/NSVF"]
P["verified"] = True

json.dump(P, open(OUT, "w"), indent=2, ensure_ascii=False)
print("wrote", OUT)