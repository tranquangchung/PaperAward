import json
p = 'data/papers/nlp/semchange-acl2016.json'
d = json.load(open(p))
rts = d['results_tables']

# Fix F: T1 detection table -> revised numbers (040comparison.tex:71-77)
rt = rts[1]
assert rt['rows'] == [
    ['PPMI','ENGALL','96.9','84.4'],
    ['PPMI','COHA','100.0','88.0'],
    ['SVD','ENGALL','100.0','90.6'],
    ['SVD','COHA','100.0','96.0'],
    ['SGNS','ENGALL','100.0','93.8'],
    ['SGNS','COHA','100.0','72.0']], rt['rows']
rt['rows'] = [
    ['PPMI','ENGALL','77.1','51.9'],
    ['PPMI','COHA','85.7','52.4'],
    ['SVD','ENGALL','92.6','81.5'],
    ['SVD','COHA','95.8','62.5'],
    ['SGNS','ENGALL','100.0','88.9'],
    ['SGNS','COHA','87.5','50.0']]

# Fix G: T0 corpus-size exponents (030methods.tex:9-16 magnitudes)
rt0 = rts[0]
fixes = {
    '8.5 x $10^{1}$1': '8.5 x $10^{11}$',
    '7.5 x $10^{1}$0': '7.5 x $10^{10}$',
    '1.9 x $10^{1}$1': '1.9 x $10^{11}$',
    '4.3 x $10^{1}$0': '4.3 x $10^{10}$',
    '6.0 x $10^{1}$0': '6.0 x $10^{10}$',
}
n = 0
for row in rt0['rows']:
    for j, cell in enumerate(row):
        if cell in fixes:
            row[j] = fixes[cell]
            n += 1
assert n == 5, n

json.dump(d, open(p, 'w'), ensure_ascii=False, indent=2)
print('OK fixes F+G applied')