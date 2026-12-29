import glob
import json
import os

PIDS = """chebnet-nips2016 maddpg-neurips2017 hifigan-neurips2020 gqa-emnlp2023
dcnn-neurips2016 feddyn-iclr2021 poisonfrogs-neurips2018 eval-generative-models-iclr2016
kivi-icml2024 icnn-icml2017 icl-function-classes-neurips2022 retnet-arxiv2023
fsod-icml2020 beto-emnlp2019 soft-thinking-neurips2025 fftconv-iclr2014
flow-q-learning-icml2025""".split()

for pid in PIDS:
    hits = glob.glob("data/papers/*/%s.json" % pid)
    if not hits:
        print(pid, "NO-JSON")
        continue
    d = json.load(open(hits[0]))
    status = "no-claim"
    sp = ".claims/figanim-%s/status" % pid
    if os.path.isdir(".claims/figanim-%s" % pid):
        status = open(sp).read().strip() if os.path.exists(sp) else "empty-dir"
    print(pid, "anim" if "figure_anim" in d else "MISSING", status, hits[0])