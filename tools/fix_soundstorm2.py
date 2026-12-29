import json

p = 'data/papers/speech/soundstorm-arxiv2023.json'
raw = open(p).read()

fixes = [
    # tldr: "fixing its drift" overstates
    ('and fixing its drift over 30-second clips', 'and curbing its drift over 30-second clips'),
    # problem: unverifiable Figure-2 endpoints -> Table 1 numbers
    ('decays from ~0.95 to ~0.66 as the clip lengthens',
     'falls from 0.96 on short clips to 0.86 on 20-30 s clips (Table 1) as generations lengthen'),
    # takeaway 0: claim over 20 words + unverifiable Fig-3 numbers
    ('Audio generation is two orders of magnitude faster (~100x) with no quality loss: RTF 0.017, 30 s in 0.5 s on a TPU-v4.',
     'Two orders of magnitude faster at equal quality: RTF 0.017, 30 s of audio in 0.5 s on a TPU-v4.'),
    ('Figure 3 shows SoundStorm at 0.12-0.4 s vs AudioLM stages 2+3 at 30-90 s; full pipeline 2 s.',
     'Figure 3: SoundStorm decodes 30 s in 0.5 s (RTF 0.017) while AudioLM acoustic stages run two orders of magnitude slower; full pipeline about 2 s.'),
    # takeaway 1: unverifiable Fig-2 endpoints
    ('Acoustic consistency with the prompt no longer decays: ~0.90 flat over 30 s vs AudioLM drifting to ~0.66.',
     'Acoustic consistency with the prompt holds over long clips while AudioLM drifts markedly over time.'),
    ('Figure 2, long split of LibriSpeech test-clean, inter-quartile ranges shaded.',
     'Figure 2 drift curves (long split); Table 1 averages: SoundStorm 0.91 vs AudioLM 0.86 (original SoundStream 0.93).'),
    # metrics context
    ('Figure 2: SoundStorm holds ~0.90 across 30 s; AudioLM decays to ~0.66.',
     'Figure 2 + Table 1: SoundStorm 0.91 vs AudioLM 0.86 on the long split; much milder drift.'),
    # experiments: Fig-2 and Fig-3 and Fig-4 unverifiable numbers
    ('The headline long-run result is Figure 2: consistency stays around 0.90-0.92 for SoundStorm across the full 30 s while AudioLM decays toward 0.66.',
     'The headline long-run result is Figure 2: SoundStorm consistency stays close to the original samples across the full 30 s while AudioLM drifts markedly over time (Table 1 long split: 0.91 vs 0.86).'),
    ("AudioLM's stages 2 and 3 need roughly 30-90 s for the same clip - two orders of magnitude - because",
     "AudioLM's stages 2 and 3 need about two orders of magnitude longer for the same clip because"),
    ('sweeps first-level iterations 1/2/4/8/16/32: quality rises monotonically, 3.95 to 4.14 on long (3.89 to 4.07 mid, 3.73 to 3.81 short), 16 iterations already exceed level-wise greedy decoding by 0.1-0.2, and adding iterations on finer levels does not improve speech.',
     'and reports that 16 first-level iterations already exceed level-wise greedy decoding by 0.1-0.2 in the quality score, that further first-level iterations do not improve it, and that extra iterations on finer RVQ levels give no significant gain.'),
    # impact: claims the paper does not make
    ("displacing AudioLM's stage-2/3 autoregression in Google's production line and directly shaping VALL-E-style non-autoregressive TTS, MaskGIT-style codec decoding generally, and follow-ups on faster and longer audio generation.",
     "displacing AudioLM's stage-2/3 autoregression for acoustic generation and informing MaskGIT-style codec decoding and follow-ups on faster, longer audio generation."),
    # limitations: unverifiable submission history
    ('It was submitted to ICLR 2024 and rejected, remaining an arXiv preprint, though its influence on later parallel audio models is large.',
     'It remains an arXiv preprint, though its influence on later parallel audio models is large.'),
    # remember[1]: conflates input summing with output coverage
    ('One Conformer pass covers all RVQ levels of a frame via summed embeddings.',
     'Summing level embeddings makes the sequence as long as there are frames, not tokens.'),
    # analogy: 51 -> 49 words
    ('keeps them, and only then moves to the finer layers beneath.',
     'keeps them, then moves to the finer layers beneath.'),
]

for old, new in fixes:
    assert raw.count(old) == 1, ('BAD', raw.count(old), old[:70])
    raw = raw.replace(old, new)

json.loads(raw)
open(p, 'w').write(raw)
print('part2 ok:', len(fixes), 'fixes')