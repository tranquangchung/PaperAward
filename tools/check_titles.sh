#!/bin/bash
# Print "<title>  <-  url" for each learn_more candidate.
urls=(
  "https://cs231n.github.io/convolutional-networks/"
  "https://ujjwalkarn.me/2016/08/11/intuitive-explanation-convnets/"
  "https://lilianweng.github.io/posts/2021-05-31-contrastive/"
  "https://jalammar.github.io/illustrated-bert/"
  "https://cs231n.github.io/transfer-learning/"
  "https://openai.com/index/instruction-following/"
  "https://lilianweng.github.io/posts/2018-08-12-vae/"
  "https://jaan.io/what-is-variational-autoencoder-vae-tutorial/"
  "https://lilianweng.github.io/posts/2017-08-20-gan/"
  "https://lilianweng.github.io/posts/2021-07-11-diffusion-models/"
  "https://pyimagesearch.com/2016/11/07/intersection-over-union-iou-for-object-detection/"
  "https://pyimagesearch.com/2022/05/02/mean-average-precision-map-using-the-coco-evaluator/"
  "https://scikit-learn.org/stable/modules/model_evaluation.html"
)
for u in "${urls[@]}"; do
  t=$(curl -sL --max-time 25 "$u" | grep -oE "<title>[^<]*</title>" | head -1)
  echo "$t  <-  $u"
done