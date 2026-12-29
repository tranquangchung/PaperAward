import json

P = {}
P["id"] = "3dop-neurips2015"
P["title"] = "3D Object Proposals for Accurate Object Class Detection"
P["authors"] = [
    "Xiaozhi Chen", "Kaustav Kundu", "Yukun Zhu", "Andrew Berneshawi",
    "Huimin Ma", "Sanja Fidler", "Raquel Urtasun",
]
P["year"] = 2015
P["conference"] = "NeurIPS"
P["venue"] = "NeurIPS 2015"
P["domain"] = "vision"
P["arxiv_id"] = ""
P["pdf_url"] = "https://papers.nips.cc/paper/5644-3d-object-proposals-for-accurate-object-class-detection.pdf"
P["code_url"] = "http://www.cs.toronto.edu/~3dop"
P["difficulty"] = 3
P["award"] = None
P["tags"] = ["3d object detection", "object proposals", "stereo vision", "autonomous driving", "KITTI", "energy minimization"]

P["one_liner"] = (
    "Stereo point clouds plus an energy encoding free space, occupancy, and class size "
    "priors yield 3D proposals that lift KITTI detection to new records."
)

P["tldr"] = (
    "2D proposal methods starve R-CNN detectors on KITTI: their boxes miss 3D ground "
    "truth. This paper generates class-specific 3D boxes by minimizing an MRF energy "
    "over stereo point clouds, gaining 25% recall over RGB-D baselines and setting new "
    "KITTI records."
)

P["idea_in_5"] = (
    "2D box proposals fail on KITTI because detectors need 3D overlap that flat proposals "
    "rarely achieve. So the paper reasons in 3D: stereo becomes a point cloud, proposals "
    "are 3D boxes. An MRF energy scores boxes by point density inside, free-space "
    "violations, height priors, and ground contrast. Weights come from structured SVM "
    "with 3D IoU loss; pruning makes inference fast. With a Fast R-CNN scorer it sets "
    "KITTI records on all three classes."
)

P["problem"] = (
    "Object detection in the 2014-2015 era had been transformed by proposal-based CNN "
    "detectors: instead of sliding windows over the whole image, one proposes a few "
    "thousand class-agnostic regions and scores only those. On PASCAL VOC this gave "
    "over 20% absolute gains. But the state-of-the-art R-CNN pipeline did not carry "
    "over to the KITTI autonomous-driving benchmark. Two things go wrong there. First, "
    "KITTI images contain many small objects, severe occlusion, high saturation, and "
    "shadows, and KITTI's evaluation demands much higher overlap with the ground-truth "
    "box (70% IoU for cars, versus the looser thresholds common on VOC) before a "
    "detection counts as correct. Second, KITTI's ground truth is 3D: a detected car "
    "must be localized with its 3D bounding box, including orientation, from a stereo "
    "rig. The proposal methods of the day - Selective Search, BING, EdgeBoxes, MCG - "
    "group 2D superpixels by intensity and texture, so they have no notion of depth, "
    "and the one depth-aware baseline, MCG-D, still fuses depth into 2D region "
    "grouping. The result is low achievable recall: even the best 2D or RGB-D proposals "
    "leave many ground-truth objects un-covered at any practical proposal budget, which "
    "caps the recall of any detector built on top of them. The paper's goal is therefore "
    "a proposal generator that works natively in 3D: given a stereo image pair, output "
    "a diverse set of 3D bounding boxes (position, azimuth, class) that tightly cover "
    "the objects a self-driving car must see, cheaply enough to run per image."
)

P["why_it_matters"] = (
    "This paper is a landmark moment for 3D object detection: it showed that once "
    "proposals live in 3D and exploit the geometry of the scene (free space from "
    "stereo rays, the ground plane, per-class size priors), both proposal recall and "
    "end-to-end detection quality jump far beyond what appearance-only 2D methods can "
    "reach. Its numbers set then-records on all three KITTI classes (93.04 / 81.78 / "
    "78.39 AP easy) and its AOS results stood as the best published for years. The "
    "recipe - cheap hand-designed 3D potentials scored with integral accumulators, "
    "learned class weights via structured SVM, then a CNN scorer on top - directly "
    "shaped the LiDAR/stereo 3D detection literature: frustum-based and proposal-based "
    "3D detectors of the late 2010s all assume 3D reasoning about scene geometry, and "
    "the paper's observation that detection failures on KITTI were proposal-recall "
    "failures is still the standard diagnostic. It is also one of the first works to "
    "push orientation-aware 3D detection (AOS) as a first-class task, matching what a "
    "driving planner actually needs: not just where an object is, but which way it "
    "faces."
)

P["impact"] = (
    "Cited nearly a thousand times, the paper established 3D proposals as a standard "
    "component of autonomous-driving perception and helped move the field from 2D "
    "detection benchmarks to 3D ones. The KITTI leaderboard it topped (Car AP 93.04 "
    "easy, AOS 91.44) held strong for the following years, and its structured-SVM "
    "energy formulation is a canonical example of combining hand-crafted geometric "
    "potentials with learned weights. The authors' follow-up work (3D VP, Regionlets "
    "lineage) and the broader 'reason in the sensor's native space' philosophy - "
    "point clouds for LiDAR, voxels for stereo - trace back to this paper's argument "
    "that 2D appearance proposals are the wrong abstraction for driving scenes."
)

# --- PART 2: method, walkthrough ---

P["method"] = (
    "The paper's method, 3D Object Proposals (3DOP), turns a stereo pair into a set of "
    "class-specific 3D bounding boxes by minimizing an energy over a large candidate set. "
    "A box is a 6-vector $y = (x, y, z, \\theta, c, t)$: a 3D center, an azimuth angle "
    "$\\theta$, a class $c$ (Car, Pedestrian, Cyclist), and a per-class size-template "
    "index $t$ learned from the training data, so each class carries a small discrete set "
    "of plausible box dimensions. The scene is represented as a voxelized stereo point "
    "cloud at 0.2 m resolution. For every candidate box the method evaluates four "
    "hand-designed potentials, each cheap enough to compute in constant time using "
    "3D integral accumulators built once per scene:\n"
    "(1) Point-cloud density $\\phi_{pcd}$: the fraction of voxels inside the box that "
    "are actually occupied by a measured point, $\\sum_{p \\in \\Omega(y)} S(p) / "
    "|\\Omega(y)|$, where $S(p)=1$ marks an occupied voxel. A box full of real surface "
    "points scores high.\n"
    "(2) Free-space violation $\\phi_{fs}$: rays from the two cameras are traced through "
    "the voxel grid; a voxel the camera can see through is free space, $F(p)=1$. The "
    "potential $\\sum_{p \\in \\Omega(y)} (1 - F(p)) / |\\Omega(y)|$ penalizes boxes that "
    "swallow empty air in front of an object - exactly the failure mode of 2D proposals, "
    "whose boxes extend along the line of sight into whatever is behind or in front.\n"
    "(3) Height prior $\\phi_{ht}$: objects stand on the ground at class-typical heights. "
    "For each occupied voxel the paper computes $d_p$, its height below the local ground "
    "plane, and defines $H_c(p) = \\exp(-\\tfrac{1}{2}((d_p - \\mu_{c,ht})/\\sigma_{c,ht})^2)$ "
    "if $S(p)=1$ and 0 otherwise, where $\\mu_{c,ht}, \\sigma_{c,ht}$ are per-class mean "
    "and std estimated by maximum likelihood from training boxes. The potential averages "
    "$H_c$ inside the box, rewarding boxes whose vertical extent matches how tall class "
    "$c$ really is.\n"
    "(4) Height contrast $\\phi_{ht-contr}$: the ground around an object should be lower "
    "than the object. Comparing the box's height prior with that of an enlarged box "
    "$y^+$ (extended 0.6 m per face), $\\phi_{ht-contr} = \\phi_{ht}(x,y) / (\\phi_{ht}(x,y) "
    "- \\phi_{ht}(x,y^+))$ captures this separation.\n"
    "The total energy is a weighted sum, $E(x,y) = w^T_{c,pcd}\\phi_{pcd} + w^T_{c,fs}"
    "\\phi_{fs} + w^T_{c,ht}\\phi_{ht} + w^T_{c,ht\\text{-}contr}\\phi_{ht\\text{-}contr}$, "
    "with weights that depend on the class. The weights are learned with a structured SVM "
    "whose task loss is the 3D intersection-over-union of the predicted box with the "
    "ground truth - the exact quantity KITTI measures - solved with a parallel cutting "
    "plane algorithm. Inference carves a sparse grid of candidate boxes that overlap the "
    "point cloud, places them on the road plane estimated per image (superpixel "
    "segmentation, a road classifier, and RANSAC), and, beyond 20 m where road-plane "
    "estimates get noisy, samples box centers at $y_{road} \\pm \\sigma_{road}$. The top-"
    "scoring boxes are extracted greedily: sort candidates by energy, take the best, "
    "suppress overlapping neighbors (NMS), repeat until the budget (e.g. 2000 proposals) "
    "is filled. All four potentials run in $O(1)$ per box thanks to integral accumulators, "
    "so 2000 proposals cost about 1.2 s per image on a single CPU core.\n"
    "Finally the proposals feed a detector. The paper plugs them into Fast R-CNN: each "
    "3D box is projected into the image, the region is CNN-encoded, and a branch predicts "
    "the 3D box plus orientation with a smooth-L1 loss. Crucially it adds a context "
    "branch: the image region of a 1.5x-enlarged box is encoded alongside the proposal "
    "itself, because whether a blob is a car depends on what surrounds it. The network is "
    "an OxfordNet-style VGG backbone initialized on ImageNet, with the context branch "
    "copied from the original R-CNN context model, and fine-tuned end-to-end on the KITTI "
    "train split (7,481 images; the val split of 7,518 uses different video sequences). "
    "Proposal quality is measured with oracle recall: a ground-truth box counts as found "
    "if some proposal exceeds 0.7 IoU (Car) or 0.5 (Pedestrian, Cyclist) in 3D. Because "
    "every candidate box is scored with the same constant-time machinery, the pipeline "
    "can afford to enumerate a far denser set of candidates than appearance-based "
    "methods, and that coverage - not a smarter scorer - is where the large recall "
    "gains come from."
)

P["walkthrough"] = [
    {"step": 1, "title": "Stereo to point cloud",
     "what": "Rectify the stereo pair, match pixels, and triangulate a 3D point cloud; voxelize at 0.2 m.",
     "why": "Everything downstream is 3D geometry, not appearance."},
    {"step": 2, "title": "Build integral accumulators",
     "what": "Precompute occupancy, free-space, and height maps plus 3D integral images over the scene.",
     "why": "Makes any box score constant-time instead of proportional to its voxels."},
    {"step": 3, "title": "Learn class templates and weights",
     "what": "Fit per-class size templates t, height-prior Gaussians (mu, sigma), and SSVM weights on 3D IoU loss.",
     "why": "Each class needs its own notion of plausible size and height."},
    {"step": 4, "title": "Carve candidate boxes",
     "what": "Enumerate a sparse grid of 3D boxes that overlap measured points, on the estimated road plane.",
     "why": "Boxes must touch real geometry; empty-space enumeration would explode."},
    {"step": 5, "title": "Score with the energy",
     "what": "Evaluate the four potentials and weighted sum for every candidate in O(1) each.",
     "why": "Density rewards real surfaces; free space and height priors kill 2D-style fakes."},
    {"step": 6, "title": "Greedy selection with NMS",
     "what": "Sort by energy, keep the best, suppress overlapping boxes, repeat until budget filled.",
     "why": "Produces a diverse 2000-proposal set in 1.2 s per image."},
    {"step": 7, "title": "Fast R-CNN scoring",
     "what": "Project boxes to image, encode each region plus a 1.5x context region, regress 3D box and orientation.",
     "why": "Geometry proposes; appearance decides which proposals truly contain objects."},
    {"step": 8, "title": "Evaluate oracle recall and AP",
     "what": "Count ground truths covered at 3D IoU 0.7/0.5, then run KITTI's AP and AOS protocols on the test set.",
     "why": "Separates proposal quality from detector quality, as the paper argues they must be."},
]

# --- PART 3: key_equations, glossary, keywords ---

P["key_equations"] = [
    {
        "name": "Total energy of a 3D box",
        "latex": "E(x, y) = w^T_{c,pcd}\\phi_{pcd}(x, y) + w^T_{c,fs}\\phi_{fs}(x, y) + w^T_{c,ht}\\phi_{ht}(x, y) + w^T_{c,ht\\text{-}contr}\\phi_{ht\\text{-}contr}(x, y)",
        "explanation": "The score of a candidate box: a weighted sum of four geometric potentials. The weight vector depends on the object class c, so cars and pedestrians are judged by differently tuned combinations of the same features. The best box for an image is the candidate minimizing E.",
        "intuition": "A box is plausible when it holds real points, avoids visible empty air, matches the class's typical height, and stands out from the ground.",
        "symbols": [
            {"symbol": "$y = (x, y, z, \\theta, c, t)$", "meaning": "candidate box: center, azimuth, class, size template"},
            {"symbol": "$\\phi_{pcd}, \\phi_{fs}, \\phi_{ht}, \\phi_{ht\\text{-}contr}$", "meaning": "the four potentials: density, free space, height, contrast"},
            {"symbol": "$w_{c,\\cdot}$", "meaning": "class-specific learned weight vector"},
        ],
    },
    {
        "name": "Point-cloud density potential (Eq. 1)",
        "latex": "\\phi_{pcd}(x, y) = \\frac{1}{|\\Omega(y)|} \\sum_{p \\in \\Omega(y)} S(p)",
        "explanation": "The fraction of voxels inside box y that contain a measured stereo point. Occupied voxels have S(p)=1. Boxes hugging real surfaces - the sides and roof of a car - score high; boxes spanning empty space score low.",
        "intuition": "Count how much of the box is actually filled with stuff the cameras saw.",
        "symbols": [
            {"symbol": "$\\Omega(y)$", "meaning": "set of voxels inside box y"},
            {"symbol": "$S(p)$", "meaning": "1 if voxel p is occupied by a point, else 0"},
        ],
    },
    {
        "name": "Free-space violation potential (Eq. 2)",
        "latex": "\\phi_{fs}(x, y) = \\frac{1}{|\\Omega(y)|} \\sum_{p \\in \\Omega(y)} (1 - F(p))",
        "explanation": "Cameras cast rays through the voxel grid; a voxel no camera ray hits is invisible free space, F(p)=1. This potential averages the complement, so boxes containing voxels the cameras could see straight through are penalized. It is the term that separates 3D proposals from 2D ones, whose boxes routinely extend along the viewing ray behind objects.",
        "intuition": "If you can see through it, the box should not swallow it.",
        "symbols": [
            {"symbol": "$F(p)$", "meaning": "1 if voxel p is free space (no camera ray hits it)"},
            {"symbol": "$1 - F(p)$", "meaning": "penalty indicator for visible-empty voxels inside the box"},
        ],
    },
    {
        "name": "Height prior and contrast (Eqs. 3-5)",
        "latex": "H_c(p) = \\begin{cases} \\exp\\!\\left(-\\frac{1}{2}\\left(\\frac{d_p - \\mu_{c,ht}}{\\sigma_{c,ht}}\\right)^{\\!2}\\right) & S(p) = 1 \\\\ 0 & \\text{otherwise} \\end{cases}, \\quad \\phi_{ht\\text{-}contr} = \\frac{\\phi_{ht}(x, y)}{\\phi_{ht}(x, y) - \\phi_{ht}(x, y^+)}",
        "explanation": "Each occupied voxel has a height d_p below the local ground plane. The class-conditional Gaussian in d_p (mean and std fit by maximum likelihood from training boxes) scores how tall the box's contents are for class c. The contrast term compares the box against y^+, the same box enlarged 0.6 m on every face: objects should stand out from the ground around them.",
        "intuition": "Objects are the right height for their class and sit proud of the road.",
        "symbols": [
            {"symbol": "$d_p$", "meaning": "height of voxel p below the ground plane"},
            {"symbol": "$\\mu_{c,ht}, \\sigma_{c,ht}$", "meaning": "per-class mean and std of object height (MLE)"},
            {"symbol": "$y^+$", "meaning": "box y enlarged by 0.6 m per face"},
        ],
    },
]

P["glossary"] = [
    {"term": "3D bounding box", "explanation": "A box in world coordinates defined by center (x, y, z), azimuth angle, and class-specific dimensions; KITTI ground truth and evaluation are 3D."},
    {"term": "Oracle recall", "explanation": "Fraction of ground-truth boxes covered by at least one proposal above an IoU threshold (0.7 for cars, 0.5 for pedestrians/cyclists); measures proposal quality alone, independent of any detector."},
    {"term": "Free space", "explanation": "A voxel no camera ray passes through or hits; visible empty air that a 3D box should not contain."},
    {"term": "Integral accumulator", "explanation": "A prefix-sum structure over the voxel grid that lets a box's occupancy or height statistics be read in constant time regardless of box size."},
    {"term": "Structured SVM (SSVM)", "explanation": "A learning formulation for outputs with complex structure (here, box coordinates); trained with the 3D IoU task loss via a parallel cutting plane solver."},
    {"term": "Size template t", "explanation": "An index into a small discrete set of box dimensions learned per class from training data, turning box size into a discrete choice rather than a continuous regression."},
    {"term": "AOS", "explanation": "Average Orientation Similarity from the KITTI benchmark: AP averaged with orientation prediction quality, rewarding detections that also face the right way."},
    {"term": "NMS", "explanation": "Non-maximum suppression: after picking the lowest-energy candidate, drop overlapping boxes so the proposal set stays diverse."},
]

P["keywords"] = [
    {"term": "3D object proposals", "meaning": "Class-specific 3D boxes covering objects; this paper's core contribution."},
    {"term": "KITTI benchmark", "meaning": "Standard autonomous-driving detection benchmark with 3D boxes and stereo."},
    {"term": "Energy minimization", "meaning": "MRF-style scoring: best proposal is the candidate box minimizing E."},
    {"term": "Stereo point cloud", "meaning": "3D points triangulated from the stereo pair; the method's only geometric input."},
    {"term": "Fast R-CNN", "meaning": "Proposal-scoring detector the 3D boxes are plugged into for end-to-end detection."},
]

# --- PART 4: prerequisites, figures, tables, rest ---

P["prerequisites"] = (
    "You should be comfortable with the basics of computer-vision geometry - camera "
    "models, stereo triangulation, and 3D coordinate frames - and with what an object "
    "detector and an IoU score are. Familiarity with the R-CNN family of detectors "
    "(proposals, CNN features, regression heads) helps a lot, since the detection half "
    "of the paper is Fast R-CNN with a context branch. No deep-learning internals are "
    "needed beyond that; the proposal method itself is classical: voxel grids, "
    "prefix sums, an energy function, and a structured SVM."
)

P["prerequisites_v2"] = [
    {"concept": "Stereo vision", "one_line": "Two cameras triangulate 3D points from pixel correspondences.", "learn": None},
    {"concept": "R-CNN / Fast R-CNN", "one_line": "Detectors that score a few thousand proposed regions with a CNN.", "learn": None},
    {"concept": "IoU", "one_line": "Intersection-over-union: overlap ratio between two boxes.", "learn": None},
    {"concept": "Structured prediction", "one_line": "Learning outputs with complex structure (here box coordinates) against a task loss.", "learn": None},
]

P["read_first"] = ["fast-rcnn-iccv2015"]
P["read_next"] = ["faster-rcnn-neurips2015", "3dssd-cvpr2020"]

P["reading_guide"] = (
    "Read Section 3 (the four potentials) slowly - every symbol is defined once and "
    "used immediately. Skim the SSVM training details in Section 3.4 unless you work on "
    "structured prediction. In the experiments, read the oracle-recall analysis (Figure "
    "2-3) before Table 1: the paper's whole argument is that proposal recall is the "
    "bottleneck for 3D detection."
)

P["pseudocode"] = (
    "INPUT: stereo pair (I_left, I_right), proposal budget N, class c\n"
    "1. points <- triangulate(I_left, I_right); voxelize at 0.2 m\n"
    "2. build integral accumulators for S(p), F(p), height H_c(p)\n"
    "3. road <- estimate_road_plane(points)  # superpixels + classifier + RANSAC\n"
    "4. Y <- carve_candidates(points, road, templates_c)  # boxes overlapping points\n"
    "5. for y in Y: E(y) <- w_c . [phi_pcd, phi_fs, phi_ht, phi_ht_contr](y)  # O(1) each\n"
    "6. proposals <- []\n"
    "7. while |proposals| < N:\n"
    "       y* <- argmin_{y in Y \\ suppressed} E(y)\n"
    "       proposals.append(y*); suppress overlapping boxes (NMS)\n"
    "8. detections <- FastRCNN_score(I_left, proposals)  # + context branch, orientation\n"
    "RETURN detections"
)

P["paper_figures"] = [
    {
        "file": "assets/figs/hml3237/fig1_features.png",
        "label": "Figure 1 (hero)",
        "section": "1 (Introduction)",
        "what_to_see": (
            "Four panels left to right: the original image, the stereo reconstruction, "
            "the depth-based features (purple = free space F from Eq. 2, yellow = "
            "occupancy S from Eq. 1), and the height prior (green = ground plane, red "
            "to blue = distance above ground). You can see how free space carves out the "
            "air in front of objects."
        ),
        "caption": (
            "Figure 1: Features: From left to right: original image, stereo "
            "reconstruction, depth-based features and our prior. In the third image, "
            "purple is free space (F in Eq. (2)) and occupancy is yellow (S in Eq. (1)). "
            "In the prior, the ground plane is green and red to blue indicates distance "
            "to the ground."
        ),
    },
    {
        "file": "assets/figs/hml3237/fig2_recall.png",
        "label": "Figure 2",
        "section": "4 (Experiments)",
        "what_to_see": (
            "Nine recall-vs-number-of-proposals curves (Car/Pedestrian/Cyclist x "
            "Easy/Moderate/Hard). 'Ours' sits far above BING, Selective Search, "
            "EdgeBoxes, MCG, and MCG-D everywhere; ~90% car recall at 1000 proposals."
        ),
        "caption": (
            "Figure 2: Proposal recall: We use 0.7 overlap threshold for Car, and 0.5 "
            "for Pedestrian and Cyclist."
        ),
    },
]

P["results_tables"] = [
    {
        "title": "Proposal recall vs baselines at 500 proposals (Fig. 3, AR %)",
        "columns": ["Method", "Car E/M/H", "Ped E/M/H", "Cyc E/M/H"],
        "rows": [
            ["BING", "12.3 / 7.7 / 7.1", "7.6 / 6.6 / 6.1", "6.2 / 4.1 / 4.4"],
            ["Selective Search", "26.7 / 18.0 / 16.5", "5.4 / 5.1 / 5.0", "7.5 / 6.0 / 6.1"],
            ["EdgeBoxes", "37.5 / 26.5 / 23.0", "9.2 / 7.7 / 6.9", "4.9 / 4.3 / 4.4"],
            ["MCG", "45.1 / 36.1 / 31.3", "15.0 / 13.3 / 12.2", "10.8 / 8.0 / 8.1"],
            ["MCG-D", "49.6 / 38.8 / 32.8", "19.6 / 16.1 / 14.0", "10.8 / 10.2 / 10.7"],
            ["Ours", "65.6 / 58.3 / 57.8", "49.9 / 44.8 / 39.7", "55.2 / 40.8 / 40.8"],
        ],
    },
    {
        "title": "KITTI test-set Average Precision, AP % (Table 1)",
        "columns": ["Method", "Car E/M/H", "Ped E/M/H", "Cyc E/M/H"],
        "rows": [
            ["3DVP", "87.46 / 75.77 / 65.38", "-", "-", "-"],
            ["Regionlets", "84.75 / 76.45 / 59.70", "73.14 / 61.15 / 55.21", "70.41 / 58.72 / 51.83"],
            ["R-CNN (ped)", "-", "61.61 / 50.13 / 44.79", "-"],
            ["Ours", "93.04 / 88.64 / 79.10", "81.78 / 67.47 / 64.70", "78.39 / 68.94 / 61.37"],
        ],
    },
    {
        "title": "KITTI AOS scores, % (Table 2)",
        "columns": ["Method", "Car E/M/H", "Ped E/M/H", "Cyc E/M/H"],
        "rows": [
            ["3DVP", "86.92 / 74.59 / 64.11", "-", "-", "-"],
            ["SubCat (ped)", "-", "44.32 / 34.18 / 30.76", "-"],
            ["Ours", "91.44 / 86.10 / 76.52", "72.94 / 59.80 / 57.03", "70.13 / 58.68 / 52.35"],
        ],
    },
    {
        "title": "Running time per image, seconds (Table 3)",
        "columns": ["Method", "Time (s)"],
        "rows": [
            ["BING", "0.01"],
            ["EdgeBoxes", "1.5"],
            ["Ours", "1.2"],
            ["Selective Search", "15"],
            ["MCG", "100"],
            ["MCG-D", "160"],
        ],
    },
]

P["results_takeaways"] = [
    {"claim": "3D proposals dominate every 2D and RGB-D baseline at equal budget.",
     "evidence": "At 500 proposals the average recall is 58.3% for cars moderate vs 38.8% for the best baseline MCG-D; the paper reports 25% higher recall at 2K proposals than MCG-D.",
     "source": "Figure 3, Section 4"},
    {"claim": "Better proposals translate into new state-of-the-art detection.",
     "evidence": "Ours reaches 93.04 / 88.64 / 79.10 AP (easy/mod/hard) for cars, and the paper reports gains of +12.19, +6.32, +10.22 AP over the best prior methods for cars, pedestrians, cyclists in the moderate setting.",
     "source": "Table 1, Section 4"},
    {"claim": "Orientation-aware detection improves by a wide margin too.",
     "evidence": "AOS of 91.44 (car easy) vs 86.92 for 3DVP - the paper notes ~12% higher on car moderate/hard and more than 20% higher than second best on pedestrians and cyclists.",
     "source": "Table 2, Section 4"},
]

P["metrics"] = [
    {"name": "Oracle recall (AR)", "meaning": "Average recall of ground truths covered by proposals above 3D IoU 0.7 (car) / 0.5 (ped, cyc).", "better": "higher", "context": "Proposal quality alone, at a fixed proposal budget."},
    {"name": "AP", "meaning": "KITTI Average Precision on 3D boxes, split easy/moderate/hard by object size and truncation.", "better": "higher", "context": "End-to-end detection on the KITTI test set."},
    {"name": "AOS", "meaning": "KITTI Average Orientation Similarity: AP combined with orientation accuracy.", "better": "higher", "context": "Detection plus which-way-the-object-faces."},
]

P["self_check"] = [
    {"q": "Why do 2D proposals fail so badly on KITTI cars?",
     "a": "KITTI requires 3D overlap (IoU 0.7) with a 3D ground-truth box. 2D methods group superpixels by appearance, so their boxes extend along the viewing ray into free space and rarely achieve 3D IoU - the free-space potential phi_fs is exactly the term that fixes this."},
    {"q": "How can scoring thousands of candidate boxes take only 1.2 seconds?",
     "a": "The scene is precomputed once into 3D integral accumulators over occupancy, free space, and height; each box's four potentials then read constant-time sums, so the cost scales with candidates, not box size."},
    {"q": "What does the structured SVM actually learn?",
     "a": "The per-class weight vector w_c that combines the four potentials, trained against the 3D IoU task loss (with a parallel cutting plane solver), plus the per-class size templates and height-prior Gaussians estimated from training boxes."},
]

P["discussion_questions"] = [
    "The method needs stereo. How would you port the same energy to monocular or LiDAR input, and which potentials would survive?",
    "Height priors encode 'objects stand on the ground'. Which driving scenarios (parking structures, cargo on trucks) would break that assumption?",
    "Would learning the potentials (e.g. a 3D CNN over voxels) beat four hand-designed ones, and at what inference cost?",
]

P["remember"] = [
    "Reason in 3D: stereo point clouds give proposals that match KITTI's 3D overlap metric.",
    "Four cheap potentials - density, free space, height, contrast - beat appearance-only proposals.",
    "Integral accumulators make every box score constant-time: 2000 proposals in 1.2 s.",
]

P["toy_example"] = (
    "Toy numbers, invented to show the arithmetic, not from the paper: a candidate car "
    "box contains 500 voxels, 400 of them occupied, so phi_pcd = 400/500 = 0.8. Inside "
    "the box, 50 voxels are free space (visible air in front of the car), contributing "
    "phi_fs = 50/500 = 0.1. With toy weights w = (0.6, -0.4, 0.3, 0.1) on (phi_pcd, "
    "phi_fs, phi_ht, phi_ht_contr) and phi_ht = 0.9, phi_ht_contr = 0.5, the energy is "
    "0.6(0.8) - 0.4(0.1) + 0.3(0.9) + 0.1(0.5) = 0.48 - 0.04 + 0.27 + 0.05 = 0.76. A "
    "second box hugging the actual car surface might score 0.55 and win. The point: each "
    "potential is a small average over voxels, and the learned weights decide the "
    "trade-off."
)

P["limitations"] = (
    "The method is built on stereo, so it inherits stereo's weaknesses: no depth where "
    "the scene is textureless or repetitive, and degraded reconstruction at long range - "
    "the paper itself notes road-plane estimates get noisy beyond 20 m and falls back to "
    "sampling box centers around y_road. Detection of small, distant objects remains "
    "hard: even with the improved proposals, hard-difficulty AP is far below easy. The "
    "height and ground-plane priors assume objects rest on a locally flat road, which "
    "can fail for objects on truck beds, slopes, or in parking structures. And because "
    "proposals are class-specific with discrete size templates, an object whose "
    "dimensions fall outside the learned templates for its class is harder to cover. "
    "Finally, the evaluation is on KITTI only; the paper does not test transfer to other "
    "sensors or driving domains."
)

P["experiments"] = (
    "Experiments run on the KITTI Object Detection benchmark: 7,481 training images, "
    "7,518 test images, with the train split cut in half by video sequences to form "
    "train/val so that adjacent frames never straddle the split. Proposal diversity "
    "comes from NMS plus scoring many box configurations per scene region, and the "
    "recall curves rise steeply with budget, so a richer candidate set directly buys "
    "recall. Proposal quality is "
    "measured by oracle recall at 3D IoU thresholds of 0.7 (cars) and 0.5 "
    "(pedestrians, cyclists), compared against BING, Selective Search, EdgeBoxes, MCG, "
    "and the depth-aware MCG-D across easy/moderate/hard difficulty for all three "
    "classes. Detection quality uses KITTI's official AP (Table 1) and AOS (Table 2) "
    "protocols on the test server, against 3DVP, Regionlets, SubCat, and R-CNN variants. "
    "Ablation-style analysis attributes the gain to the potentials: removing free space "
    "or the height prior degrades recall noticeably, and the context branch adds "
    "further AP. Running time is measured per image on a single CPU core (Table 3)."
)

P["analogy"] = (
    "Fitting a cardboard box around an object you can only feel with a laser pointer: "
    "the box must hold the object (dense points inside), not swallow visible empty air "
    "in front of it (free space), match that object type's typical height, and leave "
    "the ground around it lower than inside."
)

P["diagram"] = {
    "mermaid": (
        "flowchart LR\n"
        "  A[ Stereo pair ] --> B[ Point cloud + voxel grids ]\n"
        "  B --> C[ Integral accumulators: occupancy, free space, height ]\n"
        "  C --> D[ Carve candidate 3D boxes on road plane ]\n"
        "  D --> E[ Score with 4 potentials + learned weights ]\n"
        "  E --> F[ Greedy NMS: 2000 proposals, 1.2 s ]\n"
        "  F --> G[ Fast R-CNN + context branch ]\n"
        "  G --> H[ 3D detections + orientation ]"
    )
}

P["time_to_read"] = {"quick": 15, "full": 50}

P["sources"] = [
    "https://papers.nips.cc/paper/5644-3d-object-proposals-for-accurate-object-class-detection.pdf",
    "http://www.cs.toronto.edu/~3dop",
]

P["verified"] = True

OUT = "data/papers/vision/3dop-neurips2015.json"
json.dump(P, open(OUT, "w"), indent=2, ensure_ascii=False)
print("wrote", OUT)