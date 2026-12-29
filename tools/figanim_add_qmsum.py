import json
p='data/papers/nlp/qmsum-naacl2021.json'
d=json.load(open(p))
assert 'figure_anim' not in d, 'already has figure_anim'
d['figure_anim']={
 "figure":"assets/figs/qmsum-naacl2021/fig2_annotation_pipeline.png",
 "source":"Figure 2 of the paper",
 "steps":[
  {"caption":"QMSum's annotation pipeline runs in three stages over real meeting transcripts: segmenting topics, generating queries from schemas, and summarizing answers to each query."},
  {"caption":"Everything starts from the meeting transcripts: product meetings (AMI), academic meetings (ICSI), and committee meetings (Welsh and Canadian Parliament).","focus":[[0.203,0.70,0.772,0.985]]},
  {"caption":"Annotators segment each transcript into main topics with their relevant turn spans, such as remote-control style and use cases at Turns 107-161.","focus":[[0.012,0.19,0.232,0.545]],"arrows":[[0.12,0.68,0.12,0.56]]},
  {"caption":"Query schemas come in two kinds: general schemas ask about the whole meeting, while specific schemas target topics found in the first stage.","focus":[[0.252,0.095,0.44,0.39],[0.252,0.415,0.443,0.68]]},
  {"caption":"Each schema is rewritten into concrete queries, for example summarizing the project manager's opinions on remote-control style and use cases.","focus":[[0.464,0.11,0.71,0.266],[0.46,0.284,0.71,0.676]]},
  {"caption":"Finally, annotators answer every query with a summary and mark the relevant text span, such as Turns 107-161 for the project-manager query.","focus":[[0.735,0.125,0.988,0.635]]},
  {"caption":"Result: 1,808 query-summary pairs over 232 meetings; the locate-then-summarize baseline shows models are still far from faithful long-meeting summarization."}
 ]
}
json.dump(d,open(p,'w'),indent=2,ensure_ascii=False)
open(p,'a').write('\n')
print('OK')