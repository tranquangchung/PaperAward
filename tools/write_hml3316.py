#!/usr/bin/env python3
"""Generate data/papers/vision/objaverse-xl-neurips2023.json (claim hml3316)."""
import json
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "data", "papers", "vision", "objaverse-xl-neurips2023.json")

P = {}
P["id"] = "objaverse-xl-neurips2023"
P["title"] = "Objaverse-XL: A Universe of 10M+ 3D Objects"
P["authors"] = [
    "Matt Deitke", "Ruoshi Liu", "Matthew Wallingford", "Huong Ngo",
    "Oscar Michel", "Aditya Kusupati", "Alan Fan", "Christian Laforte",
    "Vikram Voleti", "Samir Yitzhak Gadre", "Eli VanderBilt",
    "Aniruddha Kembhavi", "Carl Vondrick", "Georgia Gkioxari",
    "Kiana Ehsani", "Ludwig Schmidt", "Ali Farhadi",
]
P["year"] = 2023
P["conference"] = "NeurIPS"
P["venue"] = "NeurIPS 2023"
P["domain"] = "vision"
P["arxiv_id"] = "2307.05663"
P["pdf_url"] = "https://arxiv.org/pdf/2307.05663"
P["code_url"] = "https://github.com/allenai/objaverse"
P["difficulty"] = 2
P["award"] = None
P["tags"] = [
    "3d", "dataset", "novel-view-synthesis", "neural-rendering",
    "data-curation", "scaling", "diffusion", "multimodal",
]
P["one_liner"] = (
    "A 10.2M-object 3D dataset that scales novel-view-synthesis training by "
    "an order of magnitude, showing synthesis quality keeps improving with "
    "data scale."
)
P["tldr"] = (
    "Objaverse-XL aggregates over 10 million deduplicated 3D objects from "
    "GitHub, Thingiverse, Sketchfab, Polycam, and Smithsonian, exceeding ten "
    "times Objaverse 1.0. Training Zero123-XL and PixelNeRF on the data shows "
    "view synthesis improving steadily with scale."
)
P["idea_in_5"] = (
    "Image models like CLIP rode billions of web images; 3D generation lacks "
    "an equivalent corpus. Objaverse-XL harvests 3D files from GitHub, "
    "Thingiverse, Sketchfab, Polycam, and the Smithsonian. Hash deduplication, "
    "format filtering, and rendering leave 10.2 million diverse, "
    "metadata-rich objects. Each object is rendered from 12 viewpoints and "
    "scored with CLIP for aesthetics and safety. Models trained on it, such "
    "as Zero123-XL and PixelNeRF, improve monotonically with dataset scale."
)
P["problem"] = (
    "Two-dimensional deep learning rode waves of web-scale paired data: CLIP "
    "learned general vision from hundreds of millions of image-text pairs, "
    "and diffusion models learned to generate images from billion-scale "
    "corpora. Three-dimensional generation had no equivalent. The biggest "
    "3D asset collections were ShapeNet, with about 51K CAD models used in "
    "practice across a few synthetic categories, and Objaverse 1.0, with "
    "800K models scraped from a single platform. Neither approaches the "
    "diversity or size of image corpora, and 3D generative models trained on "
    "them struggle on everyday objects, styles, and categories that the "
    "training data barely covers."
)
P["why_it_matters"] = (
    "It is the first 3D corpus an order of magnitude larger than anything "
    "before it, and it turns 'data scale' into an experimentally measured "
    "lever for 3D generation: the paper shows novel-view synthesis quality "
    "rising steadily as training data grows from thousands to millions of "
    "objects. The dataset, the harvesting pipeline, and the metadata tools "
    "are released, so subsequent 3D generative models build on it the way "
    "image models build on LAION-scale corpora."
)
P["impact"] = (
    "Objaverse-XL became the default large-scale training corpus for 3D "
    "generative research: follow-up work on text-to-3D, multi-view "
    "diffusion, and 3D scene generation routinely trains on it, and its "
    "scaling result (more data keeps helping) shaped how the field "
    "approaches 3D data collection."
)

P["method"] = (
    "**Why 3D needed a web-scale dataset.** CLIP showed that pairing images "
    "with text at web scale produces representations that generalize "
    "surprisingly far, and later diffusion models turned billion-scale image "
    "corpora into powerful generators. The 3D world lacked any comparable "
    "corpus: 3D files are scattered across repositories and marketplaces, "
    "come in dozens of formats, and cannot be inspected without rendering. "
    "Existing collections were tiny by comparison - ShapeNet offered about "
    "51K CAD models in a handful of categories, and Objaverse 1.0 offered "
    "800K models from one platform. The paper asks two questions: can a 3D "
    "corpus be assembled an order of magnitude larger, and does training on "
    "it actually improve models?\n\n"
    "**Harvesting five sources.** The authors index roughly 37M 3D files "
    "from more than 30,000 non-forked GitHub repositories, matched by file "
    "extension (.obj, .glb, .gltf, .usdz, .fbx, .stl, .dae, .ply, and "
    "others), plus 3.5M files from 1,205 Thingiverse 3D-printing "
    "collections, 800K CC-licensed Sketchfab models (which is exactly "
    "Objaverse 1.0), 72K photogrammetry scans from Polycam's public explore "
    "page, and 2.4K geotagged Smithsonian objects from 1,799 collections. "
    "About 56% of the final dataset comes from GitHub. Thingiverse STL "
    "files are usually untextured, so their render colors are randomized.\n\n"
    "**Cleaning: dedup, filter, render.** The indexed pool is far larger "
    "than the dataset because GitHub is full of mirrors: hashing every file "
    "with sha256 removes about 23M duplicates. Another 8M files cannot be "
    "imported into Blender and are dropped. The remaining assets are loaded "
    "into Blender, normalized, and rendered - and 10M objects render "
    "successfully, becoming the 10.2M-object deduplicated dataset. The Sankey "
    "diagram in Figure 4c shows every source's flow through these three "
    "funnels.\n\n"
    "**Metadata at scale.** For each object the pipeline queries Blender for "
    "geometry statistics - polygon, vertex, edge, material, texture, and "
    "object counts, animation and armature presence, scene dimensions, and "
    "missing textures. Coverage of rich content jumps dramatically: animated "
    "objects grow from 41K in Objaverse 1.0 to 459K, and rigged armatures "
    "from 34K to 438K. Each object is also rendered from 12 camera positions "
    "sampled on a hollow sphere, and the CLIP ViT-L/14 embeddings of those "
    "renders are averaged into a single per-object embedding that supports "
    "aesthetic scoring and similarity search.\n\n"
    "**Safety and quality filters.** The same 12 renders feed moderation. An "
    "NSFW classifier trained on the LAION-5B NSFW dataset flags an object if "
    "at least 3 of its 12 renders score above 0.9 - only 815 objects out of "
    "10M are removed, evidence the web-scraped 3D pool is largely clean. "
    "Face detection marks roughly 266K objects showing faces in at least 3 "
    "renders, mostly dolls, sculptures, and anthropomorphic characters. For "
    "photogrammetry scans with reconstruction holes, the authors hand-label "
    "1.2K Polycam renders as good or bad, train a two-layer MLP on CLIP "
    "features, and reach over 90% cross-validation accuracy at a 0.5 score "
    "threshold; 38.20% of Polycam renders are flagged bad and 58K objects "
    "have at least two bad renders.\n\n"
    "**Downstream: does scale pay off?** Zero123-XL extends the "
    "view-conditioned diffusion model Zero123, initialized from Stable "
    "Diffusion, and trains it on over 100 million multi-view renders from "
    "Objaverse-XL (batch 2048, learning rate 1e-4, 375K iterations), then "
    "finetunes at learning rate 5e-5 for 65K iterations on a 1.3M-object "
    "high-quality subset chosen with heuristics over vertex counts, face "
    "counts, source popularity, and source. PixelNeRF is trained on 2M+ "
    "objects and their 24M rendered images, conditioned on a single input "
    "image. Both are evaluated against models trained on the smaller "
    "predecessor data, and both improve - setting up the paper's headline "
    "scaling curves in Figure 6. Table 2 shows the alignment-finetuning "
    "stage improving every GSO metric over the base model, suggesting that "
    "corpus size and corpus quality are separate levers, and the paper "
    "argues for both: harvest broadly, then curate a high-quality subset "
    "for the final training stage."
)

P["walkthrough"] = [
    {
        "step": 1,
        "title": "Crawl the sources",
        "what": "Scan hundreds of thousands of non-forked GitHub repos for 3D file extensions, plus Thingiverse, Sketchfab, Polycam, and Smithsonian collections.",
        "why": "Web-scale diversity is the whole point; no single curated source gets close.",
    },
    {
        "step": 2,
        "title": "Hash-deduplicate",
        "what": "Compute a sha256 hash per file and keep a single copy of each unique hash.",
        "why": "GitHub is full of mirrors; hashing removes duplicates before expensive rendering.",
    },
    {
        "step": 3,
        "title": "Filter by format",
        "what": "Drop assets Blender cannot import and normalize the rest into consistent scenes.",
        "why": "Rendering and metadata extraction need one reliable toolchain.",
    },
    {
        "step": 4,
        "title": "Render 12 views",
        "what": "Render each object from 12 camera positions sampled on a hollow sphere in Blender.",
        "why": "Renders power CLIP metadata, safety filters, and view-conditioned training.",
    },
    {
        "step": 5,
        "title": "Extract geometry stats",
        "what": "Query Blender for polygon, vertex, material, texture, object, and animation counts plus scene dimensions.",
        "why": "Cheap statistics enable quality heuristics and dataset filtering later.",
    },
    {
        "step": 6,
        "title": "Score with CLIP",
        "what": "Average CLIP ViT-L/14 embeddings over the 12 renders to get one embedding per object.",
        "why": "A single vector makes objects searchable and filterable by similarity.",
    },
    {
        "step": 7,
        "title": "Flag safety issues",
        "what": "Use render classifiers to mark NSFW content, human faces, and photogrammetry scans with reconstruction holes.",
        "why": "Web-scraped 3D needs the moderation that web image corpora got.",
    },
    {
        "step": 8,
        "title": "Train downstream models",
        "what": "Train Zero123-XL on the multi-view renders and PixelNeRF on the objects, then evaluate zero-shot and on held-out data.",
        "why": "The dataset's claim is that scale itself helps; this tests it.",
    },
]
P["key_equations"] = [
    {
        "name": "Averaged multi-view CLIP embedding",
        "latex": r"$\mathbf{e} = \frac{1}{12} \sum_{i=1}^{12} f_{\mathrm{CLIP}}(r_i)$",
        "explanation": (
            "The paper describes this averaging in prose: each object is "
            "rendered from 12 camera positions and the CLIP ViT-L/14 "
            "embeddings of the renders are averaged into one vector used for "
            "aesthetic scoring, similarity search, and as input to the "
            "face/hole classifiers."
        ),
        "intuition": "One object becomes one point in CLIP space, so similar objects sit close together.",
        "symbols": [
            {"symbol": r"$\mathbf{e}$", "meaning": "single embedding vector for the object"},
            {"symbol": r"$r_i$", "meaning": "the $i$-th of the 12 renders from sphere-sampled cameras"},
            {"symbol": r"$f_{\mathrm{CLIP}}$", "meaning": "CLIP ViT-L/14 image encoder"},
        ],
    },
]
P["glossary"] = [
    {"term": "mesh", "explanation": "A 3D model stored as vertices connected by faces (usually triangles); the 3D analogue of a pixel grid."},
    {"term": "novel view synthesis", "explanation": "Generating an image of a scene or object from a camera pose the model has not seen during training."},
    {"term": "photogrammetry", "explanation": "Reconstructing a 3D mesh from many real photographs; scans often have holes where coverage was poor."},
    {"term": "CLIP embedding", "explanation": "A vector produced by the CLIP model that places an image near images with similar meaning."},
    {"term": "deduplication", "explanation": "Removing duplicate files, here by comparing sha256 hashes so each unique asset is kept once."},
    {"term": "diffusion model", "explanation": "A generative model that learns to denoise random noise into an image; Zero123 and Zero123-XL are diffusion models."},
    {"term": "neural radiance field (NeRF)", "explanation": "A neural network representing a 3D scene so it can be rendered from any viewpoint; PixelNeRF predicts one from images."},
    {"term": "object-centric dataset", "explanation": "A collection of isolated 3D assets rather than full scenes, the unit 3D generative models are trained on."},
]
P["keywords"] = [
    {"term": "3D object dataset", "meaning": "Large corpus of isolated 3D assets used to train generative models."},
    {"term": "data scaling", "meaning": "Studying how performance grows as training data volume grows."},
    {"term": "sha256 deduplication", "meaning": "Hashing file contents to remove mirror copies across repositories."},
    {"term": "CLIP filtering", "meaning": "Using image-model embeddings and classifiers to score and moderate web assets."},
    {"term": "multi-view rendering", "meaning": "Rendering an object from many camera poses to create training images."},
]
P["prerequisites"] = (
    "Familiarity with 3D meshes and basic rendering helps but is not "
    "required. You should know at a high level what novel view synthesis "
    "is (the NSVF page on this site is a good refresher) and what CLIP-style "
    "image embeddings are. No knowledge of diffusion models is needed for "
    "the dataset itself; the Zero123-XL section only assumes a generative "
    "model can be fine-tuned on more data."
)
P["prerequisites_v2"] = [
    {"concept": "Novel view synthesis", "one_line": "Generating images of a scene or object from unseen camera poses.", "learn": None},
    {"concept": "3D meshes and rendering", "one_line": "Objects stored as vertices and faces, drawn by a renderer.", "learn": None},
    {"concept": "CLIP embeddings", "one_line": "Images mapped to vectors so similar images sit close together.", "learn": None},
]
P["read_first"] = ["nsvf-neurips2020"]
P["read_next"] = ["mvdream-iclr2024"]
P["reading_guide"] = (
    "Skim the abstract and Table 1 for scale, then Section 3 with the Sankey "
    "diagram (Figure 4c) for how the data was collected and cleaned. The "
    "experiments are short: Figure 6 is the paper's headline claim that "
    "quality rises with data. In five minutes, read the abstract, Figure 1, "
    "Figure 4c, and Figure 6."
)
P["pseudocode"] = (
    "INPUT: sources S = {GitHub, Thingiverse, Sketchfab, Polycam, Smithsonian}\n"
    "FILES <- collect 3D-asset files from S\n"
    "FILES <- unique(FILES, by sha256 hash)          # drop tens of millions of mirrors\n"
    "SCENES <- importable-in-Blender(FILES)           # drop format-incompatible assets\n"
    "for obj in SCENES:\n"
    "    renders <- render(obj, 12 sphere-sampled cameras)\n"
    "    stats   <- blender_metadata(obj)             # geometry, animation, materials\n"
    "    emb     <- mean(CLIP(r) for r in renders)    # CLIP ViT-L/14\n"
    "    flags   <- nsfw(renders), faces(renders), holes(mlp(emb))\n"
    "OUTPUT: Objaverse-XL = 10.2M objects + metadata + renders\n"
    "USE:    train Zero123-XL / PixelNeRF -> synthesis quality rises with dataset size"
)
P["paper_figures"] = [
    {
        "file": "assets/figs/hml3316/fig1_objects.png",
        "label": "Figure 1",
        "section": "idea",
        "what_to_see": "A grid of rendered objects spanning satellites, buildings, dinosaurs, furniture, toys, shells, and vehicles - the diversity that motivated the dataset.",
        "caption": "Objaverse-XL includes a ginormous collection of diverse 3D objects from a variety of sources. Here, we show examples of objects in Objaverse-XL rendered in a scene.",
    },
    {
        "file": "assets/figs/hml3316/fig4_sankey.png",
        "label": "Figure 4c",
        "section": "method",
        "what_to_see": "Flows from each source (GitHub 37M, Thingiverse 3.5M, Sketchfab 800K, Polycam 72K, Smithsonian 2.4K) into duplicates (23M), Blender-incompatible (8M), and rendered successfully (10M).",
        "caption": "(c) Sankey diagram of Objaverse-XL sources",
    },
    {
        "file": "assets/figs/hml3316/fig5_nvs.png",
        "label": "Figure 5",
        "section": "story",
        "what_to_see": "Rows of people, anime, cartoon, furniture, and sketch inputs; Zero123-XL keeps style and follows the requested pose where Zero123 collapses or treats the input as a flat plane.",
        "caption": "Novel view synthesis on in-the-wild images. Comparison between Zero123-XL trained on Objaverse-XL and Zero123 trained on Objaverse. Starting from the input view, the task is to generate an image of the object under a specific camera pose transformation. The camera poses are shown beside each example. Significant improvement can be found by training with more data, especially for categories including people (1st row), anime (2nd row), cartoon (3rd row), furniture (4th row), and sketches (5th row). Additionally, viewpoint control is significantly improved (see 2nd row).",
    },
    {
        "file": "assets/figs/hml3316/fig6_scaling.png",
        "label": "Figure 6",
        "section": "story",
        "what_to_see": "Two curves: PixelNeRF PSNR rising from 1k to 2M training objects, Zero123 LPIPS falling from 800K to 10M - quality improves monotonically with data.",
        "caption": "Novel view synthesis at scale. Left: PixelNeRF [64] trained on varying scales of data and evaluated on a held-out subset of Objavserse-XL. Right: Zero123 [36] trained on varying scales of data and evaluated on a zero-shot dataset. Note that the 800K datapoint is Zero123 and the 10M datapoint is Zero123-XL. The synthesis quality consistently improves with scale. LPIPS is scaled up 10 times for visualization.",
    },
]
P["results_tables"] = [
    {
        "title": "Table 1: Dataset scale (number of 3D objects)",
        "columns": ["Dataset", "# Objects"],
        "rows": [
            ["EGAD", "2K"],
            ["PhotoShape", "5K"],
            ["OmniObject3D", "6K"],
            ["ABO", "8K"],
            ["Thingi10K", "10K"],
            ["3D-FUTURE", "10K"],
            ["ShapeNet", "51K"],
            ["Objaverse 1.0", "800K"],
            ["Objaverse-XL", "10.2M"],
        ],
    },
    {
        "title": "Table 2: Zero-shot novel view synthesis on Google Scanned Objects (GSO)",
        "columns": ["Variant", "PSNR", "SSIM", "LPIPS", "FID"],
        "rows": [
            ["Zero123-XL, base", "18.225", "0.877", "0.088", "0.070"],
            ["Zero123-XL, w/ alignment finetuning", "19.876", "0.888", "0.075", "0.056"],
        ],
    },
    {
        "title": "Table 3: PixelNeRF PSNR with and without Objaverse-XL training data",
        "columns": ["Benchmark", "Base", "w/ Objaverse-XL"],
        "rows": [
            ["DTU", "15.32", "17.53 \u00b1 0.37"],
            ["ShapeNet", "22.71", "24.22 \u00b1 0.55"],
        ],
    },
]
P["results_takeaways"] = [
    {
        "claim": "View-synthesis quality rises steadily as training data grows, with no saturation in the tested range.",
        "evidence": "PixelNeRF PSNR keeps climbing across the whole dataset-size range; Zero123's LPIPS keeps falling from 800K to 10M objects.",
        "source": "Figure 6",
    },
    {
        "claim": "Zero123-XL clearly beats Zero123 trained on Objaverse 1.0 on in-the-wild images.",
        "evidence": "Gaps are largest for people, anime, cartoon, furniture, and sketch inputs, and viewpoint control improves noticeably.",
        "source": "Figure 5",
    },
    {
        "claim": "Training PixelNeRF on Objaverse-XL lifts it on both evaluated benchmarks.",
        "evidence": "PSNR improves on DTU and ShapeNet relative to the base model trained without the extra data.",
        "source": "Table 3",
    },
]
P["metrics"] = [
    {"name": "PSNR", "meaning": "Pixel fidelity between rendered and ground-truth images.", "better": "higher", "context": "Held-out and zero-shot view-synthesis benchmarks."},
    {"name": "LPIPS", "meaning": "Perceptual distance in deep-feature space; lower means more similar to the target view.", "better": "lower", "context": "Zero-shot GSO evaluation; scaled up 10x in Figure 6 for visibility."},
    {"name": "FID", "meaning": "Distributional distance between generated and real image features.", "better": "lower", "context": "Zero123-XL comparison on GSO."},
]
P["self_check"] = [
    {
        "q": "Why does the pipeline throw away so many files before rendering?",
        "a": "Most indexed files were duplicates (GitHub is full of mirrors) or formats Blender cannot import. Hashing and format filtering happen first so rendering effort is only spent on assets that can actually join the dataset.",
    },
    {
        "q": "What does the paper actually claim about scaling?",
        "a": "An empirical observation: within the tested range, view-synthesis quality for PixelNeRF and Zero123 improves monotonically as training objects grow from thousands to millions. It is not a theoretical guarantee that scale always helps.",
    },
    {
        "q": "How does the pipeline detect holes in photogrammetry scans?",
        "a": "Humans hand-label a small set of Polycam renders as good or bad; a tiny MLP on CLIP features learns the difference and flags objects whose scans look mostly broken, so noisy reconstructions can be filtered out.",
    },
]
P["discussion_questions"] = [
    "Does the monotonic improvement in Figure 6 continue beyond 2M/10M objects, or does it eventually saturate?",
    "Which metadata fields (geometry stats, CLIP embeddings, source popularity) matter most for curating a smaller high-quality subset, and how would you test that?",
    "What licensing and ethical obligations come with web-scraped 3D content at this scale?",
    "Could the harvest-render-score pipeline transfer to other modalities, such as 4D or audio-visual scenes?",
]
P["remember"] = [
    "Scale alone helps: more objects meant better view synthesis at every tested size.",
    "Dedup first: hashing removed the majority of indexed files before rendering.",
    "Metadata is cheap leverage: 12 renders per object feed CLIP-based filtering.",
]
P["limitations"] = (
    "The authors are explicit that even 10.2M objects remains orders of "
    "magnitude smaller than billion-scale image-text corpora, and that it is "
    "an open question how much of the corpus a given model actually needs - "
    "not every sample may be worth training on. The study focuses on "
    "generative tasks; discriminative uses such as 3D segmentation and "
    "detection are left to future work. Quality also varies by source: "
    "Thingiverse STL files ship without textures (colors are randomized at "
    "render time) and photogrammetry scans can contain reconstruction holes, "
    "which the paper detects with a small hand-labeled classifier."
)
P["experiments"] = (
    "Two downstream studies test the data. Zero123-XL extends the "
    "view-conditioned diffusion model Zero123, initialized from Stable "
    "Diffusion, and trains on the full multi-view render corpus; a second "
    "stage finetunes on a high-quality subset selected with heuristics over "
    "geometry counts, source popularity, and source. Evaluation is zero-shot "
    "on Google Scanned Objects. PixelNeRF is trained at dataset sizes from "
    "one thousand up to over two million objects and evaluated on DTU, "
    "ShapeNet, and a held-out Objaverse-XL subset. Both show the same "
    "pattern: more data, better synthesis, with no sign of saturation within "
    "the tested range."
)
P["analogy"] = (
    "Think of it as building the 'LAION of 3D': instead of collecting "
    "image-text pairs, the authors vacuum up every 3D file people left on "
    "GitHub and marketplaces, sort out the photocopies, and photograph each "
    "artifact from twelve angles so machines can browse the collection."
)
P["diagram"] = {
    "mermaid": (
        "flowchart LR\n"
        "    A[\"GitHub 37M files\"] --> D[\"sha256 dedup\"]\n"
        "    B[\"Thingiverse 3.5M\"] --> D\n"
        "    C[\"Sketchfab + Polycam + Smithsonian\"] --> D\n"
        "    D --> E[\"duplicates removed\"]\n"
        "    D --> F[\"Blender format filter\"]\n"
        "    F --> G[\"10M rendered objects\"]\n"
        "    G --> H[\"12 renders per object\"]\n"
        "    H --> I[\"CLIP embeddings and scores\"]\n"
        "    I --> J[\"NSFW / face / hole flags\"]\n"
        "    G --> K[\"Zero123-XL and PixelNeRF training\"]"
    )
}
P["time_to_read"] = {"quick": 5, "full": 20}
P["sources"] = [
    "https://arxiv.org/abs/2307.05663",
    "https://objaverse.allenai.org/",
    "https://github.com/allenai/objaverse",
]
P["verified"] = True

os.makedirs(os.path.dirname(OUT), exist_ok=True)
with open(OUT, "w") as f:
    json.dump(P, f, indent=2, ensure_ascii=False)
print("wrote", OUT)