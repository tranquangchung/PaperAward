#!/usr/bin/env python3
"""Dump short windows around a needle in specific JSON fields (token-economy)."""
import json, re, sys

BASE = 'data/papers/'

ENTRIES = [
    # (file, path, needle, window)
    ('ml/mixhop-icml2019.json', '.problem', 'H^(i+1)', 130),
    ('ml/mixhop-icml2019.json', '.method', 'sigma(A_hat', 130),
    ('ml/mixhop-icml2019.json', '.experiments', 'W^(j)_1', 100),
    ('ml/mixhop-icml2019.json', '.walkthrough[0].what', 'A_hat =', 110),
    ('ml/mixhop-icml2019.json', '.walkthrough[1].what', 'B :=', 110),
    ('ml/mixhop-icml2019.json', '.walkthrough[2].what', 'A_hat^j', 110),
    ('ml/mixhop-icml2019.json', '.walkthrough[3].what', 'O_j :=', 110),
    ('ml/mixhop-icml2019.json', '.walkthrough[4].what', 'H^(i)', 110),
    ('ml/mixhop-icml2019.json', '.glossary[0].explanation', 'D^(-1/2)', 110),
    ('ml/mixhop-icml2019.json', '.paper_figures[0].what_to_see', 'A_hat H^(i)', 100),
    ('ml/mixhop-icml2019.json', '.paper_figures[1].what_to_see', 'W^(i)', 100),
    ('vision/biformer-cvpr2023.json', '.impact', 'S =', 150),
    ('vision/fcanet-iccv2021.json', '.key_equations[2].explanation', 'R^(C x H x W)', 110),
    ('nlp/nrm-shorttext-acl2015.json', '.paper_figures[5].caption', 'sum_(j=1..T)', 130),
    ('ml/long-tail-logit-adjustment-iclr2021.json', '.walkthrough[4].what', "log(pi_y'", 120),
    ('ml/long-tail-logit-adjustment-iclr2021.json', '.results_tables[2].source', 'pi_y', 110),
    ('ml/zhang-neurips2018.json', '.self_check[1].a', 'eta', 130),
    ('ml/zhang-neurips2018.json', '.discussion_questions[1]', 'gamma', 130),
    ('ml/dropedge-iclr2020.json', '.key_equations[3].intuition', 'd_M(H', 120),
    ('ml/dropedge-iclr2020.json', '.key_equations[4].intuition', 'H^(l)', 110),
    ('ml/dropedge-iclr2020.json', '.metrics[3].name', 'd(H', 80),
    ('ml/real-nvp-iclr2017.json', '.walkthrough[5].what', 'σ', 120),
    ('ml/sequential-halving-icml2013.json', '.method', '2^(', 110),
    ('vision/mvsplat-eccv2024.json', '.walkthrough[2].what', 'R^(H/4', 110),
    ('vision/superglue-cvpr2020.json', '.key_equations[0].symbols[0].meaning', '[0,1]', 100),
    ('vision/stip-iccv2003.json', '.metrics[3].meaning', 'e^(', 110),
    ('ml/thompson-linear-icml2013.json', '.one_liner', 'd^(', 90),
    ('ml/thompson-linear-icml2013.json', '.results_tables[0].rows[0][1]', 'd^(', 90),
    ('ml/thompson-linear-icml2013.json', '.results_tables[1].rows[1][1]', 'd^(', 90),
    ('ml/policy-distillation-arxiv2015.json', '.method', 'sum over', 120),
    ('nlp/promptmixture-naacl2021.json', '.method', 'p(t', 130),
    ('nlp/promptmixture-naacl2021.json', '.glossary[3].explanation', 'p(t|r,x)', 110),
    ('nlp/veto-acl2026.json', '.glossary[5].explanation', 'P_S', 110),
    ('ml/hml3129.json', '.experiments', 'alpha^', 110),
    ('ml/biaffine-iclr2017.json', '.method', 'U^(1)', 110),
    ('vision/podnet-eccv2020.json', '.paper_figures[1].caption', 'h^(t)', 120),
    ('nlp/word2vec-nips2013.json', '.key_equations[2].symbols[5].meaning', 'U(w)', 90),
    ('nlp/bert-pipeline-acl2019.json', '.paper_figures[0].caption', 'P^(0)', 100),
    ('nlp/bert-pipeline-acl2019.json', '.paper_figures[1].caption', 's^(ell)', 100),
    ('nlp/bert-pipeline-acl2019.json', '.paper_figures[2].caption', 'P^(ell)', 110),
    ('nlp/bert-pipeline-acl2019.json', '.paper_figures[4].caption', 'P^(L)', 100),
    ('nlp/bert-pipeline-acl2019.json', '.paper_figures[5].caption', 's^(ell)', 100),
    ('nlp/hahn-selfattn-tacl2020.json', '.walkthrough[0].step', 'y_n', 100),
    ('nlp/hahn-selfattn-tacl2020.json', '.walkthrough[5].step', 'O(1/n)', 110),
    ('nlp/cmu-mosei-acl2018.json', '.paper_figures[3].what_to_see', 'gamma', 100),
    ('nlp/colbertv2-naacl2022.json', '.paper_figures[1].caption', '2^(18)', 90),
    ('nlp/graftnet-emnlp2018.json', '.paper_figures[2].caption', 'p_v', 100),
    ('nlp/joint-ee-naacl2016.json', '.paper_figures[0].caption', 'G^(arg', 100),
    ('nlp/rocketqa-naacl2021.json', '.paper_figures[2].caption', 'M_D', 100),
    ('vision/nerfw-cvpr2020.json', '.paper_figures[2].what_to_see', 'ell^(a)', 100),
    ('vision/openseg-eccv2022.json', '.paper_figures[2].caption', 'R^(1x-D)', 100),
    ('vision/part-based-rcnn-eccv2014.json', '.paper_figures[1].caption', 'delta^(NP)', 100),
    ('vision/lift-splat-shoot-eccv2020.json', '.paper_figures[1].caption', 'Delta^(', 100),
    ('vision/univad-cvpr2022.json', '.paper_figures[3].caption', '^(l-1)', 100),
    ('vision/4dgs-cvpr2024.json', '.paper_figures[0].caption', 'rendering', 100),
    ('vision/4dgs-cvpr2024.json', '.paper_figures[2].caption', 'G^(prime)', 100),
    ('ml/poisoning-svm-icml2012.json', '.paper_figures[0].caption', 'x_c', 100),
    ('ml/sft-rl-icml2025.json', '.paper_figures[1].caption', 'v_out', 100),
    ('ml/objective-inconsistency-fl-neurips2020.json', '.paper_figures[0].what_to_see', 'x^(t,0)', 100),
    ('ml/icnn-icml2017.json', '.paper_figures[0].what_to_see', 'W^(z)', 100),
    ('ml/icnn-icml2017.json', '.self_check[0].q', 'W^(z)', 100),
    ('speech/rtse-interspeech2020.json', '.paper_figures[0].what_to_see', 'hidden size', 100),
    ('vision/siamrpnpp-cvpr2019.json', '.paper_figures[3].caption', '148', 110),
    ('vision/roma-v2-eccv2026.json', '.paper_figures[1].caption', 'W^A', 120),
    ('ml/lru-icml2023.json', '.paper_figures[1].caption', 'R^(16k)', 110),
    ('ml/lottery-ticket-iclr2019.json', '.keywords[5].meaning', 'p^(1/n)', 100),
    ('nlp/logprec-tacl2022.json', '.discussion_questions[1]', '2^(-p/2', 110),
]


def get(d, path):
    for name, idx in re.findall(r'(\w+)|\[(\d+)\]', path):
        d = d[name] if name else d[int(idx)]
    return d


for f, path, needle, w in ENTRIES:
    try:
        o = json.load(open(BASE + f, encoding='utf-8'))
        v = get(o, path.lstrip('.'))
        assert isinstance(v, str), f'not str: {type(v)}'
        i = v.find(needle)
        if i < 0:
            print(f'=== {f} {path}: NEEDLE NOT FOUND {needle!r}')
            continue
        s = v[max(0, i - w):i + len(needle) + w]
        print(f'=== {f} {path}\n{s}')
    except Exception as e:
        print(f'=== {f} {path}: ERR {e}')