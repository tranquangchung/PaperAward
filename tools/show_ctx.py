import sys
t = open('.cache/alphafold3-nature2024.txt').read()
for phrase in sys.argv[1:]:
    start = 0
    n = 0
    while True:
        i = t.find(phrase, start)
        if i < 0:
            break
        n += 1
        if n <= 2:
            print('--- %r at %d:' % (phrase, i))
            print(t[max(0, i - 260):i + 300])
        start = i + 1
    if n == 0:
        print('--- %r: NOT FOUND' % phrase)
    else:
        print('  count:', n)