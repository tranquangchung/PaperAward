import io
p = 'data/papers/vision/mask-rcnn-iccv2017.json'
s = io.open(p, encoding='utf-8').read()

old1 = 'Shows top results in all three COCO tasks, outperforming every single-model entry including the 2016 challenge winners.'
new1 = 'Beats the 2016 COCO winners on all tasks.'
assert s.count(old1) == 1
s = s.replace(old1, new1)

old2 = 'One model tops all three COCO tasks — segmentation, detection, keypoints — beating the 2016 winners as a single model.'
new2 = 'One model beats the 2016 winners on all three COCO tasks — segmentation, detection, keypoints.'
assert s.count(old2) == 1
s = s.replace(old2, new2)

io.open(p, 'w', encoding='utf-8').write(s)
print('OK')