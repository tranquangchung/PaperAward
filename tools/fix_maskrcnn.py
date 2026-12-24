import io
p = 'data/papers/vision/mask-rcnn-iccv2017.json'
s = io.open(p, encoding='utf-8').read()

# 1) one_liner: paper claims "top results in all three tracks" + outperforms the 2016 winners;
#    it did not win the official 2016 challenge tracks (FCIS was the 2016 seg winner).
old1 = 'using aligned RoIAlign features. Won all three COCO 2016 tracks.'
new1 = 'using aligned RoIAlign features. Shows top results in all three COCO tasks, outperforming every single-model entry including the 2016 challenge winners.'
assert s.count(old1) == 1
s = s.replace(old1, new1)

# 2) remember: same overclaim
old2 = '"One model won all three COCO 2016 tracks — segmentation, detection, keypoints."'
new2 = '"One model tops all three COCO tasks — segmentation, detection, keypoints — beating the 2016 winners as a single model."'
assert s.count(old2) == 1
s = s.replace(old2, new2)

# 3) toy parenthetical: the 14x14 box on stride-16 map is illustrative, not a paper setting
old3 = '(The 0.93 score is toy; the rest follow the paper\'s settings.)'
new3 = '(The 0.93 score and box geometry are illustrative; the rest follow the paper\'s settings.)'
assert s.count(old3) == 1, s.count(old3)
s = s.replace(old3, new3)

io.open(p, 'w', encoding='utf-8').write(s)
print('OK')