# Arena — leaderboards like Papers with Code

Owner's request (2026-12-28): "thêm cái Tab Arena về kiểu xem sota, số liệu như của Paperwithcode".
One board = one benchmark = dataset + split + metric + setting. A board lists results reported in papers, sorted best first,
plus a "best result over time" chart. HONEST NUMBERS ONLY: every value is copied exactly from a paper's table.
No template prose (owner hates it): no "why it matters", no pitfalls, no commentary.

## Fixed starting list of boards (ids are final; writers may append rows for boards with ≥ 5 entries from site papers)
| id | dataset id | split / setting | metric | better |
|---|---|---|---|---|
| librispeech-test-clean | librispeech | test-clean, no external LM | WER % | lower |
| librispeech-test-other | librispeech | test-other, no external LM | WER % | lower |
| librispeech-test-other-lm | librispeech | test-other, with external LM | WER % | lower |
| librispeech-100h-test-other | librispeech | 100 h labeled fine-tuning, test-other | WER % | lower |
| librispeech-10min-test-other | librispeech | 10 min labeled fine-tuning, test-other | WER % | lower |
| aishell1-test | aishell | AISHELL-1 test | CER % | lower |
| timit-per | timit | core test | PER % | lower |
| voxceleb1-o-eer | voxceleb | VoxCeleb1-O (cleaned) | EER % | lower |
| ljspeech-mos | ljspeech | single-speaker TTS | MOS | higher |
| wsj0-2mix-sisnri | wsj0-2mix | 2-speaker separation | SI-SNRi dB | higher |
| audioset-map | audioset | eval set | mAP | higher |
| esc50-acc | esc-50 | 5-fold CV | accuracy % | higher |
| speech-commands-acc | speech-commands | v2, 35 classes | accuracy % | higher |
| superb-score | superb | overall | SUPERB score | higher |
| glue-avg | glue | test server | average score | higher |
| superglue-avg | superglue | test server | average score | higher |
| squad11-f1 | squad | v1.1 dev | F1 | higher |
| squad20-f1 | squad | v2.0 dev | F1 | higher |
| mnli-m-acc | mnli | matched dev | accuracy % | higher |
| sst2-acc | sst | SST-2 dev | accuracy % | higher |
| conll03-f1 | conll-2003 | test | F1 | higher |
| wikitext103-ppl | wikitext | WikiText-103 test | perplexity | lower |
| ptb-ppl | penn-treebank | word-level test | perplexity | lower |
| wmt14-en-de-bleu | wmt | newstest2014 En→De | BLEU | higher |
| wmt14-en-fr-bleu | wmt | newstest2014 En→Fr | BLEU | higher |
| cnndm-rouge2 | cnn-dailymail | test | ROUGE-2 | higher |
| xsum-rouge2 | xsum | test | ROUGE-2 | higher |
| nq-em | natural-questions | open-domain test | EM | higher |
| triviaqa-em | triviaqa | open-domain test | EM | higher |
| mmlu-5shot | mmlu | 5-shot | accuracy % | higher |
| gsm8k-acc | gsm8k | test | accuracy % | higher |
| math-acc | math | test | accuracy % | higher |
| humaneval-pass1 | humaneval | HumanEval | pass@1 % | higher |
| hellaswag-acc | hellaswag | validation | accuracy % | higher |
| imagenet-top1 | imagenet | val, trained on ImageNet-1k only | top-1 % | higher |
| imagenet-top1-extra | imagenet | val, extra pre-training data | top-1 % | higher |
| imagenet-linear-probe | imagenet | self-supervised, linear probe | top-1 % | higher |
| cifar10-err | cifar | CIFAR-10 test | error % | lower |
| cifar100-acc | cifar | CIFAR-100 test | accuracy % | higher |
| coco-det-ap | coco | test-dev, box | AP | higher |
| coco-inst-ap | coco | test-dev, mask | mask AP | higher |
| coco-fid-t2i | coco | zero-shot text-to-image, 30k | FID | lower |
| coco-caption-cider | coco | Karpathy test | CIDEr | higher |
| voc-seg-miou | pascal-voc | VOC2012 test | mIoU % | higher |
| cityscapes-miou | cityscapes | val | mIoU % | higher |
| ade20k-miou | ade20k | val | mIoU % | higher |
| kinetics400-top1 | kinetics | Kinetics-400 val | top-1 % | higher |
| imagenet-fid-256 | imagenet | class-conditional 256×256 | FID | lower |
| cifar10-fid | cifar | unconditional generation | FID | lower |
| ffhq-fid | ffhq | 1024×1024 | FID | lower |
| kitti-depth-absrel | kitti | Eigen split | AbsRel | lower |
| vqav2-acc | vqa | test-dev | accuracy % | higher |
| ogbn-arxiv-acc | ogb | ogbn-arxiv test | accuracy % | higher |
| cora-acc | cora-citeseer | Cora, standard split | accuracy % | higher |
| atari-median-hns | atari | 57 games | median human-normalized % | higher |
| lra-avg | long-range-arena | average of tasks | accuracy % | higher |

## File: data/arena/<id>.json
```jsonc
{
  "id": "librispeech-test-other", "dataset": "librispeech", "domain": "speech",
  "title": "LibriSpeech test-other (no external LM)",
  "metric": "WER %", "better": "lower",
  "setting": "≤ 30 words: exactly what makes results comparable on this board",
  "entries": [
    {"system": "Conformer(L)", "value": 4.3, "year": 2020,
     "paper_id": "conformer-interspeech2020",          // site paper id; or null + "url" for a paper not on the site
     "url": null,
     "source": "Table 2",                              // table/figure in that paper where the number is printed
     "notes": "118.8M params"}                         // ≤ 12 words: size, extra data… optional
  ]
}
```
Rules:
- A value goes in ONLY if it is printed in the paper (check the PDF/text under .cache/, not only our page) for exactly this split, metric and setting. Copy it exactly; never convert, average or estimate.
- One entry per (system, paper). A paper may report several systems (e.g. S/M/L): add each.
- A paper's numbers for OTHER methods (its baselines table) may be added with paper_id = the reporting paper and notes "reported in <paper>", only if the original paper is not already an entry.
- If the setting differs (extra data, external LM, different split), put it on the right board or leave it out.
- Prefer site papers (`grep -rl "<alias>" data/papers`). At least 5 entries before a board is shown.

## Site (SITE worker)
- Nav tab **Leaderboards** (owner renamed Arena → Leaderboards 2026-12-28; files stay arena.html) on every page, after Datasets: Papers · AI Foundations · Datasets · Arena · About.
- arena.html: boards grouped by domain (Speech, NLP, Vision, ML), each card: title, metric, current best (value + system + year), number of entries.
- arena.html?id=<id> (or board.html?id=): header (title, metric, better, setting, link to dataset.html?id=), a sortable table (rank, system, value, year, paper link → paper.html?id= or url, source table, notes), and an inline SVG step chart "best result over time" (x = year, y = value, dots for every entry, a line for the running best). No chart library.
- tools/build_index.py writes data/arena_index.json (id, title, domain, metric, better, best entry, n). validate.py validates data/arena/*.json (required keys, numeric value, better ∈ {lower, higher}, paper_id exists when given).
- tools/build_dist.sh copies arena.html (+ board page), data/arena/ and data/arena_index.json.
- Paper pages: later, maybe a "On the leaderboards" line.

## Papers with Code archive = finding aid ONLY (owner 2026-12-28: "Bỏ PwC đi")
- .cache/pwc/boards.jsonl (`python3 tools/pwc_boards.py grep "<dataset>"`) may be used only to FIND candidate papers and models.
- An entry goes on a board only after its number is confirmed in the paper's own PDF/text ("verified": "pdf"). Never copy a number from the archive.
- No PwC rows, no PwC badge, no PwC footer on the site.
