import json

p = "data/papers/nlp/scierc-emnlp2018.json"
d = json.load(open(p))

new = ("Take the paper's running example. The text says 'MORPA is a fully implemented parser "
       "developed for ...' and later 'the MORphological Parser MORPA is provided with a ...', "
       "with the pronoun 'it' referring back to the parser. SciIE enumerates candidate spans "
       "instead of tagging fixed tokens: the entity head scores 'MORphological Parser MORPA' as "
       "a Method span and 'parser' as a Task span, while a mention with no clear type scores "
       "NULL. The coreference head then links 'it' into the cluster with 'MORphological Parser "
       "MORPA' and 'MORPA'. Why that matters: most relation extractors only look within a single "
       "sentence, but the paper notes that with co-reference 'context-free grammar can be "
       "connected to MORPA through the intermediate co-referred pronoun it' - a cross-sentence "
       "link. Without the coreference link, applying existing IE systems gives 'much lower "
       "relation coverage (and a sparse knowledge base)'.")

assert "PCFG" in d["toy_example"], "unexpected toy_example content"
d["toy_example"] = new
open(p, "w").write(json.dumps(d, indent=2, ensure_ascii=False) + chr(10))
print("fixed, len", len(d["toy_example"]))