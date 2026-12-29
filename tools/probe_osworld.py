import sys
from PIL import Image

im = Image.open('assets/figs/osworld-neurips2024/fig2.png').convert('L')
W, H = im.size
px = im.load()
thr = 128


def col_runs(x0, x1, y0, y1, minrun=2):
    """dark pixel row-runs within x band, per row -> list of (y_start,y_end) merged"""
    rows = []
    for y in range(y0, y1):
        dark = any(px[x, y] < thr for x in range(x0, x1))
        rows.append(dark)
    runs = []
    s = None
    for i, d in enumerate(rows):
        if d and s is None:
            s = i
        elif not d and s is not None:
            runs.append((y0 + s, y0 + i - 1))
            s = None
    if s is not None:
        runs.append((y0 + s, y0 + y1 - 1))
    return [(a, b) for a, b in runs if b - a + 1 >= minrun]


def row_runs(y0, y1, x0, x1, minrun=2):
    cols = []
    for x in range(x0, x1):
        dark = any(px[x, y] < thr for y in range(y0, y1))
        cols.append(dark)
    runs = []
    s = None
    for i, d in enumerate(cols):
        if d and s is None:
            s = i
        elif not d and s is not None:
            runs.append((x0 + s, x0 + i - 1))
            s = None
    if s is not None:
        runs.append((x0 + s, x1 - 1))
    return [(a, b) for a, b in runs if b - a + 1 >= minrun]


def show(name, runs):
    print(name)
    for a, b in runs:
        print(f'  {a}..{b}  frac {a/W:.3f}..{b/W:.3f}' if runs and 'y' not in name else
              f'  {a}..{b}  frac {a/W:.3f}..{b/W:.3f}')


def yf(v):
    return f'{v/H:.3f}'


# helper: print runs as frac of H for y-runs, frac of W for x-runs
def showy(name, runs):
    print(name)
    for a, b in runs:
        print(f'  y {a}..{b}  f {yf(a)}..{yf(b)}')


def showx(name, runs):
    print(name)
    for a, b in runs:
        print(f'  x {a}..{b}  f {a/W:.3f}..{b/W:.3f}')


mode = sys.argv[1] if len(sys.argv) > 1 else 'all'

if mode in ('all', 'cfg'):
    # Config block extent: dark text in left 0..0.46
    showy('Config text rows (x 30..540)', col_runs(30, 540, 0, H, minrun=1))
    showx('Config text cols (y 30..530)', row_runs(30, 530, 0, 620))

if mode in ('all', 'agent'):
    # Agent yellow box + obs/actions arrows: x band 590..700
    showy('Agent+arrows band x 600..680', col_runs(600, 680, 0, 200))
    showx('obs/actions labels y 55..130', row_runs(55, 130, 560, 700))

if mode in ('all', 'coord'):
    # Coordinator label area
    showy('Simulator label col band x 620..700, y 100..140', col_runs(620, 700, 95, 140))
    showx('Coordinator label row y 105..130', row_runs(105, 130, 560, 1030))
    # VM Controller box: find blue box edges around y 165
    showx('VM Controller y 150..175', row_runs(150, 175, 750, 920))
    showy('VM Controller band x 790..900', col_runs(790, 900, 100, 200))
    # screen capture text
    showy('screen capture band x 620..760 y 145..190', col_runs(620, 760, 140, 200))
    showx('screen capture y 148..180', row_runs(148, 185, 610, 780))

if mode in ('all', 'task'):
    # Task Manager label
    showy('TaskMgr band x 605..690 y 190..230', col_runs(605, 690, 185, 235))
    showx('TaskMgr y 195..220', row_runs(195, 225, 590, 700))
    # Setup box + Setup Interpreter
    showx('Setup row y 215..250', row_runs(215, 250, 660, 790))
    showy('Setup col band x 685..775 y 205..300', col_runs(685, 775, 200, 300))
    # Postprocess/Getter/Metrics
    showx('Post row y 195..220', row_runs(195, 225, 780, 910))
    showy('Eval stack band x 795..900 y 190..300', col_runs(795, 900, 185, 300))

if mode in ('all', 'vm'):
    # right side: vmrun commands text, VM boxes
    showx('vmrun text y 95..135', row_runs(95, 135, 900, 1030))
    showy('vmrun/status text band x 905..1010 y 90..165', col_runs(905, 1010, 85, 170))
    showy('VM1 dashed box band x 1005..1015', col_runs(1005, 1015, 70, 320))
    showx('VM1 box y 130..145', row_runs(125, 150, 990, 1236))
    showy('VMi box band x 1005..1015 y 300..500', col_runs(1005, 1015, 280, 500))
    showx('VMP label y 60..80', row_runs(60, 85, 1000, 1236))

if mode in ('all', 'reward'):
    # Reward at bottom
    showx('Reward row y 355..380', row_runs(350, 385, 790, 1100))
    showy('Reward band x 800..900 y 300..400', col_runs(800, 900, 285, 400))
    showy('Reward text band x 920..1090 y 345..385', col_runs(920, 1090, 340, 390))
    # arrow from eval interpreter to reward: x band 840..850
    showy('arrow band x 835..855 y 280..360', col_runs(835, 855, 275, 365))