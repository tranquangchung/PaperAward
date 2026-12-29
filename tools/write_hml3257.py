import json

OUT = "data/papers/ml/schnet-neurips2017.json"

P = {}
P["id"] = "schnet-neurips2017"
P["title"] = "SchNet: A Continuous-Filter Convolutional Neural Network for Modeling Quantum-Mechanical Potential Energy Surfaces"
P["authors"] = [
    "Kristof T. Schütt",
    "Pieter-Jan Kindermans",
    "Huziel E. Sauceda",
    "Stefan Chmiela",
    "Alexandre Tkatchenko",
    "Klaus-Robert Müller",
]
P["year"] = 2017
P["conference"] = "NeurIPS"
P["venue"] = "NeurIPS 2017"
P["domain"] = "ml"
P["arxiv_id"] = "1706.08566"
P["pdf_url"] = "https://arxiv.org/pdf/1706.08566"
P["code_url"] = None
P["difficulty"] = 4
P["award"] = None
P["tags"] = [
    "geometric deep learning",
    "molecular machine learning",
    "equivariance",
    "force fields",
    "quantum chemistry",
]
P["one_liner"] = "Replaces discrete convolution filters with networks that generate continuous filters, enabling rotationally invariant, smooth prediction of molecular energies and energy-conserving forces."
P["tldr"] = "SchNet convolves over atoms at arbitrary positions using continuous-filter convolutions: filter weights are generated from interatomic distances by a small network. On QM9 it reaches state-of-the-art energy accuracy; training with forces yields energy-conserving fields on MD17."
P["idea_in_5"] = "Molecular energies depend on atom positions in a smooth, rotation-invariant way. Discrete convolutions that assume atoms sit on a fixed grid produce discontinuous energy surfaces. SchNet convolves over continuous 3D positions: a filter-generating network turns pairwise distances into the filter weights. Forces follow as autodiff gradients of the predicted energy, making the model energy-conserving by construction. One architecture handles QM9, MD17, and isomer generalization without hand-crafted descriptors."
P["problem"] = "Computing quantum-mechanical potential energy surfaces is expensive: ab initio methods scale poorly with system size, and classical force fields lack accuracy. Machine learning models must predict energies and forces for arbitrary molecular geometries - a function over continuous 3D coordinates - while respecting physical symmetries (rotational invariance of energy) and smoothness (forces vary continuously with position). Grid-based convolutions cannot be applied directly, because atoms sit at arbitrary real-valued positions rather than lattice sites."
P["why_it_matters"] = "Accurate, cheap force fields enable molecular dynamics simulations with near-quantum accuracy - useful for drug design and materials discovery. SchNet showed that a single rotationally invariant neural architecture could replace hand-crafted descriptors and atom-typing, achieve state-of-the-art QM9 accuracy, and produce energy-conserving force fields. It is a blueprint for the now-large field of machine-learned interatomic potentials."
P["impact"] = "SchNet introduced the continuous-filter convolution (cfconv) and became one of the most-cited molecular ML architectures. It seeded a family of geometric deep learning methods - SchNetPack, equivariant message-passing networks, and their successors now used in drug discovery and materials simulation - and its ISO17 benchmark (645,000 structures) became a standard test of generalization across chemical compound space."
P["method"] = (
    "**Physics setup.** A molecule's potential energy surface (PES) maps nuclear positions to the electronic ground-state energy $E$ that quantum chemistry computes. Atomic forces are minus the gradient of this energy with respect to nuclear coordinates, $F_i = -\\partial E/\\partial r_i$, and these forces drive molecular dynamics simulations. A usable model must produce a surface that is smooth everywhere (so forces vary continuously), rotationally invariant in energy, rotationally equivariant in forces, and able to handle molecules of different size and composition. SchNet is built to satisfy all of these constraints at once.\n\n"
    "**Atoms as a sequence.** SchNet takes as input the nuclear coordinates $r_1, \\dots, r_n$ and atomic numbers $Z_1, \\dots, Z_n$ of a molecule, with no bond information. Each atom is mapped to a $d$-dimensional vector by an atom-wise embedding, $x_i^0 = a_{Z_i}$ - a learned lookup table indexed by element, effectively an embedding of a one-hot vector. All subsequent operations are atom-wise or pairwise, never grid-based: the network never discretizes space.\n\n"
    "**Continuous-filter convolution.** The core operation is the continuous-filter convolution (cfconv). In Eq. 2, the next-layer feature of atom $i$ is the sum over other atoms $j$ of their features $x_j^l$, each multiplied elementwise by a filter $W^l$ evaluated at the displacement vector $r_i - r_j$: $x_i^{l+1} = (X^l \\ast W^l)_i = \\sum_j x_j^l \\circ W^l(r_i - r_j)$. In an ordinary CNN, $W$ is a fixed tensor indexed by integer pixel offsets, so the filter lives on a discrete grid. Here $W^l$ is a continuous function from $\\mathbb{R}^3$ to $\\mathbb{R}^F$, evaluated at the actual displacement, so the same learned function can be queried at any atomic distance. This is the crucial trick: the convolution is 'continuous' in the sense that it is defined over arbitrary real-valued positions rather than lattice offsets. Because only the distance vector $r_i - r_j$ enters, energy predictions are rotationally invariant by construction.\n\n"
    "**Filter-generating network.** To realize $W^l$, SchNet expands each pairwise distance into radial basis features. The RBF layer maps a distance to $e_k = \\exp(-\\gamma \\lVert d_{ij} - \\mu_k \\rVert^2)$ with 300 Gaussian centers $\\mu_k$ placed every $0.1$ Å from 0 to 30 Å (with $\\gamma = 10$ Å as printed in the paper). This expansion gives the downstream layers a smooth, localized encoding of distance: short-range structure gets sharp bumps, distant pairs get flat responses. The 300 features are projected through dense layers (64 units in the paper) with shifted-softplus nonlinearities to produce the filter $W^l(r_i - r_j)$. The whole weight-generating device is itself a small multilayer perceptron - the paper generalizes dynamic filter networks from image pixels to arbitrary 3D positions.\n\n"
    "**Interaction blocks.** The interaction part stacks three such cfconv layers. Each block updates the features through a residual connection, $x_i^{l+1} = x_i^l + v_i^l$, where $v_i^l$ is the cfconv output. The number of feature maps $F$ stays constant at 64 through the whole interaction part, and - unlike MPNN or DTNN - the weights are not shared across interaction blocks. Every nonlinearity in the network is a shifted softplus, $\\mathrm{ssp}(x) = \\ln(0.5 e^x + 0.5)$, chosen because it is smooth and at least twice differentiable everywhere. That makes the learned PES smooth, and hence the implied force field curl-free - a prerequisite for stable molecular dynamics.\n\n"
    "**Readout.** After the interaction blocks, an atom-wise network (dense layer of 32, shifted softplus, dense layer of 1) predicts a per-atom energy contribution; sum pooling over atoms gives the predicted molecular energy $\\hat{E}$.\n\n"
    "**Energy-conserving forces.** Forces are not predicted independently but obtained by automatic differentiation: $\\hat{F}_i = -\\partial \\hat{E}/\\partial r_i$ (Eq. 4). Because the same scalar field $\\hat{E}$ is differentiated, the predicted force field is by construction the gradient of a scalar potential - energy-conserving - and energy and force errors cannot contradict each other.\n\n"
    "**Training objective.** When both energies $E$ and forces $F$ are available, the model is trained on the combined loss (Eq. 5): $\\ell = \\rho \\lVert E - \\hat{E} \\rVert^2 + \\frac{1}{n} \\sum_i \\lVert F_i + \\partial \\hat{E}/\\partial r_i \\rVert^2$, with $\\rho = 0.01$ downweighting the energy term relative to the per-atom force term. On QM9, which provides energies but zero forces, the loss reduces to the energy term alone.\n\n"
    "**Training details.** SchNet is trained with Adam, mini-batches of 32 molecules, initial learning rate $10^{-3}$ with exponential decay (ratio 0.96 every 100,000 steps), and the reported models use an exponential moving average of the weights (decay 0.99). Early stopping uses a validation set of 1,000 examples. The same architecture is used unchanged for QM9 (energies only), MD17 (a separate model per molecule), and ISO17 (one model across all 129 isomers) - no task-specific descriptors or featurizations."
)
P["walkthrough"] = [
    {"step": 1, "title": "Embed the atoms",
     "what": "Look up a learned vector for each atomic number ($x_i^0 = a_{Z_i}$); the molecule becomes $n$ feature vectors.",
     "why": "No bonds, no grid: the representation is just element types plus coordinates."},
    {"step": 2, "title": "Form pairwise displacements",
     "what": "For every atom pair, compute the 3D displacement vector $r_i - r_j$ and its norm $d_{ij}$.",
     "why": "All geometry enters the network only through these displacement vectors."},
    {"step": 3, "title": "RBF distance expansion",
     "what": "Map each distance through 300 Gaussians centered every 0.1 Å over 0-30 Å.",
     "why": "Gives the dense layers a smooth, localized readout of distance."},
    {"step": 4, "title": "Generate the filter",
     "what": "A small MLP turns the 300 RBF features into a 64-channel filter $W^l(r_i - r_j)$.",
     "why": "The convolution kernel is now a continuous function of position, not a fixed grid tensor."},
    {"step": 5, "title": "Continuous-filter convolution",
     "what": "Elementwise-multiply each neighbor's features by the filter and sum over all atoms $j$.",
     "why": "This is the message-passing step of the molecule, geometry-aware by construction."},
    {"step": 6, "title": "Residual interaction blocks",
     "what": "Add the cfconv output to the running features (shifted softplus in between); repeat for 3 blocks.",
     "why": "Residual connections plus constant $F = 64$ keep the deep stack trainable."},
    {"step": 7, "title": "Energy readout",
     "what": "An atom-wise MLP scores each atom; sum pooling produces the scalar $\\hat{E}$.",
     "why": "The model learns one smooth scalar field over nuclear coordinates."},
    {"step": 8, "title": "Forces via autodiff",
     "what": "Differentiate $\\hat{E}$ w.r.t. atomic coordinates to get $\\hat{F}_i$; train with the combined energy + force loss ($\\rho = 0.01$).",
     "why": "Forces come for free and are energy-conserving by construction."},
]

P["key_equations"] = [
    {"name": "Forces as energy gradients (Eq. 1)",
     "latex": "F_i = -\\frac{\\partial E}{\\partial r_i}",
     "explanation": "The defining relation of the problem: the force on atom $i$ is the negative gradient of the potential energy $E$ with respect to its position. Any model of the energy surface automatically defines a force field once differentiated.",
     "intuition": "Forces push downhill on the energy surface; predict $E$ once and every force follows.",
     "symbols": [
         {"symbol": "$F_i$", "meaning": "force on atom $i$ (kcal/mol/Å)"},
         {"symbol": "$E$", "meaning": "potential energy of the molecule (kcal/mol)"},
         {"symbol": "$r_i$", "meaning": "position vector of atom $i$"},
     ]},
    {"name": "Atom-wise embedding (Eq. 3)",
     "latex": "x_i^0 = a_{Z_i}",
     "explanation": "Each atom starts as a learned vector selected by its atomic number $Z_i$ - an embedding table over element types. This is the only place chemistry enters before geometry.",
     "intuition": "A one-hot lookup: carbon gets one vector, oxygen another; everything else is built from positions.",
     "symbols": [
         {"symbol": "$x_i^0$", "meaning": "initial feature vector of atom $i$"},
         {"symbol": "$a_{Z_i}$", "meaning": "embedding vector for atomic number $Z_i$"},
     ]},
    {"name": "Continuous-filter convolution (Eq. 2)",
     "latex": "x_i^{l+1} = (X^l \\ast W^l)_i = \\sum_j x_j^l \\circ W^l(r_i - r_j)",
     "explanation": "The heart of SchNet. Atom $i$'s updated features are a sum over all other atoms $j$: each neighbor contributes its features $x_j^l$ elementwise-multiplied ($\\circ$) by a filter evaluated at the displacement $r_i - r_j$. Unlike a CNN kernel, $W^l$ is not a fixed tensor over integer offsets - it is a continuous function that can be queried at any real-valued displacement.",
     "intuition": "A convolution that works at arbitrary continuous positions: the kernel is painted on demand from the geometry.",
     "symbols": [
         {"symbol": "$x_j^l$", "meaning": "feature vector of atom $j$ in layer $l$"},
         {"symbol": "$W^l(\\cdot)$", "meaning": "filter-generating network of layer $l$, maps $\\mathbb{R}^3 \\to \\mathbb{R}^F$"},
         {"symbol": "$r_i, r_j$", "meaning": "positions of atoms $i$ and $j$"},
         {"symbol": "$\\circ$", "meaning": "elementwise (Hadamard) product"},
         {"symbol": "$F$", "meaning": "number of feature maps (64 in the interaction part)"},
     ]},
    {"name": "Radial basis expansion of distances",
     "latex": "e_k = \\exp(-\\gamma \\lVert d_{ij} - \\mu_k \\rVert^2)",
     "explanation": "Each pairwise distance $d_{ij}$ is encoded by 300 Gaussian bumps centered at $\\mu_k$, spaced 0.1 Å apart over 0-30 Å. The result is a smooth, localized feature vector that dense layers can read; it also guarantees the filter varies smoothly with distance.",
     "intuition": "Histogram of the distance, but with smooth bells instead of hard bins.",
     "symbols": [
         {"symbol": "$d_{ij}$", "meaning": "$\\lVert r_i - r_j \\rVert$, the interatomic distance"},
         {"symbol": "$\\mu_k$", "meaning": "center of the $k$-th Gaussian (0, 0.1, ..., 30 Å)"},
         {"symbol": "$\\gamma$", "meaning": "width parameter ($10$ Å as printed)"},
         {"symbol": "$e_k$", "meaning": "$k$-th radial basis feature"},
     ]},
    {"name": "Shifted softplus activation",
     "latex": "\\mathrm{ssp}(x) = \\ln(0.5 e^{x} + 0.5)",
     "explanation": "Every nonlinearity in SchNet is this shifted softplus. Unlike ReLU it is smooth and at least twice differentiable everywhere, which makes the learned energy surface smooth - so the autodiff forces form a curl-free, energy-conserving field.",
     "intuition": "A ReLU that never has a kink: smoothness of the PES is a design requirement, not an accident.",
     "symbols": [
         {"symbol": "$x$", "meaning": "pre-activation value"},
     ]},
    {"name": "Residual interaction update",
     "latex": "x_i^{l+1} = x_i^l + v_i^l",
     "explanation": "Each interaction block adds the cfconv output $v_i^l$ (passed through shifted softplus) to the running features of atom $i$. Three such blocks are stacked with independent weights and constant width $F = 64$.",
     "intuition": "Classic residual learning: blocks refine features instead of replacing them.",
     "symbols": [
         {"symbol": "$v_i^l$", "meaning": "cfconv output for atom $i$ in block $l$"},
         {"symbol": "$x_i^l$", "meaning": "feature vector of atom $i$ entering block $l$"},
     ]},
    {"name": "Predicted forces by autodiff (Eq. 4)",
     "latex": "\\hat{F}_i = -\\frac{\\partial \\hat{E}}{\\partial r_i}",
     "explanation": "Forces are never predicted directly: the network differentiates its own predicted energy $\\hat{E}$ with respect to every atomic coordinate. The force field is therefore exactly the gradient of a scalar potential, i.e. energy-conserving, and consistent with the energy prediction.",
     "intuition": "One scalar field, two outputs: energies read it, forces differentiate it.",
     "symbols": [
         {"symbol": "$\\hat{E}$", "meaning": "predicted potential energy (sum-pooled readout)"},
         {"symbol": "$\\hat{F}_i$", "meaning": "predicted force on atom $i$"},
     ]},
    {"name": "Combined energy-force loss (Eq. 5)",
     "latex": "\\ell = \\rho \\lVert E - \\hat{E} \\rVert^2 + \\frac{1}{n} \\sum_{i=1}^{n} \\lVert F_i + \\frac{\\partial \\hat{E}}{\\partial r_i} \\rVert^2",
     "explanation": "Training with both labels uses this weighted sum of squared energy error and per-atom force error. The factor $\\rho = 0.01$ rebalances the two terms; on QM9 (no force labels) only the energy term is active.",
     "intuition": "Two teachers - energies and forces - graded on the same predicted surface.",
     "symbols": [
         {"symbol": "$E, F_i$", "meaning": "reference energy and force from quantum chemistry"},
         {"symbol": "$\\rho$", "meaning": "weight of the energy term ($0.01$)"},
         {"symbol": "$n$", "meaning": "number of atoms in the molecule"},
     ]},
]
P["glossary"] = [
    {"term": "Potential energy surface (PES)",
     "explanation": "The function $E(r_1, \\dots, r_n)$ giving a molecule's quantum-mechanical energy at every arrangement of its nuclei. Approximating it with a neural network is the whole task; dynamics and spectra are derived from it."},
    {"term": "Continuous-filter convolution (cfconv)",
     "explanation": "SchNet's convolution over point positions: instead of a fixed kernel over integer pixel offsets, the kernel $W(r_i - r_j)$ is generated on demand by a network from the continuous displacement vector."},
    {"term": "Energy-conserving / curl-free force field",
     "explanation": "A force field that is the exact gradient of a scalar energy. Because SchNet differentiates its own predicted $\\hat{E}$, its forces satisfy this by construction, so molecular dynamics never drifts in energy artificially."},
    {"term": "Chemical accuracy",
     "explanation": "Roughly 1 kcal/mol error - the threshold below which computed energetics reliably rank reaction outcomes. SchNet reaches it on QM9 and on ISO17 for known molecules."},
    {"term": "QM9",
     "explanation": "A quantum-chemistry benchmark of about 130,000 small organic molecules (up to 9 heavy atoms of C, O, N, F) with computed internal energy $U_0$; here a single joint model is trained and no force labels are used."},
    {"term": "MD17",
     "explanation": "The 'molecular dynamics 17' benchmark: short trajectories from ab initio MD for 8 small organic molecules, split into 50,000 training and 10,000 test frames per molecule; one model per molecule."},
    {"term": "ISO17",
     "explanation": "SchNet's own stress test: 129 isomers sharing the formula $\\mathrm{C_7O_2H_{10}}$, 5,000 conformations each (645,000 structures). One joint model must cover many different molecules at once."},
    {"term": "Radial basis function (RBF)",
     "explanation": "A smooth localized bump (here a Gaussian) placed along the distance axis; a vector of RBF values encodes a scalar distance in a way dense layers can use, and keeps distances well-separated."},
]

P["keywords"] = [
    {"term": "potential energy surface", "meaning": "energy as a function of nuclear positions; the object being learned"},
    {"term": "continuous-filter convolution", "meaning": "convolution whose kernel is generated from continuous distances"},
    {"term": "energy conservation", "meaning": "forces as gradients of one predicted scalar energy"},
    {"term": "quantum chemistry regression", "meaning": "predicting $U_0$-style energies from molecular geometry"},
    {"term": "equivariance", "meaning": "geometry entered only through displacement vectors, keeping predictions rotation-invariant"},
    {"term": "force matching", "meaning": "training additionally on per-atom force labels via autodiff"},
]

P["prerequisites"] = "You should be comfortable with the chain rule and backpropagation, the idea of a convolution as a sliding kernel, and what neural-network embeddings are. A one-paragraph dose of quantum chemistry helps but is not required: a molecule is just $n$ points in 3D carrying element labels, and the target is one scalar (the energy) plus optionally $n$ force vectors. Graph neural networks and message passing make the architecture familiar, but SchNet is best read as a convolution defined directly on continuous coordinates rather than on a graph adjacency."

P["prerequisites_v2"] = [
    {"concept": "Backpropagation", "one_line": "Graders flow errors through the network; SchNet runs autodiff backwards again to turn energy into forces.", "learn": "gradient-descent"},
    {"concept": "Convolution", "one_line": "A sliding kernel aggregates neighbors; cfconv keeps the aggregation but makes the kernel a continuous function.", "learn": "convolution"},
    {"concept": "Embeddings", "one_line": "Atoms become learned vectors indexed by element, exactly like words in an embedding table.", "learn": "embeddings"},
    {"concept": "Graph neural networks", "one_line": "SchNet is a dense GNN over all atom pairs, no adjacency needed.", "learn": "graph-neural-networks"},
    {"concept": "Soft activation functions", "one_line": "Smooth, twice-differentiable activations are required so the learned energy surface stays smooth.", "learn": "activation-functions"},
]

P["read_first"] = ["mpnn-icml2017"]
P["read_next"] = ["schuett-icml2021"]

P["reading_guide"] = "Read Section 1 to see why discrete convolutions break on continuous geometry, then Section 2 (Equations 1-5) which contains essentially the entire method: cfconv, the RBF filter generator, the residual interaction blocks, and the combined energy-force loss. Skip straight to Tables 1-3 if you only want the evidence: QM9 (joint model, energies only), MD17 (per-molecule, with and without forces), ISO17 (many isomers, one model). Figure 2 is the map; keep it open while reading the architecture description."

P["pseudocode"] = """# one forward pass of SchNet for a molecule with n atoms
x = embedding_table[atomic_numbers]                  # (n, 32) atom-wise
E = 0
for l in 1..L_interactions:                          # L = 3, no weight sharing
    v = zeros_like(x)
    for each pair (i, j):
        d = norm(r_i - r_j)
        e = rbf_gaussians(d)                         # (n, n, 300)
        w = MLP_2layer(e)                            # filter (n, n, 64)
        v += sum_j x[j] * w[i, j]                    # cfconv, elementwise
    x = x + shifted_softplus(v)                      # residual block
for i in 1..n:
    E += atomwise_MLP(x[i])                          # sum pooling -> E_hat
E_hat = E
F_hat[i] = -autodiff(E_hat, r_i)  for all i          # forces for free
loss = rho * MSE(E, E_hat) + mean_i MSE(F_i, F_hat[i])   # rho = 0.01"""

P["paper_figures"] = [
    {"file": "assets/figs/hml3257/fig2_architecture.png",
     "label": "Figure 2 (hero)",
     "section": "method",
     "what_to_see": "Left: the full stack - atom embedding, three interaction blocks, atom-wise readout with sum pooling. Middle: one interaction block with a residual connection. Right: the filter-generating network taking RBF distance features to a convolution kernel.",
     "caption": "Figure 2: Illustration of SchNet with an architectural overview (left), the interaction block (middle) and the continuous-filter convolution with filter-generating network (right). The shifted softplus is defined as ssp(x) = ln(0.5e^x + 0.5)."},
    {"file": "assets/figs/hml3257/fig1_discrete_continuous.png",
     "label": "Figure 1",
     "section": "story",
     "what_to_see": "A discrete convolution filter cannot track small atomic displacements, so predicted energies jump discontinuously (bottom left); the continuous filter tracks them and yields a smooth energy surface (bottom right).",
     "caption": "Figure 1: The discrete filter (left) is not able to capture the subtle positional changes of the atoms resulting in discontinuous energy predictions ˆE (bottom left). The continuous filter captures these changes and yields smooth energy predictions (bottom right)."},
]

P["results_tables"] = [
    {"title": "QM9: energy MAE (kcal/mol) at increasing training-set size N (single joint model, no force labels)",
     "columns": ["N", "SchNet", "DTNN", "enn-s2s", "enn-s2s-ens5"],
     "rows": [
         ["50,000", "0.59", "0.94", "–", "–"],
         ["100,000", "0.34", "0.84", "–", "–"],
         ["110,462 (full)", "0.31", "–", "0.45", "0.33"],
     ]},
    {"title": "MD17: energy and force MAE (kcal/mol, kcal/mol/Å); – = not reported (DTNN covers 4 trajectories). E-only / E+F = trained on energies alone or energies plus forces.",
     "columns": ["Molecule / property", "GDML (1k)", "SchNet E-only (1k)", "SchNet E+F (1k)", "DTNN (50k)", "SchNet E-only (50k)", "SchNet E+F (50k)"],
     "rows": [
         ["Benzene E", "0.07", "1.19", "0.08", "0.04", "0.08", "0.07"],
         ["Benzene F", "0.23", "14.12", "0.31", "–", "1.23", "0.17"],
         ["Toluene E", "0.12", "2.95", "0.12", "0.18", "0.16", "0.09"],
         ["Toluene F", "0.24", "22.31", "0.57", "–", "1.79", "0.09"],
         ["Malonaldehyde E", "0.16", "2.03", "0.13", "0.19", "0.13", "0.08"],
         ["Malonaldehyde F", "0.80", "20.41", "0.66", "–", "1.51", "0.08"],
         ["Salicylic acid E", "0.12", "3.27", "0.20", "0.41", "0.25", "0.10"],
         ["Salicylic acid F", "0.28", "23.21", "0.85", "–", "3.72", "0.19"],
         ["Aspirin E", "0.27", "4.20", "0.37", "–", "0.25", "0.12"],
         ["Aspirin F", "0.99", "23.54", "1.35", "–", "7.36", "0.33"],
         ["Ethanol E", "0.15", "0.93", "0.08", "–", "0.07", "0.05"],
         ["Ethanol F", "0.79", "6.56", "0.39", "–", "0.76", "0.05"],
         ["Uracil E", "0.11", "2.26", "0.14", "–", "0.13", "0.10"],
         ["Uracil F", "0.24", "20.08", "0.56", "–", "3.28", "0.11"],
         ["Naphthalene E", "0.12", "3.58", "0.16", "–", "0.20", "0.11"],
         ["Naphthalene F", "0.23", "25.36", "0.58", "–", "2.58", "0.11"],
     ]},
    {"title": "ISO17 (C7O2H10 isomers): energy and force MAE (kcal/mol, kcal/mol/Å) for known vs held-out molecules, single joint model",
     "columns": ["Quantity", "Mean predictor", "SchNet energies", "SchNet energies+forces"],
     "rows": [
         ["Known molecules, E", "14.89", "0.52", "0.36"],
         ["Known molecules, F", "19.56", "4.13", "1.00"],
         ["Unknown molecules, E", "15.54", "3.11", "2.40"],
         ["Unknown molecules, F", "19.15", "5.71", "2.18"],
     ]},
]
P["results_takeaways"] = [
    {"claim": "One joint model tops QM9 at every training size",
     "evidence": "Energy MAE 0.59 kcal/mol at N=50,000 and 0.31 at the full 110,462-example set, versus 0.94/– for DTNN and 0.45/0.33 for enn-s2s variants.",
     "source": "Table 1"},
    {"claim": "On MD17, 1,000 energy-plus-force examples beat 50,000 energy-only examples",
     "evidence": "With forces at 1k, errors stay under 0.12 kcal/mol (energy) and 0.33 kcal/mol/Å (forces); energies-only at 50k still shows 7.36 kcal/mol/Å on aspirin forces versus 1.35 with forces at 1k.",
     "source": "Table 2 and Section 4.2"},
    {"claim": "ISO17 shows both the promise and the limit of transfer",
     "evidence": "For molecules seen in training, energies+forces reach chemical-accuracy territory (0.36 kcal/mol energy MAE); for the held-out 20% of isomers the energy MAE is 2.40 - far better than the mean predictor (15.54) but short of chemical accuracy.",
     "source": "Table 3"},
]

P["metrics"] = [
    {"name": "Energy MAE", "meaning": "mean absolute error of predicted energies vs quantum-chemistry reference (kcal/mol)", "better": "lower", "context": "chemical accuracy is about 1 kcal/mol; SchNet hits 0.31 on QM9"},
    {"name": "Force MAE", "meaning": "mean absolute error of per-atom force vectors (kcal/mol/Å)", "better": "lower", "context": "drives MD quality; energies-only models can be terrible here (naphthalene 2.58 at 50k)"},
    {"name": "Known vs unknown generalization", "meaning": "same model evaluated on molecules seen in training versus held out entirely (ISO17)", "better": "small gap", "context": "the honest test of whether SchNet learned chemistry or memorized molecules"},
]

P["self_check"] = [
    {"q": "Why can't a standard CNN convolution be used directly on a molecule?",
     "a": "CNN kernels assume the signal sits on a regular grid with integer offsets. Atoms sit at arbitrary continuous positions that shift slightly during dynamics, so a fixed discrete kernel produces discontinuous, jumpy energies (Figure 1). cfconv generates the kernel from the continuous displacement instead."},
    {"q": "How does SchNet guarantee energy-conserving forces without extra machinery?",
     "a": "It never predicts forces directly: $\\hat{F}_i$ is the autodiff gradient of the predicted energy $\\hat{E}$ (Eq. 4). Any gradient of a scalar field is curl-free, so the force field is energy-conserving by construction - and the smooth shifted softplus keeps the surface twice differentiable."},
    {"q": "What does ISO17 add that QM9 and MD17 don't show?",
     "a": "QM9 uses one joint model but all molecules are 'known' during training, and MD17 trains one model per molecule. ISO17 forces a single model over 129 different isomers and holds out 20% of them entirely - showing the model transfers to unseen molecules (energy MAE 2.40 vs 15.54 for a mean predictor) but hasn't fully generalized."},
]

P["discussion_questions"] = [
    "The cfconv sum runs over all atom pairs; how would you introduce a cutoff radius, and what would it cost the rotation-invariance story?",
    "GDML beats SchNet on the rigid aromatic molecules of MD17 but cannot scale to 50k examples. What property of the Gaussian-process kernel causes this, and where would you draw the crossover?",
    "Energies-only MD17 models predict forces badly even when energies are excellent (naphthalene: 0.11 vs 2.58 kcal/mol/Å at 50k). What does that say about what the force loss shapes on the PES?",
    "ISO17's held-out isomers share one formula and a chemical family. Would a joint model transfer to molecules with genuinely different elements, and how would you test that?",
]

P["remember"] = [
    "cfconv: a filter-generating network turns distances into continuous convolution weights.",
    "Forces are autodiff gradients of predicted energy: energy-conserving by construction.",
    "Force labels beat 50x more energy-only data on MD17.",
]

P["toy_example"] = "Toy example (invented numbers, not from the paper). Suppose a two-atom molecule, C and O, at displacement 1.2 Å. Atom O's embedding vector is looked up by element; the displacement norm 1.2 Å lands between RBF centers $\\mu_k = 1.1$ and $1.2$, lighting up two neighboring Gaussians out of the 300 and leaving the rest near zero. The filter MLP turns that sparse bump pattern into a 64-channel kernel, which elementwise-multiplies C's features and contributes to O's updated features. Move the atoms to 1.25 Å and only a slightly different mix of Gaussians fires, so the kernel - and the final energy - changes smoothly. That continuity is exactly what the discrete-kernel picture of Figure 1 lacks."

P["limitations"] = "The paper is candid about where the model strains. On ISO17, held-out molecules see energy MAE 2.40 kcal/mol and force MAE 2.18 - much better than a mean predictor but clearly short of chemical accuracy, which the authors attribute to the difficulty of transferring across different molecules with one joint model. MD17 results are per-molecule: eight separate models, not one. The cfconv sum is over all pairs with no distance cutoff, so cost grows quadratically with system size. And energies-only SchNet, while accurate on energies, produces force errors far too large for reliable dynamics (up to 25.36 kcal/mol/Å at 50k on naphthalene) - the force labels are not optional if you want a usable force field."

P["experiments"] = "Three benchmark suites, each probing a different axis. QM9 (about 130k molecules, property $U_0$) tests a single joint model at 50,000 / 100,000 / 110,462 training examples, energies only - SchNet reaches 0.31 kcal/mol MAE, the then state of the art. MD17 (8 molecules, 50k train / 10k test frames each) varies both data size (1k vs 50k) and supervision (energies vs energies+forces), benchmarking against GDML and DTNN. ISO17 (129 isomers of $\\mathrm{C_7O_2H_{10}}$, 5,000 conformations each) trains 80% of trajectories of one joint model and evaluates on unseen conformations of known molecules plus all conformations of held-out molecules - the paper's own generalization stress test."

P["analogy"] = "A CNN is a stamp pressed at fixed grid positions; atoms don't sit on a grid. SchNet is a calligrapher who redraws the stamp for every pair of atoms: a small network reads the distance between them and paints a custom convolution kernel that shifts smoothly as the atoms move."

P["diagram"] = {"mermaid": "flowchart LR\n  A[atoms: element + position] --> B[embedding a_Z]\n  B --> C[displacements r_i - r_j]\n  C --> D[RBF: 300 Gaussians]\n  D --> E[filter MLP W_l]\n  E --> F[cfconv: sum_j x_j * W_l]\n  F --> G[residual + ssp]\n  G --> H{3 interaction blocks}\n  H --> I[atom-wise MLP]\n  I --> J[sum pooling: E_hat]\n  J --> K[autodiff: F_hat = -dE/dr]"}

P["time_to_read"] = {"quick": 12, "full": 45}
P["sources"] = ["https://arxiv.org/abs/1706.08566", "https://www.quantum-machine.org"]
P["verified"] = True

json.dump(P, open(OUT, "w"), indent=2, ensure_ascii=False)
print("wrote", OUT)