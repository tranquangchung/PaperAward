import json

p = 'data/papers/vision/eg3d-cvpr2022.json'
d = json.load(open(p))

KW = {
    "3D-aware GAN": "GAN whose generator produces renderable 3D scenes; any-pose views derive from one latent.",
    "tri-plane": "Three axis-aligned orthogonal 2D feature planes encoding a 3D scene at O(N^2) cost instead of voxel O(N^3).",
    "neural volume rendering": "Composing a pixel along a camera ray by integrating density and color sampled in 3D, as in NeRF.",
    "StyleGAN2": "The 2D GAN backbone EG3D builds on: mapping network plus style-modulated synthesis network.",
    "pose conditioning": "Feeding camera parameters to generator and discriminator so renders rotate consistently with their pose.",
    "dual discrimination": "Discriminating both the low-res neural render and the final super-resolved image, tying the two together.",
    "FFHQ": "The high-quality Flickr-Faces dataset EG3D trains and evaluates on, plus AFHQv2 Cats and ShapeNet Cars.",
    "multi-view consistency": "The property that renderings of the same latent from different poses show one coherent 3D scene.",
}
d['keywords'] = [{"term": t, "meaning": m, "foundation": ""} for t, m in KW.items()]

WT = {
    1: ("Draw a random latent z (512 scalars) and camera pose P (256 scalars: intrinsics + extrinsics). During training, with 50% probability the conditioning pose is swapped for a different pose.",
        "The swap stops the generator hiding 2D inconsistency by tying the image to the pose it happened to render."),
    2: (None, "The mapping network turns latent and pose into the intermediate latent w that StyleGAN2's synthesis network modulates on."),
    3: (None, "Emitting 256x256x96 features instead of pixels lets all of StyleGAN2's 2D priors apply to 3D scene generation."),
    4: (None, "The 96 channels split into three 256x256x32 planes: the scene now costs O(N^2) storage and is readable from any angle."),
    5: ("A small MLP - one 64-unit hidden layer, softplus, no positional encoding and no view direction - bilinearly samples the three planes at query point q, yielding a scalar density plus a 32-channel feature.",
        "With no view direction, every 3D effect must come from geometry encoded in the planes."),
    6: (None, "The standard NeRF integral over 96 depth samples; the output is a 128x128x32 feature image, not RGB."),
    7: ("A super-resolution network (two StyleGAN2-modulated conv blocks, per-pixel noise disabled) upsamples to 512^2 RGB; the render's first 3 channels serve as the low-res RGB for the discriminator.",
        "Dual discrimination grounds both the neural render and the super-resolution in real-image statistics, preventing drift from the 3D."),
    8: (None, "Two-stage curriculum: train at 64^2 for 25M images, then 128^2 for 2.5M more - roughly the cost of 2D StyleGAN training."),
}
for w in d['walkthrough']:
    what, why = WT[w['step']]
    if what:
        w['what'] = what
    w['why'] = why

d['toy_example'] = ("Toy tri-plane lookup - every value below is a toy. Imagine a unit cube and one point "
    "q = (0.7, 0.2, 0.4). Three toy 4x4 planes hold one number per cell: a bump (1.0) near the top-left of "
    "F_XY and near the bottom-right of F_XZ, zeros elsewhere. Querying q: F_XY samples at (x=0.7, y=0.2), "
    "F_XZ at (x=0.7, z=0.4), F_YZ at (y=0.2, z=0.4), each by bilinear interpolation of the four surrounding "
    "cells; the three numbers feed the decoder to give density and feature. Move the camera: rendering from "
    "the side re-samples the same planes at different coordinate pairs, so the point's appearance changes "
    "exactly as a real object's would - one shared 3D scene, three cheap 2D lookups. Real EG3D: 256x256x32 "
    "planes and 33 decoded channels.")

d['read_next'] = ["stylegan2-ada-neurips2020", "mipnerf-iccv2021", "3dgs-siggraph2023"]

json.dump(d, open(p, 'w'), ensure_ascii=False, indent=2)
print('fixed; toy words:', len(d['toy_example'].split()))
for w in d['walkthrough']:
    print(w['step'], len(w['what'].split()))