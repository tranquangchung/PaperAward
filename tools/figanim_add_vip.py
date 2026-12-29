import json
P = "data/papers/vision/vip-3dpw-eccv2018.json"
d = json.load(open(P))
d["figure_anim"] = {"figure": "assets/figs/vip-3dpw-eccv2018/fig-overview.png", "source": "Figure 1 of the paper", "steps": [
    {"caption": "Overview of VIP: the video provides 2D poses of multiple people while a body model with IMUs provides initial 3D poses; the two streams are assigned together, then jointly optimized to recover body motion and the camera."},
    {"caption": "Inputs. The video frames (top left) are run through a 2D pose detector to get skeletons of all people in the scene, and separately the SMPL body model fitted to the measured IMU orientations yields initial 3D poses.", "focus": [[0.02, 0.02, 0.31, 0.50], [0.02, 0.52, 0.31, 0.95]]},
    {"caption": "Assignment. The ambiguous 2D skeletons are matched to the initial 3D poses so that each detected person is linked to the right body track.", "focus": [[0.33, 0.12, 0.53, 0.88]]},
    {"caption": "Joint optimization. A temporal model of the motion and a reprojection consistency term are refined together against the recorded video, recovering body motion, global translation and the camera path.", "focus": [[0.55, 0.12, 0.76, 0.88], [0.77, 0.28, 0.82, 0.68]]},
    {"caption": "Outputs and feedback. The optimizer returns per-person body poses, global trajectories and the camera; the refined 3D poses feed back into the assignment for the next iteration.", "focus": [[0.84, 0.28, 0.99, 0.60], [0.40, 0.88, 0.84, 0.98]]}
]}
with open(P, "w") as f:
    f.write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
print("written")