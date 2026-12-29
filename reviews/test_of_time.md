# Test-of-Time Awards — research log (2026-12-24)

Scope: official Test-of-Time (and equivalent) award winners, award years 2015–2026,
kept only if relevant to speech / NLP / vision (incl. general deep-learning methods).
Every page below was fetched and verified with curl on 2026-12-24.

Actions: `site` = existing paper JSON updated (award + sources only, `tools/validate.py`
passed) · `backlog` = prepended to `data/queue_backlog.json` as tt001…tt078.
All 91 winners recorded in `data/test_of_time.json`.

## NeurIPS Test of Time (blog.neurips.cc)
- NeurIPS 2020 ToT — "HOGWILD!: A Lock-Free Approach to Parallelizing Stochastic Gradient Descent" (NeurIPS 2011) — backlog tt001 — https://blog.neurips.cc/2020-12-07/announcing-the-neurips-2020-award-recipients/
- NeurIPS 2021 ToT — "Online Learning for Latent Dirichlet Allocation" (NeurIPS 2010) — backlog tt002 — https://blog.neurips.cc/2021-11-30/announcing-the-neurips-2021-award-recipients/
- NeurIPS 2024 ToT — "Generative Adversarial Nets" (NeurIPS 2014) — site vision/gan-neurips2014 — https://blog.neurips.cc/2024-11-27/announcing-the-neurips-2024-test-of-time-paper-awards/
- NeurIPS 2024 ToT — "Sequence to Sequence Learning with Neural Networks" (NeurIPS 2014) — site nlp/seq2seq-nips2014 — same URL (2024 had TWO awardees, the blog "mak[es] an exception")
- NeurIPS 2025 ToT — "Faster R-CNN: Towards Real-Time Object Detection with Region Proposal Networks" (NeurIPS 2015) — site vision/faster-rcnn-neurips2015 — https://blog.neurips.cc/2025-11-26/announcing-the-test-of-time-paper-award-for-neurips-2025/
- EXCLUDED: NeurIPS 2026 ToT "Equality of Opportunity in Supervised Learning" (fairness, out of scope) — https://blog.neurips.cc/2026-12-12/neurips-2026-test-of-time-paper-award/
- HISTORY: no official NeurIPS ToT record found before 2020 (blog starts ~2020; Wayback empty); NO awards in 2022 and 2023.

## ICLR Test of Time (blog.iclr.cc, inaugural 2024)
- ICLR 2024 ToT — "Auto-Encoding Variational Bayes" (ICLR 2014) — site vision/vae-iclr2014 — https://blog.iclr.cc/2024-05-07/iclr-2024-test-of-time-award/
- ICLR 2024 ToT Runner-up — "Intriguing properties of neural networks" (ICLR 2014) — backlog tt003 — same URL
- ICLR 2025 ToT — "Adam: A Method for Stochastic Optimization" (ICLR 2015) — site vision/adam-iclr2015 — https://blog.iclr.cc/2025-04-14/announcing-the-test-of-time-award-winners-from-iclr-2015/
- ICLR 2025 ToT Runner-up — "Neural Machine Translation by Jointly Learning to Align and Translate" (ICLR 2015) — site nlp/bahdanau-iclr2015 — same URL
- ICLR 2026 ToT — "Unsupervised Representation Learning with Deep Convolutional Generative Adversarial Networks" (ICLR 2016) — backlog tt004 — https://blog.iclr.cc/2026-04-22/announcing-the-test-of-time-awards-from-iclr-2016/ (2026: two awardees, no winner/runner-up split)
- EXCLUDED: ICLR 2026 co-awardee "Continuous control with deep reinforcement learning" (DDPG, RL, out of scope) — same URL
- NOTE: "Stochastic Backpropagation..." (Rezende et al., ICML 2014) appears in the 2024 post only as concurrent work — NOT an awardee.

## ICML Test of Time (started 2021; no 2019/2020 awards)
- ICML 2022 ToT Honorable Mention — "Building high-level features using large scale unsupervised learning" (ICML 2012) — backlog tt005 — https://icml.cc/virtual/2022/awards_detail
- ICML 2024 ToT — "DeCAF: A Deep Convolutional Activation Feature for Generic Visual Recognition" (ICML 2014) — backlog tt006 — https://icml.cc/virtual/2024/test-of-time/38004
- ICML 2025 ToT — "Batch Normalization: Accelerating Deep Network Training by Reducing Internal Covariate Shift" (ICML 2015) — site vision/batchnorm-icml2015 — https://icml.cc/virtual/2025/awards_detail
- EXCLUDED: ICML 2021 SGLD (https://icml.cc/virtual/2021/awards_detail); 2022 main winner Poisoning-SVM; 2023 Fair Representations (https://icml.cc/virtual/2023/test-of-time-award); 2026 A3C (RL; https://blog.icml.cc/2026-07-05/announcing-the-icml-2026-awards/)

## CVPR Longuet-Higgins Prize (thecvf.com, single source: https://www.thecvf.com/?page_id=413)
- CVPR 2026 LH — "Deep Residual Learning for Image Recognition" (CVPR 2016) — site vision/resnet-cvpr2016 (award joined: "CVPR 2016 Best Paper Award · CVPR 2026 Longuet-Higgins Prize", 60 ch)
- CVPR 2026 LH — "You Only Look Once: Unified, Real-Time Object Detection" (CVPR 2016) — site vision/yolo-cvpr2016
- CVPR 2025 LH — "Fully Convolutional Networks for Semantic Segmentation" (CVPR 2015) — backlog tt007
- CVPR 2025 LH — "Going Deeper with Convolutions" (CVPR 2015) — site vision/googlenet-cvpr2015
- CVPR 2024 LH — "Rich Feature Hierarchies for Accurate Object Detection and Semantic Segmentation" (R-CNN, CVPR 2014) — backlog tt008
- CVPR 2023 LH — "Online Object Tracking: A Benchmark" (CVPR 2013) — backlog tt009
- CVPR 2022 LH — "Are We Ready for Autonomous Driving? The KITTI Vision Benchmark Suite" (CVPR 2012) — backlog tt010
- CVPR 2021 LH — "Real-time human pose recognition in parts from single depth image" (CVPR 2011) — backlog tt011
- CVPR 2021 LH — "Baby talk: Understanding and generating simple image descriptions" (CVPR 2011) — backlog tt012
- CVPR 2020 LH — "Secrets of Optical Flow Estimation and Their Principles" (CVPR 2010) — backlog tt013
- CVPR 2019 LH — "ImageNet: A large-scale hierarchical image database" (CVPR 2009) — backlog tt014
- CVPR 2018 LH — "A Discriminatively Trained, Multiscale, Deformable Part Model" (CVPR 2008) — backlog tt015
- CVPR 2017 LH — "Accurate, Dense, and Robust Multi-View Stereopsis" (CVPR 2007) — backlog tt016
- CVPR 2017 LH — "Object Retrieval with Large Vocabularies and Fast Spatial Matching" (CVPR 2007) — backlog tt017
- CVPR 2016 LH — "Beyond Bags of Features: Spatial Pyramid Matching for Recognizing Natural Scene Categories" (CVPR 2006) — backlog tt018
- CVPR 2016 LH — "Scalable Recognition with a Vocabulary Tree" (CVPR 2006) — backlog tt019
- CVPR 2015 LH — "Histograms of oriented gradients for human detection" (CVPR 2005) — backlog tt020
- CVPR 2015 LH — "A non-local algorithm for image denoising" (CVPR 2005) — backlog tt021
- Window: award honors the paper "ten years ago" → in-window batch = CVPR 2005–2016 (award years 2015–2026).

## ECCV Koenderink Prize (same CVF source)
- ECCV 2024 — "LSD-SLAM: Large-Scale Direct Monocular SLAM" (ECCV 2014) — backlog tt022
- ECCV 2024 — "Microsoft COCO: Common Objects in Context" (ECCV 2014) — backlog tt023
- ECCV 2022 — "A Naturalistic Open Source Movie for Optical Flow Evaluation" (ECCV 2012) — backlog tt024
- ECCV 2022 — "Indoor Segmentation and Support Inference from RGBD Images" (ECCV 2012) — backlog tt025
- ECCV 2020 — "Improving the Fisher Kernel for Large-Scale Image Classification" (ECCV 2010) — backlog tt026
- ECCV 2020 — "Brief: Binary Robust Independent Elementary Features" (ECCV 2010) — backlog tt027
- ECCV 2018 — "Hamming Embedding and Weak Geometric Consistency for Large Scale Image Search" (ECCV 2008) — backlog tt028
- ECCV 2018 — "Semi-supervised On-Line Boosting for Robust Tracking" (ECCV 2008) — backlog tt029
- ECCV 2016 — "Surf: Speeded up robust features" (ECCV 2006) — backlog tt030
- ECCV 2016 — "Machine learning for high-speed corner detection" (ECCV 2006) — backlog tt031
- Window: in-window batch = ECCV 2006–2014 (award years 2016–2024).

## ICCV Helmholtz Prize (same CVF source; "known as the Test of Time Award before 2013")
- ICCV 2025 — "Fast R-CNN" (ICCV 2015) — backlog tt032
- ICCV 2025 — "Delving Deep into Rectifiers: Surpassing Human-Level Performance on ImageNet Classification" (ICCV 2015) — backlog tt033
- ICCV 2023 — "Action Recognition With Improved Trajectories" (ICCV 2013) — backlog tt034
- ICCV 2021 — "ORB: An efficient alternative to SIFT or SURF" (ICCV 2011) — backlog tt035
- ICCV 2021 — "HMDB: A large video database for human motion recognition" (ICCV 2011) — backlog tt036
- ICCV 2021 — "DTAM: Dense tracking and mapping in real-time" (ICCV 2011) — backlog tt037
- ICCV 2019 — "Building Rome in a Day" (ICCV 2009) — backlog tt038
- ICCV 2019 — "Attribute and Simile Classifiers for Face Verification" (ICCV 2009) — backlog tt039
- ICCV 2017 — "Space-time interest points" (ICCV 2003) — backlog tt040
- ICCV 2017 — "Recognizing action at a distance" (ICCV 2003) — backlog tt041
- ICCV 2017 — "Video Google: A text retrieval approach to object matching in videos" (ICCV 2003) — backlog tt042
- ICCV 2017 — "Recognising panoramas" (ICCV 2003) — backlog tt043
- ICCV 2017 — "Discovering objects and their location in images" (ICCV 2003) — backlog tt044
- ICCV 2017 — "The pyramid match kernel: Discriminative classification with sets of image features" (ICCV 2003) — backlog tt045
- ICCV 2017 — "Actions as space-time shapes" (ICCV 2003) — backlog tt046
- ICCV 2015 — "A Database of Human Segmented Natural Images and Its Application to Evaluating Segmentation Algorithms and Measuring Ecological Statistics" (ICCV 2001) — backlog tt047
- ICCV 2015 — "Matching Shapes" (ICCV 2001) — backlog tt048
- Window: "ten or more years earlier" → in-window batch = ICCV 2001–2015 (award years 2015–2025).

## ACL Test-of-Time Paper Award (ACL admin wiki, last edited 2026-07-14; covers ACL/EMNLP/NAACL/EACL/CL papers)
Source for all: https://www.aclweb.org/adminwiki/index.php?title=ACL_Test-of-Time_Papers_Award_Recipients
- ACL 2019 — "Tagging English Text with a Probabilistic Model" (CL 1994) — backlog tt049
- ACL 2019 — "Recognizing Contextual Polarity: An Exploration of Features for Phrase-Level Sentiment Analysis" (CL 2009) — backlog tt050
- ACL 2020 — "Centering: A Framework for Modeling the Local Coherence of Discourse" (CL 1995) — backlog tt051
- ACL 2020 — "Unsupervised Word Sense Disambiguation Rivaling Supervised Methods" (ACL 1995) — backlog tt052
- ACL 2020 — "Distributional Memory: A General Framework for Corpus-Based Semantics" (CL 2010) — backlog tt053
- ACL 2020 — "Word Representations: A Simple and General Method for Semi-Supervised Learning" (ACL 2010) — backlog tt054
- ACL 2021 — "A Maximum Entropy Approach to Natural Language Processing" (CL 1996) — backlog tt055
- ACL 2021 — "Assessing Agreement on Classification Tasks: The Kappa Statistic" (CL 1996) — backlog tt056
- ACL 2021 — "Lexicon-Based Methods for Sentiment Analysis" (CL 2011) — backlog tt057
- ACL 2021 — "Finding Deceptive Opinion Spam by Any Stretch of the Imagination" (ACL 2011) — backlog tt058
- ACL 2022 — "Machine Transliteration" (ACL 1997) — backlog tt059
- ACL 2022 — "Three Generative, Lexicalised Models for Statistical Parsing" (ACL 1997) — backlog tt060
- ACL 2022 — "Open Language Learning for Information Extraction" (EMNLP-CoNLL 2012) — backlog tt061
- ACL 2022 — "Midge: Generating Image Descriptions From Computer Vision Detections" (EACL 2012) — backlog tt062
- ACL 2023 — "Generation that Exploits Corpus-Based Statistical Knowledge" (ACL 1998) — backlog tt063
- ACL 2023 — "Automatic Word Sense Discrimination" (CL 1998) — backlog tt064
- ACL 2023 — "Universal Dependency Annotation for Multilingual Parsing" (ACL 2013) — backlog tt065
- ACL 2023 — "Recursive Deep Models for Semantic Compositionality Over a Sentiment Treebank" (EMNLP 2013) — backlog tt066
- ACL 2024 — "Measures of Distributional Similarity" (ACL 1999) — backlog tt067
- ACL 2024 — "GloVe: Global Vectors for Word Representation" (EMNLP 2014) — site nlp/glove-emnlp2014
- ACL 2025 — "Automatic Labeling of Semantic Roles" (ACL 2000) — backlog tt068
- ACL 2025 — "Effective Approaches to Attention-based Neural Machine Translation" (EMNLP 2015) — site nlp/luong-attention-emnlp2015
- ACL 2026 — "A Probabilistic Earley Parser as a Psycholinguistic Model" (NAACL 2001) — backlog tt069
- ACL 2026 — "Neural Machine Translation of Rare Words with Subword Units" (ACL 2016) — site nlp/bpe-acl2016
- ACL 2026 — "SQuAD: 100,000+ Questions for Machine Comprehension of Text" (EMNLP 2016) — backlog tt070
- ACL 2026 — "Hateful Symbols or Hateful People? Predictive Features for Hate Speech Detection on Twitter" (NAACL SRW 2016) — backlog tt071
- HISTORY: wiki record starts with the 2019 awards — NO ACL ToT records for award years 2015–2018.

## ISCA / Interspeech (https://www.isca-speech.org/ISCA-Awards)
- ISCA has NO classic Test-of-Time award. Equivalent found: "ISCA Award for the Most Influential Paper published in Interspeech", instituted 2025, five-year window.
- ISCA 2025 (Rotterdam; window 2020–2024) — "Conformer: Convolution-augmented Transformer for Speech Recognition" (Interspeech 2020) — backlog tt072
- ISCA 2026 (Sydney; window 2021–2025) — "AST: Audio Spectrogram Transformer" (Interspeech 2021) — backlog tt073
- ISCA 2026 — "UTMOS: UTokyo-SaruLab System for VoiceMOS Challenge 2022" (Interspeech 2022) — backlog tt074

## IEEE SPS Sustained Impact Paper Award (https://signalprocessingsociety.org/community-involvement/award-recipients)
- The award EXISTS ("SUSTAINED IMPACT PAPER AWARD", society-wide, journals + conferences). Relevant year-mapped winners:
- IEEE SPS 2016 — "Image Quality Assessment: From Error Visibility to Structural Similarity" (IEEE TIP 2004) — backlog tt075
- IEEE SPS 2020 — "Speech Enhancement Using a Minimum Mean Square Error Short-Time Spectral Amplitude Estimator" (IEEE ASSP 1984) — backlog tt076
- IEEE SPS 2021 — "Bidirectional Recurrent Neural Networks" (IEEE TSP 1997) — backlog tt077
- IEEE SPS 2023 — "Performance Measurement in Blind Audio Source Separation" (IEEE TASLP 2006) — backlog tt078
- EXCLUDED (not speech/NLP/vision): 2025 Particle Filters for Positioning (navigation); 2024 Chan & Ho hyperbolic location; 2022 MUSIC; 2019 Krim & Viberg (array SP); 2018 K-SVD; 2017 ESPRIT; 2015 Cox watermarking; 2014 Mallat (pre-2015 award year).
- ICASSP: site returned 403; no separate ICASSP Test-of-Time award found — recorded as "does not exist (as far as official pages show)".

## arXiv IDs
- All IDs in `data/test_of_time.json` verified via the export API over https (id→title pairs parsed per <entry>; order is NOT deterministic) or from official award pages.
- Two candidate IDs were WRONG and set to null: 1311.2539 (≠ R-CNN; it is an astronomy paper) and 1007.4555 (≠ Turian et al.; cosmology). R-CNN and Turian have no arXiv version.

## Totals
- data/test_of_time.json: 91 entries (NeurIPS 5, ICLR 5, ICML 3, Longuet-Higgins 18, Koenderink 10, Helmholtz 17, ACL 26, SPS 4, ISCA 3).
- data/queue_backlog.json: 78 new items tt001–tt078 prepended (374 → 452; "_note" and all existing items preserved).
- Site edits: 13 paper JSONs (award + sources only); all pass `python3 tools/validate.py`.