# Datasets — the benchmarks every paper reports on

Owner's request (2026-12-28): "Update thêm cả mục Dataset nữa nhé" → a separate tab **Datasets**, like AI Foundations.
Each important dataset gets one page: what it is, size, task, metric, train/test splits, how to get it, and the papers on this
site that use it. Audience: PhD students worldwide (English, plain words). SHORT, tables over prose. Target visible text ≤ 400 words.

## Fixed list of datasets (ids are final — pages link to these ids)
| id | title | group |
|---|---|---|
| librispeech | LibriSpeech | Speech |
| common-voice | Mozilla Common Voice | Speech |
| timit | TIMIT | Speech |
| switchboard | Switchboard & Fisher | Speech |
| wsj | Wall Street Journal (WSJ0/WSJ1) | Speech |
| aishell | AISHELL-1/2 | Speech |
| gigaspeech | GigaSpeech | Speech |
| libri-light | Libri-Light | Speech |
| voxceleb | VoxCeleb 1/2 | Speech |
| ljspeech | LJSpeech | Speech |
| vctk | VCTK | Speech |
| libritts | LibriTTS | Speech |
| audioset | AudioSet | Speech |
| esc-50 | ESC-50 | Speech |
| speech-commands | Google Speech Commands | Speech |
| wsj0-2mix | WSJ0-2mix | Speech |
| asvspoof | ASVspoof | Speech |
| iemocap | IEMOCAP | Speech |
| superb | SUPERB benchmark | Speech |
| fleurs | FLEURS | Speech |
| glue | GLUE | NLP |
| superglue | SuperGLUE | NLP |
| squad | SQuAD 1.1/2.0 | NLP |
| mnli | MultiNLI | NLP |
| snli | SNLI | NLP |
| sst | Stanford Sentiment Treebank (SST-2/5) | NLP |
| conll-2003 | CoNLL-2003 NER | NLP |
| penn-treebank | Penn Treebank | NLP |
| wikitext | WikiText-2/103 | NLP |
| wmt | WMT translation (En-De, En-Fr) | NLP |
| cnn-dailymail | CNN/DailyMail | NLP |
| xsum | XSum | NLP |
| natural-questions | Natural Questions | NLP |
| triviaqa | TriviaQA | NLP |
| hotpotqa | HotpotQA | NLP |
| mmlu | MMLU | NLP |
| gsm8k | GSM8K | NLP |
| math | MATH | NLP |
| humaneval | HumanEval & MBPP | NLP |
| big-bench | BIG-bench | NLP |
| hellaswag | HellaSwag | NLP |
| truthfulqa | TruthfulQA | NLP |
| c4 | C4 | NLP |
| the-pile | The Pile | NLP |
| imagenet | ImageNet (ILSVRC-2012) | Vision |
| cifar | CIFAR-10/100 | Vision |
| mnist | MNIST & Fashion-MNIST | Vision |
| coco | MS COCO | Vision |
| pascal-voc | PASCAL VOC | Vision |
| cityscapes | Cityscapes | Vision |
| ade20k | ADE20K | Vision |
| lvis | LVIS | Vision |
| open-images | Open Images | Vision |
| kinetics | Kinetics-400/600/700 | Vision |
| ucf101-hmdb51 | UCF101 & HMDB51 | Vision |
| celeba | CelebA & CelebA-HQ | Vision |
| ffhq | FFHQ | Vision |
| lsun | LSUN | Vision |
| kitti | KITTI | Vision |
| nuscenes | nuScenes | Vision |
| shapenet | ShapeNet | Vision |
| scannet | ScanNet | Vision |
| laion | LAION-400M/5B | Vision |
| cc3m-cc12m | Conceptual Captions (CC3M/CC12M) | Vision |
| vqa | VQA v2 | Vision |
| flickr30k | Flickr30k | Vision |
| imagenet-variants | ImageNet-C / -R / -A / V2 | Vision |
| svhn | SVHN | Vision |
| cub-200 | CUB-200-2011 | Vision |
| ogb | Open Graph Benchmark | ML |
| cora-citeseer | Cora, CiteSeer & PubMed | ML |
| uci | UCI repository datasets | ML |
| mujoco | MuJoCo / D4RL locomotion | ML |
| atari | Atari 2600 (ALE) | ML |
| movielens | MovieLens | ML |
| long-range-arena | Long Range Arena | ML |
| tabular-benchmarks | OpenML / tabular benchmarks | ML |

Writers may ADD a row (append at the end, same format) for a dataset that ≥ 5 site papers use and that is missing.
Check usage with `grep -ril "<name>" data/papers | wc -l`.

## File: data/datasets/<id>.json
```jsonc
{
  "id": "librispeech", "title": "LibriSpeech", "group": "Speech",
  "aliases": ["LibriSpeech", "Librispeech", "test-clean", "test-other"],   // exact strings used to find papers that use it (case-sensitive; avoid generic words)
  "one_liner": "≤ 25 words: what it is and what it is used for",
  "facts": {                                    // a small table; omit keys you cannot verify
    "task": "English ASR (read speech)",
    "size": "960 h train; 5.4 h test-clean, 5.1 h test-other",
    "content": "audiobooks from LibriVox, 16 kHz",
    "splits": "train-clean-100/360, train-other-500, dev/test clean/other",
    "metric": "WER (%) on test-clean / test-other",
    "license": "CC BY 4.0",
    "year": 2015
  },
  "origin": {"paper": "Panayotov et al., 2015, ICASSP", "url": "https://..."},   // introducing paper, REAL URL verified with curl -sIL
  "get_it": [{"title": "OpenSLR SLR12", "url": "https://www.openslr.org/12"}]    // 1-3 official download / HF dataset pages, verified (HTTP 200)
}
```
Rules: never invent numbers, sizes or URLs; every fact comes from the origin paper or the official page (check with curl / the PDF under .cache).
If a fact cannot be verified, leave the key out.
OWNER RULE (2026-12-28): NO why_it_matters, NO sota_snapshot, NO pitfalls, no other template prose. A dataset page = honest facts and sizes (exact numbers with units, from the origin paper or the official page) + origin + get_it links.
"Used by papers" is NOT stored: the site computes it.

## Site (SITE worker)
- Nav tab **Datasets** on every page (after AI Foundations) → datasets.html: groups (Speech, NLP, Vision, ML), grid of small cards (title, one_liner, task, "N papers").
- dataset.html?id=<id>: same visual language as foundation pages: one_liner, facts table, origin + get_it links, then "Papers on PaperAward that use <title>" (computed), newest first, each a link to paper.html?id=.
- tools/build_index.py also writes data/datasets_index.json: id, title, group, one_liner, task, used_in[] = paper ids whose JSON text (results_tables, method, story, keywords, paper_figures captions) contains any alias as a whole word. Sort used_in by year desc.
- tools/validate.py validates data/datasets/*.json (required keys, caps, URLs start with https://).
- tools/build_dist.sh copies datasets.html, dataset.html, data/datasets/ and data/datasets_index.json (same pattern as foundations).
- Paper pages: optional, later.
