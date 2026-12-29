import json, os

d = {}
d["id"] = "dagan-arxiv2017"
d["title"] = "Data Augmentation Generative Adversarial Networks"
d["authors"] = ["Antreas Antoniou", "Amos Storkey", "Harrison Edwards"]
d["year"] = 2017
d["conference"] = "arXiv"
d["venue"] = "arXiv 2017"
d["domain"] = "ml"
d["arxiv_id"] = "1711.04340"
d["pdf_url"] = "https://arxiv.org/pdf/1711.04340"
d["code_url"] = None
d["award"] = None
d["difficulty"] = 3
d["verified"] = True
d["tags"] = ["data augmentation", "GAN", "WGAN", "few-shot learning", "meta-learning", "Omniglot", "EMNIST", "low-data classification"]
d["tldr"] = "DAGAN trains a GAN whose encoder bottlenecks a real image into a low-dim code, then decodes it with fresh Gaussian noise into plausible augmentations of that image. Feeding those to a classifier lifts Omniglot 5-shot accuracy from 69% to 82%."
d["one_liner"] = "Instead of generating new images from noise, condition a GAN on a real image so it generates more training data for that image's class."

d["problem"] = (
    "Deep classifiers need lots of labelled data, but in many settings labels are scarce: new "
    "species, new speakers, new face identities, novel characters. Classic augmentation - shifts, "
    "rotations, flips, Gaussian noise - helps because it exploits transformations we know should "
    "not change the class, but those hand-designed transforms are limited and sometimes wrong. "
    "The low-data regimes that matter most (few examples per class, entirely unseen classes in "
    "one-shot benchmarks) are exactly where a classifier overfits fastest. What is needed is an "
    "augmentation model that *learns* what variations are plausible for the data at hand, without "
    "being told the class, so the same augmentation model can be reused on unseen classes."
)
d["why_it_matters"] = (
    "The trick that makes this work is treating augmentation as generation: a GAN conditioned on a "
    "real image learns the data manifold around it and can mint fresh plausible samples forever. "
    "Because the critic never sees class labels, DAGAN learns augmentations that generalise across "
    "classes - train it on Omniglot source classes and it improves classifiers on unseen target "
    "classes, even on EMNIST letters it was never trained on. It is model-agnostic: the generated "
    "images feed any classifier, and inside a Matching Network they raise one-shot accuracy to the "
    "level of methods that use substantial prior knowledge of the data."
)
d["idea_in_5"] = (
    "A standard GAN samples noise and generates from scratch. DAGAN instead encodes a real training "
    "image into a low-dimensional bottleneck, concatenates a fresh Gaussian vector, and decodes the "
    "pair into a new image of the same class. A WGAN critic sees real pairs (image, another image of "
    "same class) versus (image, generated image), so the generator must vary yet stay in-class; "
    "seeing the original image prevents autoencoding, and no class labels are given, so the model "
    "generalises to unseen classes."
)
d["remember"] = [
    "DAGAN: encoder bottleneck + noise into decoder = learned augmentations.",
    "Critic compares (real, real same-class) pairs vs (real, generated).",
    "Omniglot 5-shot: 69% standard vs 82% with DAGAN augmentation.",
]
d["analogy"] = (
    "A photographer asked to show what a place looks like: instead of one photo, they take a "
    "dozen from slightly different angles and lighting - same place, new pictures. DAGAN is that "
    "photographer: shown one labelled image, it mints fresh variations of it that a critic (the "
    "inspector) cannot tell from real ones."
)
d["sources"] = ["https://arxiv.org/abs/1711.04340"]

d["paper_figures"] = [
    {
        "src": "assets/figs/hml3034/fig3-arch.png",
        "caption": "Figure 3: DAGAN Architecture. Left: the generator network is composed of an encoder taking an input image (from class c), projecting it down to a lower dimensional manifold (bottleneck). A random vector (zi) is transformed and concatenated with the bottleneck vector; these are both passed to the decoder network which generates an augmentation image. Right: the adversarial discriminator network is trained to discriminate between the samples from the real distribution (other real images from the same class) and the fake distribution (images generative from the generator network). Adversarial training leads the network to generate new images from an old one that appear to be within the same class (whatever that class is), but look different enough to be a different sample."
    },
    {
        "src": "assets/figs/hml3034/fig4-generations.png",
        "caption": "Figure 4: Omniglot DAGAN generations with different architectures."
    },
    {
        "src": "assets/figs/hml3034/fig1-manifold.png",
        "caption": "Figure 1: Learning a generative manifold for the classes in the source domain (left) can help learn better classifiers for the one shot target domain (right): The test point (pentagon) is nearer to the orange point but is actually closer to the learnt grey data manifold. If we generate extra examples on the grey manifold the nearest neighbour measure will better match the nearest manifold measure."
    },
    {
        "src": "assets/figs/hml3034/fig2-graphical.png",
        "caption": "Figure 2: Graphical model for dataset shift in the one-shot setting: the distribution over class label t changes in an extreme way, affecting the distribution over latent R. However the generating distribution P(X|R) does not change."
    },
    {
        "src": "assets/figs/hml3034/fig6-uresnet.png",
        "caption": "Figure 6: UResNet Generator: In this figure one can see a drawing of the UResNet generator as described in Algorithm 1."
    },
]

d["keywords"] = [
    {"term": "DAGAN", "meaning": "GAN conditioned on a real image to generate class-consistent augmentations", "foundation": "Generative Adversarial Networks"},
    {"term": "Data augmentation manifold", "meaning": "The set of plausible variations around a data point that a GAN learns", "foundation": None},
    {"term": "Encoder bottleneck", "meaning": "Low-dimensional representation r = g(x) forcing the decoder to use it", "foundation": "Autoencoders"},
    {"term": "WGAN critic", "meaning": "Improved Wasserstein critic (Gulrajani et al. 2017) scoring real vs fake pairs", "foundation": "Wasserstein GAN"},
    {"term": "Matching Networks", "meaning": "Attention-based one-shot classifier (Vinyals et al. 2016) over a support set", "foundation": None},
    {"term": "UResNet", "meaning": "UNet-plus-ResNet generator: encoder-decoder with skip connections", "foundation": "UNet"},
    {"term": "DenseNet discriminator", "meaning": "Four Dense Blocks plus transition layers, layer norm, dropout", "foundation": "DenseNet"},
    {"term": "One-shot learning", "meaning": "Classify new classes from a single example each", "foundation": None},
]
d["prerequisites"] = [
    "Generative Adversarial Networks: how a generator and discriminator fight until fakes are indistinguishable",
    "Autoencoders: encoding an image to a compact code and decoding it back",
    "Wasserstein GANs: why training with the Earth-Mover distance is more stable than plain GAN loss",
    "Few-shot / one-shot classification: the setting where each class has one or a handful of examples",
]
d["prerequisites_v2"] = [
    {"concept": "Generative Adversarial Networks", "one_line": "A generator and a critic compete until generated samples are indistinguishable from real ones.", "learn": "https://paperaward.github.io/paper/gan/"},
    {"concept": "Autoencoders", "one_line": "Compress an input to a bottleneck code, then reconstruct it - the skeleton of DAGAN's encoder.", "learn": "https://paperaward.github.io/paper/autoencoder/"},
    {"concept": "Wasserstein GAN", "one_line": "Score real-vs-fake with the Wasserstein distance for stable GAN training.", "learn": "https://paperaward.github.io/paper/wasserstein-gan/"},
    {"concept": "Few-shot learning", "one_line": "Learn to classify classes seen with only a handful of examples.", "learn": "https://paperaward.github.io/paper/few-shot-learning/"},
]

d["method"] = (
    "**Reframing augmentation as generation.** A vanilla GAN maps noise to data: sample "
    "$z \\sim \\tilde{N}(0, I)$, generate $v = f(z)$. DAGAN keeps the generator but changes its "
    "input. Given a real data point $x$, an encoder $g$ produces a low-dimensional "
    "representation $r = g(x)$, and the decoder now generates $x' = f(z, r)$ from the "
    "representation plus fresh noise. The generated image is by construction *related* to the "
    "input image - both live on the same data manifold - but because $z$ is freshly sampled each "
    "time it is a genuinely new sample. That is exactly what an augmentation should be, and "
    "unlike shifts or rotations nobody hand-designed it."
    " **The bottleneck forces meaningful variation.** The encoder compresses $x$ into $r$, and the "
    "paper's Figure 3 shows $z_i$ passed through a linear projection before being concatenated "
    "with the bottleneck representation. Because the decoder only sees the compressed $r$ plus "
    "noise, the variation it can produce is variation *along the learned manifold* rather than "
    "pixel noise: the decoder cannot smuggle the input image through unchanged, it has to "
    "re-synthesise it with a different look."
    " **Training with a pair-based WGAN critic.** The critic is the improved WGAN of Gulrajani et "
    "al. (2017), and it is fed two kinds of pairs. Case (a): a real image $x_i$ together with a "
    "second real image $x_j$ from the *same class* ($t_i = t_j$). Case (b): $x_i$ together with "
    "the current generator's output $x_g$ that takes $x_i$ as input. The critic must tell (a) from "
    "(b); the generator tries to fool it, minimising the Wasserstein distance between the two "
    "distributions. Note what the pairs encode: real same-class pairs teach the critic what "
    "legitimate within-class variation looks like."
    " **Two design choices that make or break it.** First, the original image $x$ is shown to the "
    "critic alongside the generated one - the paper stresses this. Without it the GAN degenerates "
    "into an autoencoder, faithfully reproducing the input instead of augmenting it; with it, the "
    "generator must produce something related but different. Second, the critic is never told the "
    "class label. It only sees same-class pairs, so it learns what *variation consistent across "
    "classes* means, and the trained DAGAN can augment classes it has never seen."
    " **Architectures.** The generator is UResNet - a U-Net with ResNet blocks: 8 blocks of 4 "
    "conv layers with leaky ReLU and batch renormalisation, downscale layers with stride-2 "
    "convolutions, upscale layers with replicating stride-1/2 convolutions, plus skip connections "
    "both inside blocks and end-to-end U-Net style. Omniglot and EMNIST use 64 filters everywhere; "
    "VGG-Face uses 64 in outer blocks and 128 in inner ones. The discriminator is a DenseNet: 4 "
    "Dense Blocks of 4 convs each with growth rate 64, transition layers between blocks, layer "
    "normalisation (batch norm would break the WGAN objective), and dropout on the last conv of "
    "each block. Training: 500 epochs, learning rate 0.0001, Adam with $\\beta_1 = 0$, "
    "$\\beta_2 = 0.9$."
    " **How the augmentations are used.** For vanilla classification, a 17-layer DenseNet classifier "
    "is trained on real examples plus DAGAN-generated ones, with a real-or-fake label passed to the "
    "network - the paper calls this crucial for maximising the augmentation's potential. The number "
    "of generated samples per real one (1 to 10) is picked on a validation domain. For one-shot "
    "learning, DAGAN augments the support set inside Matching Networks, and a sample-selector "
    "network jointly learns which $z$ inputs produce the most useful augmentations; the whole "
    "pipeline is differentiable and trained on the source domain, then applied to unseen target "
    "classes."
)

d["walkthrough"] = [
    {"what": "Pick source classes (Omniglot 1-1200) with plenty of examples per class.", "why": "DAGAN learns the manifold of classes-rich source data."},
    {"what": "Train DAGAN: encoder compresses real image x to r; decoder gets r plus fresh z.", "why": "Bottleneck forces generation along the learned data manifold."},
    {"what": "Critic sees (x_i, x_j) same-class real pairs vs (x_i, generated x_g).", "why": "Same-class pairs define legitimate variation; the original x blocks autoencoding."},
    {"what": "Never give the critic class labels; train 500 epochs with improved WGAN.", "why": "Augmentations must transfer to classes unseen at training time."},
    {"what": "For each target-domain image, sample several z's to mint augmentations.", "why": "More synthetic examples per real one fights overfitting."},
    {"what": "Train the classifier on real + generated images with real/fake labels.", "why": "The flag lets the network weight genuine data over augmentations."},
    {"what": "Choose augmentation rate (1-10 per real) on the validation domain.", "why": "Rate is a hyperparameter; the paper selects it without touching test."},
    {"what": "Report test accuracy on held-out target-domain classes (2 cases per class).", "why": "Tests transfer: augment learned on source, applied to unseen classes."},
]

d["pseudocode"] = {
    "lang": "python",
    "code": (
        "for step in training_steps:\n"
        "    x, t = source_batch()                 # real images, their classes\n"
        "    x_same = same_class_image(x, t)       # a different image of same class\n"
        "    r = encoder(x)                        # bottleneck representation\n"
        "    z = randn_like(r)\n"
        "    x_gen = decoder(z, r)                 # generated augmentation\n"
        "    c_real = critic(x, x_same)            # case (a): real pair\n"
        "    c_fake = critic(x, x_gen)             # case (b): real + generated\n"
        "    critic_loss = c_fake - c_real + gradient_penalty(x, x_same, x_gen)\n"
        "    gen_loss = -c_fake                    # generator fools the critic\n"
        "    update(critic, critic_loss)\n"
        "    update(encoder_decoder, gen_loss)\n"
    ),
    "caption": "Training loop: pair-based critic, bottlenecked generator, no class labels seen.",
}

d["diagram"] = {
    "caption": "DAGAN at a glance: encoder bottleneck plus noise feeds the decoder; the critic compares real same-class pairs against real-plus-generated pairs.",
    "mermaid": (
        "flowchart LR\n"
        "  x[real image x] --> E[encoder g]\n"
        "  E --> r[bottleneck r]\n"
        "  z[fresh noise z] --> D[decoder f]\n"
        "  r --> D\n"
        "  D --> xg[generated augmentation]\n"
        "  x --> C{WGAN critic}\n"
        "  xj[real same-class x_j] --> C\n"
        "  xg --> C\n"
        "  C -->|Wasserstein distance| D\n"
    ),
}

d["key_equations"] = [
    {
        "tex": "r = g(x), \\quad z \\sim \\tilde{N}(0, I), \\quad x' = f(z, r)",
        "name": "The DAGAN generative model (Eq. 3)",
        "intuition": "Encode the real image into a bottleneck, add fresh Gaussian noise, and decode - the output is a new sample of the same class.",
        "symbols": [
            {"sym": "$x$", "meaning": "a real input image from the dataset"},
            {"sym": "$r = g(x)$", "meaning": "encoder output, low-dim bottleneck representation of $x$"},
            {"sym": "$z \\sim \\tilde{N}(0, I)$", "meaning": "fresh standard-Gaussian noise supplying the variation"},
            {"sym": "$f(z, r)$", "meaning": "decoder generating an augmentation from noise plus bottleneck"},
        ],
    },
    {
        "tex": "z = \\tilde{N}(0, I), \\quad v = f(z)",
        "name": "Vanilla GAN, for contrast (Eqs. 1-2)",
        "intuition": "A standard GAN generates from noise alone; DAGAN's change is conditioning on $r$ so output stays tied to one real image.",
        "symbols": [
            {"sym": "$v$", "meaning": "generated vector whose distribution should match the data"},
            {"sym": "$f$", "meaning": "the generator neural network"},
        ],
    },
]

d["metrics"] = [
    {"name": "Target-domain test accuracy", "meaning": "Classification accuracy on held-out classes the model never trained on.", "better": "higher", "context": "Test sets use 2 cases per class (Omniglot), 3 (EMNIST, VGG-Face); averaging over 3-5 runs."},
    {"name": "One-shot accuracy", "meaning": "Accuracy when each class has a single example, with generated examples filling in.", "better": "higher", "context": "Episodes of 20 classes; generated-to-real ratio swept from 0 to 2."},
    {"name": "Wasserstein distance", "meaning": "Distance the WGAN critic estimates between generated and real data distributions.", "better": "lower", "context": "Training objective for the generator; smaller means augmentations look more real."},
]

d["results_tables"] = [
    {
        "title": "Vanilla classification results (Table 1, averages over 5 independent runs)",
        "columns": ["Dataset", "Cases per class", "No augmentation", "With DAGAN"],
        "rows": [
            ["Omniglot", "5", "0.689904", "0.821314"],
            ["Omniglot", "10", "0.794071", "0.862179"],
            ["Omniglot", "15", "0.819712", "0.874199"],
            ["EMNIST", "15", "0.739353", "0.760701"],
            ["EMNIST", "25", "0.783539", "0.802598"],
            ["EMNIST", "50", "0.815055", "0.827832"],
            ["EMNIST", "100", "0.837787", "0.848009"],
            ["VGG-Face", "5", "0.0446948", "0.125969"],
            ["VGG-Face", "15", "0.39329", "0.429385"],
            ["VGG-Face", "25", "0.579942", "0.584666"],
        ],
        "take": "DAGAN improves every single row; the biggest gains come where data is scarcest (Omniglot 5-case: +13.1 points).",
    },
    {
        "title": "Omniglot one-shot results (Table 2, averages over 3 runs)",
        "columns": ["Method", "Accuracy", "With DAGAN"],
        "rows": [
            ["Pixel Distance", "0.267", "0.60515"],
            ["Matching Networks", "0.938", "-"],
            ["Matching Networks (local reproduction)", "0.969", "0.974"],
            ["Neural Statistician", "0.931", "-"],
            ["Conv. ARC", "0.975", "-"],
            ["Prototypical Networks", "0.96", "-"],
            ["Siam-I / Siam-II", "0.884 / 0.92", "-"],
            ["GR+Siam-I / GR+Siam-II", "0.936 / 0.912", "-"],
            ["SRPN", "0.948", "-"],
        ],
        "take": "DAGAN lifts pixel-distance one-shot from 0.267 to 0.605 and pushes their Matching Networks reproduction to 0.974, level with Conv-ARC (which used pen-stroke prior knowledge).",
    },
]

d["results_takeaways"] = [
    {"claim": "DAGAN improves vanilla classification in all 10 reported dataset/regime combinations.", "evidence": "Table 1, e.g. VGG-Face 5-case jumps 0.0446948 to 0.125969 over 5 runs.", "source": "paper Section 6.1, Table 1"},
    {"claim": "One-shot Omniglot accuracy reaches 0.974 with generated examples, matching the strongest prior methods.", "evidence": "Their Matching Networks reproduction rises 0.969 to 0.974; Conv-ARC was 0.975 using stroke priors.", "source": "paper Section 7.1, Table 2"},
    {"claim": "The real/fake label fed to the classifier was crucial to the vanilla gains.", "evidence": "Ablation in Section 6.2: removing the label flag hurt results significantly.", "source": "paper Section 6.2"},
]

d["experiments"] = (
    "Q: How does DAGAN affect vanilla (many-shot) classification?\n"
    "A: Across Omniglot, EMNIST and VGG-Face with 5 to 100 training cases per class, DAGAN beat no-augmentation baselines in every one of the 10 rows of Table 1. Gains were largest with the fewest examples: Omniglot 5-case rose from 0.689904 to 0.821314, and VGG-Face 5-case nearly tripled from 0.0446948 to 0.125969. The paper also found the real/fake label passed to the classifier 'proved crucial' (Section 6.2).\n"
    "\n"
    "Q: Which generator architecture won?\n"
    "A: Section 6.1 compares progressively stronger generators - a VGG-style network, a U-Net, and a ResNet-inspired design - and the UResNet (8 blocks of 4 convolutions, skip connections both block-level and end-to-end) was the model of choice.\n"
    "\n"
    "Q: Does DAGAN help one-shot learning?\n"
    "A: Yes on Omniglot and EMNIST. In the Matching Networks + sample-selector pipeline, generated examples raised their local Matching Networks reproduction from 0.969 to 0.974, and EMNIST one-shot moved from 59.5% to 61.3% (3 runs) when using Omniglot-DAGAN. Pixel-distance one-shot jumped 0.267 to 0.605.\n"
    "\n"
    "Q: Where did DAGAN fail?\n"
    "A: VGG-Face one-shot showed no improvement. The authors' caveat: the small embedding network (4 convolution layers, 64 filters, from Vinyals et al. 2016) 'perhaps did not have enough capacity', and further experiments with larger embedding functions are required.\n"
    "\n"
    "Q: How much synthetic data should you add?\n"
    "A: Between 1 and 10 augmented samples per real example; the best rate was picked on the validation domain, and generated-to-real ratios of 0 to 2 were swept in the one-shot setup."
)

d["impact"] = (
    "DAGAN turned data augmentation from hand-crafted pixel tricks (crops, flips, color jitter) into a "
    "learned, conditional generation step inside the GAN framework. Its pair-based WGAN critic and the "
    "trick of showing the original image to the generator became reference designs for conditional data "
    "augmentation, cited widely in few-shot learning and medical imaging where labeled data is scarce. "
    "The paper also demonstrated a clean end-to-end recipe: train the augmenter on source classes, mint "
    "examples for target classes, and let a sample-selector pick good seeds - a pipeline later reused by "
    "meta-learning systems."
)

d["limitations"] = (
    "One-shot VGG-Face experiments showed no improvement; the authors attribute this to the small "
    "embedding network lacking capacity and call for larger embedding functions. The augmentation rate "
    "(1-10 per example) is a hyperparameter chosen on the validation domain, so results depend on that "
    "selection. The authors also note their local Matching Networks implementation substantially "
    "outperformed the original paper's reported numbers, so the one-shot baseline comparison is against "
    "their reproduction rather than published figures. Gains on EMNIST and VGG-Face vanilla classification "
    "are modest (a few points) compared with the large Omniglot jumps."
)

d["reading_guide"] = (
    "Read Sections 1-3 first for the core idea (conditional augmentation via a bottlenecked GAN and the "
    "pair-based critic); Section 4's architecture details and Section 5's dataset splits are reference "
    "material you can skim. Sections 6-7 hold the evidence: Table 1 for vanilla classification, Table 2 "
    "for one-shot, and the VGG-Face caveat in Section 7. Figures 1-4 carry the intuition; Figure 6 is "
    "only needed if you plan to reuse the UResNet design."
)

d["glossary"] = [
    {"term": "Bottleneck", "explanation": "A deliberately low-dimensional representation (here $r$) that forces the network to keep only class-relevant structure."},
    {"term": "Wasserstein GAN", "explanation": "A GAN variant whose critic estimates the Wasserstein distance between real and generated distributions, giving more stable training."},
    {"term": "Improved WGAN", "explanation": "Gulrajani et al. 2017's version of WGAN adding a gradient penalty, used as DAGAN's critic."},
    {"term": "Target domain", "explanation": "Classes held out from DAGAN training; augmentations are generated for them to test transfer."},
    {"term": "Matching Networks", "explanation": "Vinyals et al. 2016's one-shot classifier that maps support and query sets to class probabilities."},
    {"term": "Sample selector", "explanation": "A small network that chooses the best latent seed $z$ for generating an augmentation, trained inside the one-shot pipeline."},
    {"term": "UResNet", "explanation": "DAGAN's winning generator: U-Net-style downsampling/upsampling with ResNet-style blocks and skip connections."},
    {"term": "Autoencoding shortcut", "explanation": "Failure mode where a generator learns to copy its input; showing the original image to the critic removes the incentive."},
]

d["self_check"] = [
    {"q": "Why does the decoder receive both $z$ and the bottleneck $r$?", "a": "Fresh $z$ supplies variation while $r$ ties the output to the real input's class, so augmentations stay plausible members of the same class."},
    {"q": "What two pairs does the WGAN critic compare?", "a": "A real image plus a same-class real image $x_j$ (case a), versus the same real image plus a generated augmentation $x_g$ (case b); the generator minimizes the Wasserstein distance between them."},
    {"q": "Why are class labels withheld from the critic during training?", "a": "So the learned augmentation manifold transfers to classes never seen in training - the whole point of the target-domain evaluation."},
]

d["discussion_questions"] = [
    "Would a conditional GAN (label-conditioned) beat DAGAN if class labels were available at augmentation time?",
    "How would DAGAN interact with modern diffusion-model augmentation, which can condition on an image directly?",
    "Could the pair-based critic idea improve other conditional generators, such as image-to-image translation?",
    "Is the bottleneck $r$ still necessary with today's larger generators, or does conditioning alone suffice?",
]

d["time_to_read"] = {"quick": 10, "full": 25}
d["read_first"] = ["gan-intuition", "wasserstein-gan", "few-shot-learning"]
d["read_next"] = ["conditional-gans", "matching-networks", "prototypical-networks"]

json.dump(d, open("data/papers/ml/dagan-arxiv2017.json", "w"), indent=2, ensure_ascii=False)
print("wrote data/papers/ml/dagan-arxiv2017.json")
