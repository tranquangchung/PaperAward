#!/usr/bin/env python3
"""Split encodec's single results_table into results_tables (one per key experiment).
Table numbers verified against the arXiv HTML (Tables 1-5 of the paper)."""
import json

PATH = "data/papers/speech/encodec-arxiv2022.json"

TABLES = [
    {
        "caption": "MUSHRA scores (mean +/- 95% CI) at 24 kHz, streamable setting: EnCodec beats every baseline at equal bandwidth - at 3 kbps it out-averages Lyra-v2 at 6 kbps and Opus at 12 kbps; entropy coding (EC) cuts bitrate 25-40% with no perceptible loss.",
        "columns": ["Model", "Bandwidth", "EC", "Clean speech", "Noisy speech", "Music set 1", "Music set 2"],
        "rows": [
            ["Reference", "-", "-", "95.5", "93.9", "93.2", "97.1"],
            ["Opus", "6 kbps", "-", "30.1", "19.1", "20.6", "17.9"],
            ["Opus", "12 kbps", "-", "76.5", "61.9", "77.8", "65.4"],
            ["EVS", "9.6 kbps", "-", "84.4", "80.0", "89.9", "87.7"],
            ["Lyra-v2", "3 kbps", "-", "53.1", "52.0", "69.3", "42.3"],
            ["Lyra-v2", "6 kbps", "-", "66.2", "59.9", "75.7", "48.6"],
            ["EnCodec", "1.5 kbps", "0.9", "49.2", "41.3", "68.2", "66.5"],
            ["EnCodec", "3 kbps", "1.9", "67.0", "62.5", "89.6", "87.8"],
            ["EnCodec", "6 kbps", "4.1", "83.1", "69.4", "92.9", "91.3"],
            ["EnCodec", "12 kbps", "8.9", "90.6", "80.1", "91.8", "92.9"],
        ],
        "source": "Table 1 of the paper",
    },
    {
        "caption": "Discriminator ablation (objective + subjective): a single MS-STFT discriminator matches or beats SoundStream's MSD+Mono-STFT combination while simplifying training; adding MPD on top gains only slightly.",
        "columns": ["Discriminator setup", "SI-SNR", "ViSQOL", "MUSHRA"],
        "rows": [
            ["MSD+Mono-STFT (SoundStream)", "5.99", "4.22", "62.91"],
            ["MPD only", "7.35", "4.24", "60.7"],
            ["MS-STFT + MPD", "6.55", "4.34", "79.0"],
            ["MS-STFT only", "6.67", "4.35", "77.5"],
        ],
        "source": "Table 2 of the paper",
    },
    {
        "caption": "Streamable vs non-streamable at 6 kbps (equal speech/music mix): streaming costs almost nothing, yet enables low-latency inference.",
        "columns": ["Model", "Streamable", "SI-SNR", "ViSQOL"],
        "rows": [
            ["Opus", "yes", "2.45", "2.60"],
            ["EVS", "yes", "1.89", "2.74"],
            ["EnCodec", "yes", "6.67", "4.35"],
            ["EnCodec", "no", "7.46", "4.39"],
        ],
        "source": "Table 3 of the paper",
    },
    {
        "caption": "Stereo extreme music at 48 kHz (MUSHRA): EnCodec at 6 kbps matches Opus at 24 kbps and MP3 at 64 kbps - a 256x compression the legacy codecs cannot reach.",
        "columns": ["Model", "Bandwidth", "EC", "Compression", "MUSHRA"],
        "rows": [
            ["Reference", "-", "-", "1x", "95.1"],
            ["MP3", "64 kbps", "-", "24x", "82.7"],
            ["Opus", "6 kbps", "-", "256x", "17.7"],
            ["Opus", "24 kbps", "-", "64x", "82.9"],
            ["EnCodec", "6 kbps", "4.2 kbps", "256x", "82.9"],
            ["EnCodec", "12 kbps", "8.9 kbps", "128x", "88.0"],
            ["EnCodec", "24 kbps", "19.4 kbps", "64x", "87.5"],
        ],
        "source": "Table 4 of the paper",
    },
    {
        "caption": "Initial latency and real-time factor (RTF > 1 = faster than real time), single MacBook Pro 2019 thread at 6 kbps: the 24 kHz model runs ~10x real time with 13.3 ms latency (1.6 with entropy coding); the 48 kHz model drops below real time once EC is on, due to its 1-second normalization window.",
        "columns": ["Model", "Latency", "RTF Enc", "RTF Dec", "RTF Enc+EC", "RTF Dec+EC"],
        "rows": [
            ["Lyra v2 (32 kHz)", "-", "27.4", "67.2", "-", "-"],
            ["EnCodec 24 kHz", "13 ms", "9.8", "10.4", "1.6", "1.6"],
            ["EnCodec 48 kHz", "1 s", "6.8", "5.1", "0.68", "0.66"],
        ],
        "source": "Table 5 of the paper",
    },
]

with open(PATH) as f:
    d = json.load(f)
assert d.get("results_table"), "results_table already replaced - race with another worker?"

d["results_tables"] = TABLES
del d["results_table"]

with open(PATH, "w") as f:
    json.dump(d, f, indent=2, ensure_ascii=False)
    f.write("\n")

print(f"{PATH}: results_tables x{len(TABLES)}")