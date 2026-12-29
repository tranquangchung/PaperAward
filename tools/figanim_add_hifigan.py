import json
P = "data/papers/speech/hifigan-neurips2020.json"
d = json.load(open(P))
d["figure_anim"] = {"figure": "assets/figs/hifigan-neurips2020/fig1.png", "source": "Figure 1 of the paper", "steps": [
    {"caption": "The HiFi-GAN generator in one picture. A mel-spectrogram enters at the top and is upsampled through a chain of transposed convolution layers until its temporal resolution matches the raw waveform, which exits at the bottom. The two panels on the right zoom into the two building blocks that make the upsampling cheap and high-quality: a residual block and a multi-receiver field module."},
    {"caption": "The upsampling chain. A loop of transposed convolution layers each doubles the temporal resolution while shrinking the channel count, so the stack climbs from the coarse mel-spectrogram grid to the fine grid of the raw audio samples. Each layer in the loop is followed by a multi-receiver field module that refines the signal before the next doubling.", "focus": [[0.0, 0.02, 0.26, 1.0]]},
    {"caption": "Zoom into one residual block. The signal passes through a stack of dilated convolution blocks with a residual connection added back around them, so gradients flow easily even when the block is deep. The kernel width and dilation rate grow through the stack to reach a wide receptive field without inflating the parameter count.", "focus": [[0.3, 0.02, 0.62, 0.95]]},
    {"caption": "Zoom into one multi-receiver field module. Inside, parallel dilated convolutions of different rates view the input at different scales, and their outputs are summed after a leaky ReLU. This gives the generator a large receptive field at very low cost, which is the key to its speed.", "focus": [[0.73, 0.05, 1.0, 1.0]]},
    {"caption": "Output. The refined raw waveform emerges at the bottom of the generator. Trained adversarially against multi-period and multi-scale discriminators, this generator turns mel-spectrograms into waveforms that are fast to synthesize and hard to distinguish from real speech."}
]}
with open(P, "w") as f:
    f.write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
print("written")