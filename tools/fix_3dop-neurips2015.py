import json
path = 'data/papers/vision/3dop-neurips2015.json'
s = open(path).read()
pairs = [
    ("The authors' follow-up work (3D VP, Regionlets lineage) and the broader 'reason in the sensor's native space' philosophy - point clouds for LiDAR, voxels for stereo - trace back to",
     "The broader 'reason in the sensor's native space' philosophy - point clouds for LiDAR, voxels for stereo - traces back to"),
    ("A voxel no camera ray passes through or hits; visible empty air that a 3D box should not contain.",
     "A voxel whose camera ray reaches without hitting anything first; visible empty air that a 3D box should not contain."),
]
for old, new in pairs:
    n = s.count(old)
    assert n == 1, f'count={n} for {old!r}'
    s = s.replace(old, new)
json.loads(s)
open(path, 'w').write(s)
print('OK')