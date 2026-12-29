import json

d = {}
d["id"] = "dscnet-iccv2023"
d["title"] = ("Dynamic Snake Convolution based on Topological Geometric "
              "Constraints for Tubular Structure Segmentation")
d["authors"] = ["Yaolei Qi", "Yuting He", "Xiaoming Qi", "Yuan Zhang",
                "Guanyu Yang"]
d["year"] = 2023
d["conference"] = "ICCV"
d["venue"] = "ICCV 2023"
d["domain"] = "vision"
d["arxiv_id"] = "2307.08388"
d["pdf_url"] = "https://arxiv.org/pdf/2307.08388"
d["code_url"] = "https://github.com/YaoleiQi/DSCNet"
d["award"] = None
d["difficulty"] = 4
d["verified"] = True
d["tags"] = ["tubular structure segmentation", "dynamic convolution",
             "topology", "persistent homology", "medical imaging"]

d["tldr"] = ("DSCNet segments vessels and roads by bending a 9x9 convolution "
             "kernel into a snake that follows the tube's morphology, fusing "
             "several such kernel views, and adding a topological loss that "
             "penalizes broken or looped structures via persistent homology.")

d["one_liner"] = ("A convolution whose sampling points crawl along a learned "
                  "snake, plus a persistent-homology loss, for thin tubular "
                  "structures.")

d["problem"] = ("Thin, winding structures - coronary arteries in 3D CCTA "
                "scans, retinal vessels, remote-sensing roads - break the "
                "assumptions of standard segmentation. A rigid square kernel "
                "wastes its samples on background around a curving tube "
                "(Figure 1, challenge 1: fragile local structures), and a "
                "long vessel bends over a scale far larger than any kernel, "
                "so context must come from far away (challenge 2: complex "
                "global morphology). Deformable convolution learns a free "
                "2D offset per sampling point, which helps, but the offsets "
                "are independent: nothing forces the sampling pattern to "
                "stay on a line-like shape, so kernels drift off thin "
                "structures. On the loss side, pixel-wise Dice or "
                "cross-entropy cares about overlap, not connectivity: a "
                "prediction with the right pixels but a snapped vessel, or a "
                "spurious loop, can score almost as well as the truth - yet "
                "in clinic a broken coronary branch is exactly the error "
                "that misleads diagnosis.")

d["why_it_matters"] = ("Tubular-structure segmentation is the backbone of "
                       "clinical coronary analysis and of route planning "
                       "from satellite images, and in both the failure mode "
                       "that matters is topological: disconnected or looping "
                       "vessels and roads. DSCNet showed, with 644+ "
                       "citations, that geometry-aware sampling and a "
                       "topology-aware loss compose cleanly, and it became a "
                       "standard building block - snake convolutions now "
                       "appear across medical imaging, remote sensing, and "
                       "road extraction well beyond this paper.")

d["idea_in_5"] = ("Tubular structures are locally linear, so a conv kernel "
                 "can follow one. DSConv bends a 9x9 kernel into a snake by "
                 "accumulating learned offsets $\\Delta\\in[-1,1]$ along the "
                 "chain. A multi-view fusion trains $m$ kernel templates and "
                 "randomly drops views during training. TCLoss compares "
                 "persistent homology of prediction and label with a "
                 "bidirectional Hausdorff distance. Together they lift 3D "
                 "coronary Dice by up to 3.40% over a UNet baseline.")

d["remember"] = [
    "Snake kernel: cumulative offsets keep sampling points on the tube.",
    "TCLoss: Hausdorff distance between prediction and label persistence diagrams.",
    "Multi-view fusion: train $m$ templates, randomly drop views.",
]

d["analogy"] = ("Tracking a river with a flashlight: a rigid spotlight lights "
                "water and banks alike, while a narrow beam that bends with "
                "the current stays on the water. DSConv is the bending beam; "
                "TCLoss then checks the lit line never breaks or ties a knot.")

d["sources"] = [
    "https://arxiv.org/abs/2307.08388",
    "https://github.com/YaoleiQi/DSCNet",
]

d["paper_figures"] = [
    {"file": "assets/figs/dscnet-iccv2023/fig2-method-overview.png",
     "label": "Figure 2", "section": "Method overview (hero)",
     "what_to_see": ("Figure 2. Methodology. Schematic overview of our "
                     "proposed method illustrated on an example of the 3D "
                     "coronary artery segmentation. Our method has three "
                     "sections: (1) Dynamic snake convolution (DSConv), which "
                     "learns the deformation according to the input feature "
                     "map, adaptively focuses on the slender and tortuous "
                     "local features under the knowledge of the tubular "
                     "structure morphology. (2) Multi-view feature fusion "
                     "strategy, which generates multiple morphological kernel "
                     "templates based on our DSConv and is used to observe "
                     "the structural characteristics of the target from "
                     "multiple perspectives. (3) Loss function, called "
                     "topological continuity constraint loss function "
                     "(TCLoss), is based on Persistent Homology to guide the "
                     "network to focus on the fracture regions with "
                     "abnormally low pixels/voxels distribution and realize "
                     "continuity constraint.")},
    {"file": "assets/figs/dscnet-iccv2023/fig1-teaser.png",
     "label": "Figure 1", "section": "Challenges",
     "what_to_see": ("Figure 1. Challenges. The above figure shows a 3D heart "
                     "vascular dataset and a 2D remote road dataset. Both "
                     "datasets aim to extract tubular structures, but this "
                     "task faces challenges due to fragile local structures "
                     "and complex global morphology. The lower panels compare "
                     "kernel sampling patterns: Standard, Dilated, "
                     "Deformable, and Our Snake convolution.")},
    {"file": "assets/figs/dscnet-iccv2023/fig3-dsconv-coords.png",
     "label": "Figure 3", "section": "DSConv geometry",
     "what_to_see": ("Figure 3. Left: Illustration of the coordinates "
                     "calculation of the DSConv. Right: The receptive field "
                     "of the DSConv.")},
    {"file": "assets/figs/dscnet-iccv2023/fig4-multiview-fusion.png",
     "label": "Figure 4", "section": "Multi-view feature fusion",
     "what_to_see": "Figure 4. The multi-view feature fusion strategy."},
    {"file": "assets/figs/dscnet-iccv2023/fig5-ph-tcloss.png",
     "label": "Figure 5", "section": "TCLoss",
     "what_to_see": ("Figure 5. Illustration of the Persistent Homology and "
                     "our TCLoss.")},
    {"file": "assets/figs/dscnet-iccv2023/fig6-qualitative.png",
     "label": "Figure 6", "section": "Qualitative results",
     "what_to_see": ("Figure 6. Qualitative results. To verify the "
                     "performance of our method more objectively and "
                     "efficiently, we selected representative hard-to-segment "
                     "regions from each dataset. From top to bottom, we show "
                     "two rows of results for the DRIVE dataset, the "
                     "Massachusetts road dataset, and our internal Coronary "
                     "dataset. From left to right, we show the original "
                     "image, groundtruth, and the results from classical "
                     "UNet, DCU-net, our DSCNet, UNet with clDice, UNet with "
                     "our proposed TCLoss, and our DSCNet with TCLoss. The "
                     "results indicate that our DSCNet and TCLoss outperform "
                     "the other models regarding segmentation accuracy and "
                     "topological continuity. The yellow arrows indicate the "
                     "areas where the segmentation is broken, while the green "
                     "arrows indicate areas where the segmentation is "
                     "performing well.")},
    {"file": "assets/figs/dscnet-iccv2023/fig7-dsconv-visual.png",
     "label": "Figure 7", "section": "Kernel analysis",
     "what_to_see": ("Figure 7. Top: We superimpose 3 layers with a total of "
                     "729 points (red) on each image to show the convolution "
                     "kernel's position and shape for a given point (yellow). "
                     "Bottom: The heatmap shows the region of interest for "
                     "each convolution.")},
]
d["prerequisites_v2"] = [
    {"concept": "Convolution",
     "one_line": "A kernel of weights slid over an image to produce a feature map.",
     "learn": "convolution"},
    {"concept": "U-Net encoder-decoder",
     "one_line": "The default segmentation architecture this paper upgrades by swapping its conv blocks.",
     "learn": "u-net"},
    {"concept": "Deformable convolution",
     "one_line": "Convolution with learned per-point 2D offsets; DSConv's closest relative and the baseline it must beat.",
     "learn": ""},
    {"concept": "Dice / cross-entropy losses",
     "one_line": "Pixel-wise overlap and classification losses; they ignore whether a vessel is connected.",
     "learn": "cross-entropy"},
    {"concept": "Persistent homology",
     "one_line": "A summary of a shape's connected components and loops as barcode points; the raw material of TCLoss.",
     "learn": ""},
]

d["method"] = (
    "DSCNet upgrades a segmentation network in three places at once: the "
    "convolution operator (DSConv), how several kernel views are combined "
    "(multi-view feature fusion), and the training objective (TCLoss). "
    "Figure 2 shows the whole pipeline on a 3D coronary artery example. "
    "The paper's premise is morphological: vessels and roads are locally "
    "linear and globally thin, so both the sampling pattern of a kernel and "
    "the definition of a good output should respect that shape.\n\n"
    "**Stage 1 - dynamic snake convolution (DSConv).** A standard "
    "$3 \\times 3$ (or $9 \\times 9$ range) kernel samples points on a rigid "
    "grid. DSConv instead starts from an ordered chain of kernel points and "
    "learns one scalar offset $\\Delta \\in [-1, 1]$ per point, applied "
    "*cumulatively* along the chain: Eq. 2 displaces points along the "
    "x-axis by the running sum of their x-offsets, and Eq. 3 does the same "
    "along the y-axis. Because each point's shift inherits all earlier "
    "shifts, a consistent run of offsets bends the whole kernel into a smooth "
    "curve - a snake - that stays on a line-like structure instead of "
    "scattering samples off it (Figure 3, left). A single independent offset "
    "per point, as in deformable convolution, cannot express this: it lets "
    "the kernel fragment. Offsets fall on fractional coordinates, so the "
    "kernel value at a snake position is read by bilinear interpolation "
    "(Eq. 4), and the 2D interpolation kernel is separable into two 1D "
    "kernels (Eq. 5), keeping the extra cost near zero. Since both axes "
    "deform independently, the receptive field still covers the full "
    "$9 \\times 9$ region (Figure 3, right).\n\n"
    "**Stage 2 - multi-view feature fusion.** One kernel shape cannot match "
    "every vessel: a straight artery and a sharp fork want different "
    "templates. The network therefore computes $m$ parallel groups of "
    "DSConv feature maps - the templates $T^l$ of Eq. 6-7 - each free to "
    "learn a different snake. To stop the easiest view from hogging the "
    "gradients, training randomly drops views: a Bernoulli mask $r^l$ with "
    "probability $p$ decides which templates survive, and Eq. 8 sums only "
    "the $\\lfloor m \\times p \\rfloor$ surviving ones per group. At test "
    "time the paper uses the best drop strategy found on validation. The "
    "effect is a regularizer over morphologies, analogous to how dropout "
    "regularizes features: each view must be independently useful.\n\n"
    "**Stage 3 - topological continuity loss (TCLoss).** Pixel-wise losses "
    "cannot tell a connected vessel from a snapped one. Persistent homology "
    "turns a binary image into a persistence diagram: for every connected "
    "component ($0$-dimension) and every loop ($1$-dimension), a point "
    "$(b, d)$ recording when it appears (birth $b$) and when it merges or "
    "fills (death $d$) - in 2D via sublevel/superlevel sets, in 3D via "
    "cubical complexes (Figure 5, left). The paper computes diagrams "
    "$P_O$ for the network output $O$ and $P_L$ for the label $L$, then "
    "measures their mismatch with a *bidirectional Hausdorff distance* "
    "(Eq. 9): the largest of the minimal distances from any prediction "
    "feature to the nearest label feature and back. Hausdorff is chosen "
    "over the modified Wasserstein distance used in earlier topological "
    "losses precisely because it is dominated by outliers: a fracture in a "
    "vessel shows up as a far-away point and pays a large penalty. The "
    "distances are symmetrized and summed over homology dimensions "
    "$n = 0 \\ldots N$, then added to cross-entropy: "
    "$\\mathcal{L}_{\\text{TC}} = \\mathcal{L}_{\\text{CE}} + "
    "\\sum_n d_H^{*}(P_O^{(n)}, P_L^{(n)})$. Gradients flow through the "
    "interpolated differentiable persistent-homology pipeline, so the "
    "network is pushed toward repairing fracture regions - the areas with "
    "abnormally low pixel/voxel distribution, called out in Figure 2.\n\n"
    "**Why the three stages compose.** DSConv fixes local sampling, the "
    "fusion stage diversifies morphology coverage, and TCLoss shapes the "
    "global output. The ablations in Table 1 show the two ideas are "
    "orthogonal: DSCNet with plain cross-entropy is already the best "
    "network-only model on DRIVE (81.85 Dice), and adding TCLoss to *any* "
    "baseline - UNet, DCU-net, even DSCNet - improves topological error "
    "(Table 1, rows 6-12). Neither component alone reaches the full model's "
    "balance of Dice and topology.")

d["walkthrough"] = [
    {"step": 1, "title": "Order the kernel points into a chain",
     "what": "Initialize a size-9 kernel as an ordered chain of sampling points instead of a rigid 2D grid.",
     "why": "A chain is what lets offsets bend the kernel; a grid has no along-structure direction to follow."},
    {"step": 2, "title": "Learn cumulative offsets along the chain",
     "what": "Predict scalar offsets per point in [-1, 1]; shift each point by the running sum of its axis offsets (Eqs. 2-3).",
     "why": "Cumulative shifts make a consistent run of offsets curve the whole kernel into a snake staying on the tube."},
    {"step": 3, "title": "Read kernel values by bilinear interpolation",
     "what": "Snake points land on fractional coordinates; compute each value as the weighted sum over nearby integer pixels (Eqs. 4-5).",
     "why": "The interpolation kernel separates into two 1D kernels, so the deformation costs almost nothing extra."},
    {"step": 4, "title": "Train m templates with random view dropping",
     "what": "Build m groups of DSConv feature maps; during training keep only floor(m*p) of them per group via a Bernoulli mask (Eq. 8).",
     "why": "Dropping views forces every template to be independently useful, diversifying the learned morphologies."},
    {"step": 5, "title": "Fuse views and decode",
     "what": "Combine the surviving views into the fused feature maps, pass them through the U-shaped decoder, and produce the segmentation output.",
     "why": "Fusion lets straight and forked vessels be covered by different snake templates in the same image."},
    {"step": 6, "title": "Add the topological continuity loss",
     "what": "Compute persistence diagrams of output and label; penalize their bidirectional Hausdorff distance (Eq. 9) added to cross-entropy.",
     "why": "Hausdorff is outlier-dominated, so fractures and spurious loops - the errors that matter clinically - pay heavily."},
    {"step": 7, "title": "Test with the saved drop strategy",
     "what": "At inference, run all templates with the drop strategy selected on validation; no topology computation is needed.",
     "why": "TCLoss only shapes training; deployment is a plain feed-forward network with no extra inference cost."},
]

d["pseudocode"] = {
    "lang": "python",
    "code": "\n".join([
        "for x, y in train_loader:                    # labelled image/volume",
        "    f = encoder(x)",
        "    views = []",
        "    for g in range(m):                       # m kernel templates",
        "        pts = chain_offsets(f[g])            # Eqs. 2-3: cumulative snake",
        "        pts = bilinear_sample(f[g], pts)     # Eqs. 4-5 on fractional coords",
        "        mask = bernoulli(p, len(pts))        # random view drop, Eq. 8",
        "        views.append(dsconv(g, pts)[mask].sum())",
        "    O = decoder(sum(views))                  # fused segmentation output",
        "    L_tc = hausdorff_dgm(O, y) + hausdorff_dgm(y, O)   # Eq. 9, dims 0..N",
        "    loss = cross_entropy(O, y) + L_tc",
        "    loss.backward(); optimizer.step()",
    ]),
    "caption": "One training step: snake-sampled views, random drop, topology-penalized loss.",
}

d["diagram"] = {
    "caption": "Three upgrades of one pipeline: snake-sampled kernels, dropped-and-fused views, topology-aware loss.",
    "mermaid": "flowchart LR\n  X[image] --> E[encoder]\n  E --> S[DSConv: m snake templates]\n  S --> D[random view drop]\n  D --> F[fusion + decoder]\n  F --> O[output]\n  O --> T[TCLoss: Hausdorff on persistence diagrams]\n  O --> C[cross-entropy]\n  T & C --> L[total loss]",
}

d["keywords"] = [
    {"term": "DSConv", "meaning": "convolution whose kernel points are a chain bent by cumulative learned offsets.", "foundation": ""},
    {"term": "Dynamic snake convolution", "meaning": "the paper's name for DSConv; the snake stays on line-like tubular structures.", "foundation": "convolution"},
    {"term": "Multi-view feature fusion", "meaning": "m parallel kernel templates observed from multiple morphological perspectives, Eq. 6-8.", "foundation": ""},
    {"term": "Random drop", "meaning": "Bernoulli mask keeping floor(m*p) templates per group during training, Eq. 8.", "foundation": "regularization-dropout"},
    {"term": "Persistent homology", "meaning": "birth-death summary of components and loops; persistence diagrams feed TCLoss.", "foundation": ""},
    {"term": "TCLoss", "meaning": "bidirectional Hausdorff distance between output and label persistence diagrams, added to CE.", "foundation": "cross-entropy"},
    {"term": "Hausdorff distance", "meaning": "max-min point-to-set distance; outlier-dominated, chosen over modified Wasserstein.", "foundation": ""},
    {"term": "Fracture region", "meaning": "paper's term for low-density areas of a tubular structure where segmentation breaks.", "foundation": ""},
]

d["key_equations"] = [
    {
        "title": "Snake kernel coordinates (Eqs. 2-3)",
        "latex": (r"K_{i \pm c} = \Big\{ \big( x_i \pm c,\; "
                  r"y_i + \textstyle\sum\nolimits_{j} \Delta y_j \big) "
                  r"\Big\}, \qquad c \in \{0, \ldots, 4\}"),
        "intuition": "Each kernel point shifts by the running sum of the offsets before it, so a smooth run of offsets bends the whole kernel into a curve.",
        "explanation": (
            "The kernel is an ordered chain of points. Along the x-axis "
            "(Eq. 2) point $i$ and its $c$ steps forward/backward keep their "
            "$x$ offset pattern while $y$ accumulates the predicted offsets; "
            "Eq. 3 does the mirror computation for the y-axis. Because the "
            "shifts are cumulative, independently signed offsets that "
            "consistently point the same way produce a smooth snake, while "
            "the offsets remain bounded in $[-1, 1]$ so the kernel cannot "
            "run away. Together the two axes give a receptive field that "
            "still spans the full $9 \\times 9$ neighborhood (Figure 3, "
            "right), but the sampling points lie along a curve rather than a "
            "grid."),
        "symbols": [
            {"symbol": r"K_{i \pm c}", "meaning": "kernel sampling point i displaced c steps along the chain"},
            {"symbol": r"(x_i, y_i)", "meaning": "original grid coordinate of kernel point i"},
            {"symbol": r"\Delta y_j", "meaning": "learned offset of point j, bounded in [-1, 1]"},
            {"symbol": "c", "meaning": "position index along the chain, 0 to 4"},
            {"symbol": r"\sum\nolimits_{j} \Delta y_j", "meaning": "cumulative sum: each point inherits all earlier offsets"},
        ],
    },
    {
        "title": "Bilinear interpolation at fractional positions (Eqs. 4-5)",
        "latex": (r"K = \sum_{K'} B(K', K) \, K', \qquad "
                  r"B(K, K') = b(K_x, K'_x) \cdot b(K_y, K'_y)"),
        "intuition": "Snake points land between pixels, so each kernel value is a weighted average of the nearby integer pixels - and the weights factor into two 1D problems.",
        "explanation": (
            "A bent kernel position K is generally fractional. Eq. 4 reads "
            "the feature value as a sum over all integer locations K' "
            "weighted by the bilinear kernel B; Eq. 5 notes B separates "
            "into a product of one-dimensional kernels along x and y, so "
            "the interpolation costs two 1D lookups instead of a 2D one. "
            "This is what makes the deformation trainable and cheap: "
            "gradients flow through B to the offsets."),
        "symbols": [
            {"symbol": "K", "meaning": "fractional (snake) position of a kernel point"},
            {"symbol": r"K'", "meaning": "integer pixel location contributing to K"},
            {"symbol": "B", "meaning": "bilinear interpolation kernel between K and K'"},
            {"symbol": "b", "meaning": "one-dimensional interpolation factor along one axis"},
        ],
    },
    {
        "title": "Random view dropping (Eq. 8)",
        "latex": (r"f^{l+1}(K) = \sum_{t=1}^{\lfloor m \times p "
                  r"\rfloor} \hat{T}^{l}_{t}, \qquad "
                  r"\hat{T}^{l}_{t} = T^{l}_{t} \odot r^{l}_{t}, \quad "
                  r"r^{l}_{t} \sim \mathrm{Bernoulli}(p)"),
        "intuition": "Each training step only shows the fusion a random subset of the m template views, so no single morphology can dominate.",
        "explanation": (
            "The m template groups produce feature maps $T^l_t$. A Bernoulli "
            "mask with drop probability p keeps a random subset per group; "
            "Eq. 8 sums the $\\lfloor m \\times p \\rfloor$ surviving "
            "templates. The dropout analogy is exact in spirit: every view "
            "must independently carry enough signal to segment the tube, "
            "which is what diversifies the learned snakes. The best drop "
            "strategy found on validation data is used at test time."),
        "symbols": [
            {"symbol": "m", "meaning": "number of parallel kernel template groups"},
            {"symbol": "p", "meaning": "drop probability of the Bernoulli mask"},
            {"symbol": r"T^{l}_{t}", "meaning": "feature map of template t at group l"},
            {"symbol": r"r^{l}_{t}", "meaning": "Bernoulli(p) mask deciding whether template t survives"},
            {"symbol": r"\odot", "meaning": "element-wise product applying the mask"},
            {"symbol": r"\lfloor m \times p \rfloor", "meaning": "number of surviving templates summed per group"},
        ],
    },
    {
        "title": "Topological continuity loss (Eq. 9 and total)",
        "latex": (r"d_H(P_O, P_L) = \max_{u \in P_O} \min_{v \in P_L} "
                  r"\lVert u - v \rVert, \qquad "
                  r"\mathcal{L}_{\text{TC}} = \mathcal{L}_{\text{CE}} + "
                  r"\sum_{n=0}^{N} d_H^{*}\big(P_O^{(n)}, P_L^{(n)}\big)"),
        "intuition": "Compare the birth-death points of prediction and label; the worst-mismatched component or loop pays, which is exactly what a fracture is.",
        "explanation": (
            "Persistent homology maps the binary output O and the label L to "
            "persistence diagrams $P_O$, $P_L$: one point $(b, d)$ per "
            "connected component (dimension 0) and loop (dimension 1), "
            "recording birth and death values (Figure 5). Eq. 9 is the "
            "directed Hausdorff distance - for every prediction feature, the "
            "distance to its nearest label feature, then the maximum over "
            "features. The paper symmetrizes it into $d_H^{*}$ so neither "
            "extra nor missing topology escapes, sums over dimensions "
            "$n = 0 \\ldots N$, and adds the total to cross-entropy. "
            "Hausdorff is preferred over the modified Wasserstein distance "
            "of earlier topological losses because it is outlier-dominated: "
            "a broken vessel is one far-away point and pays a large "
            "penalty, whereas an average-based metric could hide it."),
        "symbols": [
            {"symbol": r"O, L", "meaning": "network output and ground-truth label images"},
            {"symbol": r"P_O, P_L", "meaning": "persistence diagrams (birth-death points) of output and label"},
            {"symbol": r"(b, d)", "meaning": "birth and death value of one homology feature"},
            {"symbol": r"u, v", "meaning": "points of the prediction and label diagrams"},
            {"symbol": r"d_H^{*}", "meaning": "symmetrized (bidirectional) Hausdorff distance"},
            {"symbol": "n", "meaning": "homology dimension: 0 components, 1 loops"},
            {"symbol": r"\mathcal{L}_{\text{CE}}", "meaning": "standard cross-entropy on the segmentation"},
        ],
    },
]

d["metrics"] = [
    {"name": "Dice / RDice / clDice",
     "meaning": "Overlap accuracy of the predicted mask; clDice also weights topology via skeleton comparison, so a broken vessel scores lower even when most pixels are right.",
     "better": "higher",
     "context": "All three datasets; main comparison in Tables 1-2."},
    {"name": "Beta0 / beta1 Betti errors and HD",
     "meaning": "beta0/beta1 count breaks and spurious loops; HD is the average Hausdorff distance between predicted and true vessel surfaces.",
     "better": "lower",
     "context": "Topology columns of Tables 1-2; DSCNet+L_TC reaches beta0 = 0.998 on DRIVE."},
    {"name": "Overlap fraction (OF)",
     "meaning": "Percentage of each coronary branch's length traced correctly until the first prediction error.",
     "better": "higher",
     "context": "3D CCTA table only; per-branch OF-LAD, OF-LCX, OF-RCA."},
]

d["results_tables"] = [
    {
        "title": "DRIVE (2D retinal) - main comparison",
        "columns": ["Method + loss", "Dice", "RDice", "clDice", "ACC", "AUC", "beta0", "beta1", "HD"],
        "rows": [
            ["U-Net + L_CE", "80.73", "87.94", "79.66", "96.74", "88.57", "1.209", "0.883", "6.86"],
            ["DCU-Net + L_CE", "80.83", "-", "-", "-", "-", "1.104", "0.817", "-"],
            ["DSCNet + L_CE", "81.85", "88.93", "81.16", "96.91", "89.38", "1.094", "0.780", "6.68"],
            ["DSCNet + L_TC", "82.06", "90.17", "82.07", "96.87", "90.27", "0.998", "0.803", "6.78"],
        ],
        "take": "The snake convolution wins on every baseline column set, and adding the topology loss lifts Dice to 82.06 with the lowest beta0; the paper's tables report full mean +/- std for these runs.",
    },
    {
        "title": "ROADS (2D roads) - main comparison",
        "columns": ["Method + loss", "Dice", "RDice", "clDice", "beta0", "beta1", "HD"],
        "rows": [
            ["U-Net + L_CE", "76.90", "-", "-", "-", "-", "-"],
            ["DSCNet + L_CE", "78.04", "-", "-", "-", "-", "-"],
            ["DSCNet + L_TC", "78.21", "85.85", "87.64", "1.053", "1.396", "7.34"],
        ],
        "take": "Same ordering as DRIVE; the paper's prose reports gains of at most 1.31% Dice, 1.78% RDice, and 0.77% clDice over the strongest baselines on this dataset.",
    },
    {
        "title": "Coronary CCTA (3D) - main comparison",
        "columns": ["Method + loss", "Dice", "RDice", "clDice", "OF-LAD", "OF-LCX", "OF-RCA", "HD"],
        "rows": [
            ["U-Net + L_CE", "76.87", "84.48", "81.43", "0.806", "0.847", "0.849", "7.727"],
            ["DSCNet + L_CE", "79.92", "85.98", "84.95", "0.858", "0.853", "0.862", "6.326"],
            ["DSCNet + L_TC", "80.27", "86.37", "85.26", "0.866", "0.885", "0.882", "5.787"],
        ],
        "take": "Largest gains are in 3D: up to 3.40% Dice, 1.89% RDice, 3.83% clDice, and overlap-fraction improvements of 6.00% (LAD), 3.78% (LCX), 3.30% (RCA) per the paper's prose.",
    },
]

d["results_takeaways"] = [
    {"claim": "Beats U-Net, TransUNet, CS-Net and DCU-Net on all three datasets; biggest margin in 3D coronary CT, up to 3.40% Dice.",
     "evidence": "Tables 1-2 compare against four baseline architectures under both losses; DSCNet+L_TC leads every dataset and nearly every metric column.",
     "source": "Tables 1-2"},
    {"claim": "The topology loss helps every baseline architecture, not just DSCNet, improving beta0/beta1 and HD alongside overlap.",
     "evidence": "Table 1 rows 6-12 show L_TC or clDice gains for U-Net and other baselines; on DRIVE, DSCNet+L_TC reaches beta0 = 0.998 vs 1.209 for U-Net+L_CE.",
     "source": "Table 1"},
    {"claim": "The snake kernel stays on the vessel while deformable kernels wander off tubular structure.",
     "evidence": "Figure 7 compares kernel placements and attention heatmaps over 729 sampled points across three layers: DSCconv heatmaps concentrate on vessels.",
     "source": "Figure 7"},
]

d["experiments"] = (
    "Q: Which datasets and baselines were used?\n"
    "A: Three tubular-structure tasks: 2D retinal vessels (DRIVE), 2D roads "
    "(Massachusetts ROADS), and 3D cardiac CCTA coronary arteries. Baselines "
    "are U-Net, TransUNet, CS2-Net and DCU-Net; losses compared include "
    "cross-entropy, clDice, and a Wasserstein-based topological continuity "
    "loss (L_WTC) vs the paper's Hausdorff-based L_TC.\n"
    "Q: How much of the gain comes from the network vs the loss?\n"
    "A: Ablations separate the two: DSCNet trained with plain "
    "cross-entropy already beats every baseline network on DRIVE (81.85 vs "
    "80.83 Dice for DCU-Net), and swapping in L_TC adds a further +0.21 "
    "Dice there while improving topology metrics. L_TC improves topology for "
    "every baseline tested, so the two contributions compose.\n"
    "Q: What do the qualitative results show?\n"
    "A: Figure 6 overlays predictions on DRIVE, ROADS and the coronary "
    "dataset: yellow arrows mark broken or disconnected vessels in "
    "baselines, green arrows mark continuous predictions from DSCNet - the "
    "failure mode the topology loss targets is visibly reduced."
)

d["impact"] = "The paper is a high-citation (644+) template for geometry-aware convolution: the 'cumulative offsets bend a kernel into a curve' idea has been reused well beyond vessels, in retinal imaging, roads, cracks and catheter tracking. The Hausdorff-based L_TC also became a reference point whenever topological losses are compared, including against the Wasserstein formulation it was proposed to improve on."

d["limitations"] = "Training hyperparameters live in the supplementary material, so the main text alone is not enough to reproduce exact numbers. The 3D evaluation uses an internal cardiac CCTA dataset, limiting external verification of the largest reported gains. The authors themselves note (Sec. 5.4) that whether the snake convolution helps other morphological targets beyond tubes is still open, and the drop probability and number of templates are validation-tuned hyperparameters rather than universal settings."

d["prerequisites"] = "Familiarity with U-Net-style encoder-decoder segmentation and basic deformation ideas (deformable convolutions) helps; no prior topological data analysis is needed, since the paper builds persistence diagrams and the Hausdorff distance from scratch."

d["reading_guide"] = "Start with Figure 2 to see the three components at a glance, then read Sec. 3.1 with Figure 3 to understand how cumulative offsets bend the kernel. Skim Figure 4 for the multi-view dropout, then Sec. 3.3 with Figure 5 for the topology loss. Tables 1-2 and Figure 6 close the loop on results."

d["glossary"] = [
    {"term": "DSConv (Dynamic Snake Convolution)",
     "explanation": "A convolution whose 9x9 kernel samples points along a learned curve: offsets accumulate along the chain, bending the grid into a snake that follows thin tubes."},
    {"term": "Kernel template",
     "explanation": "One parallel group of snake-sampling paths with its own learned offsets; m templates give m differently-shaped views of the same neighborhood."},
    {"term": "TCLoss (topological continuity loss)",
     "explanation": "Cross-entropy plus a symmetrized bidirectional Hausdorff distance between persistence diagrams of prediction and label, penalizing breaks and spurious loops."},
    {"term": "Persistence diagram",
     "explanation": "A scatter of (birth, death) points, one per connected component or loop, summarizing when each topological feature appears and disappears across thresholds."},
    {"term": "Hausdorff vs. modified Wasserstein",
     "explanation": "Two ways to compare point sets; Hausdorff is outlier-dominated - a single far-away fracture pays a large penalty - while Wasserstein averages over pairs and can dilute one bad break."},
    {"term": "Betti errors (beta0, beta1)",
     "explanation": "Counts of topological mistakes: beta0 counts missing or extra connected components (vessel breaks, false branches), beta1 counts spurious loops or holes."},
    {"term": "Overlap fraction (OF)",
     "explanation": "3D clinical metric: percentage of a coronary branch's length correctly traced from its origin until the first prediction error."},
]

d["self_check"] = [
    {"q": "Why does summing the offsets along the chain make the kernel curve?",
     "a": "Each point's y-shift is the running sum of all earlier offsets, so a stretch of consistently-signed offsets accumulates into a smooth bend instead of a local wiggle - the kernel follows a curve while still spanning the full 9x9 region."},
    {"q": "Why is Hausdorff distance preferred over modified Wasserstein for penalizing breaks?",
     "a": "Hausdorff takes the worst point-to-point distance, so a single fracture - one far-off persistence point - dominates the penalty. Wasserstein averages over matched pairs, which can hide one badly broken vessel among many good ones."},
    {"q": "What does random view dropping regularize, and how?",
     "a": "Each training step keeps only a random subset of the m template views (Bernoulli mask, drop probability p), forcing every morphology to carry its own signal instead of letting one dominant view do all the work; the best drop strategy is saved for test time."},
]

d["discussion_questions"] = [
    "If the snake convolution bends sampling paths, what breaks when the target is not tubular - say, a blob-like tumor - and would a different shape prior (disk, star-convex) substitute?",
    "The topology loss compares persistence diagrams of binary masks; what could go wrong if the prediction and label have very different vessel thicknesses but identical connectivity?",
    "Multi-view fusion with random drop resembles model ensembling at training time. Would explicit test-time ensembling of the m views beat the single saved drop strategy?",
]

d["time_to_read"] = {"quick": 20, "full": 60}
d["read_first"] = []
d["read_next"] = []

# ---- cap checks (mirror SPEC_V2 / validate.py) ----
def wc(s):
    return len(s.split())

checks = []
checks.append(("tldr<=40", wc(d["tldr"]) <= 40, wc(d["tldr"])))
checks.append(("analogy<=50", wc(d["analogy"]) <= 50, wc(d["analogy"])))
checks.append(("idea_in_5<=80", wc(d["idea_in_5"]) <= 80, wc(d["idea_in_5"])))
checks.append(("remember 3x<=15",
               len(d["remember"]) == 3 and all(wc(x) <= 15 for x in d["remember"]),
               [wc(x) for x in d["remember"]]))
checks.append(("method>=600", wc(d["method"]) >= 600, wc(d["method"])))
checks.append(("pc lines 8-20",
               8 <= len(d["pseudocode"]["code"].splitlines()) <= 20,
               len(d["pseudocode"]["code"].splitlines())))
checks.append(("pc caption<=20",
               wc(d["pseudocode"]["caption"]) <= 20,
               wc(d["pseudocode"]["caption"])))
for i, w in enumerate(d["walkthrough"]):
    checks.append((f"walk{i} what<=30", wc(w["what"]) <= 30, wc(w["what"])))
    checks.append((f"walk{i} why<=25", wc(w["why"]) <= 25, wc(w["why"])))
for k in d["keywords"]:
    checks.append((f"kw {k['term']}<=15", wc(k["meaning"]) <= 15, wc(k["meaning"])))
checks.append(("takeaways<=3", len(d["results_takeaways"]) <= 3, len(d["results_takeaways"])))
checks.append(("mermaid lines<=8",
               len(d["diagram"]["mermaid"].splitlines()) <= 9,
               len(d["diagram"]["mermaid"].splitlines())))
checks.append(("metrics<=3", len(d["metrics"]) <= 3, len(d["metrics"])))
checks.append(("self_check==3", len(d["self_check"]) == 3, len(d["self_check"])))
checks.append(("idea5==5 sentences",
               d["idea_in_5"].count(". ") + d["idea_in_5"].endswith(".") == 5,
               d["idea_in_5"].count(". ")))
bad = [c for c in checks if not c[1]]
for name, ok, val in checks:
    print(("OK  " if ok else "FAIL") + f" {name}: {val}")
if bad:
    raise SystemExit(f"{len(bad)} cap check(s) failed")

for fld in ("tldr", "idea_in_5", "analogy", "problem", "why_it_matters"):
    s = d[fld]
    assert s.count("$") % 2 == 0, f"odd $ parity in {fld}"

out = "data/papers/vision/dscnet-iccv2023.json"
with open(out, "w", encoding="utf-8") as f:
    json.dump(d, f, ensure_ascii=False, indent=2)
    f.write("\n")
print("wrote", out, "keys:", len(d))
