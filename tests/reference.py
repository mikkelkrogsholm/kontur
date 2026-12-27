"""Generate comparison SVGs locally. Only needed to reproduce the benchmark."""
from pathlib import Path
import sys
import vtracer

source = sys.argv[1] if len(sys.argv) > 1 else 'eksempel/havn/havn.png'
out = Path(sys.argv[2] if len(sys.argv) > 2 else 'build/bench')
out.mkdir(exist_ok=True, parents=True)
print('VTracer', vtracer.__version__, source)
for name, cfg in [
    ('vt', vtracer.Config()),
    ('vt-poster', vtracer.Config.poster()),
    ('vt-photo', vtracer.Config.photo()),
    ('vt-detail', vtracer.Config(filter_speckle=1, color_precision=7, layer_difference=8, optimize=2)),
    ('vt-fine', vtracer.Config(filter_speckle=1, color_precision=6, layer_difference=16, length_threshold=2, optimize=2)),
    ('vt-tight', vtracer.Config(filter_speckle=2, color_precision=7, layer_difference=4, length_threshold=3, optimize=2)),
    ('vt-max', vtracer.Config(filter_speckle=0, color_precision=8, layer_difference=2, length_threshold=2, corner_threshold=40, optimize=2)),
    ('vt-ultra', vtracer.Config(filter_speckle=0, color_precision=8, layer_difference=1, length_threshold=1.5, corner_threshold=50, optimize=2)),
    ('vt-48', vtracer.Config(filter_speckle=2, max_colors=48, optimize=2)),
]:
    if sys.argv[3:] and name not in sys.argv[3:]:
        continue
    output = out / (name + '.svg')
    cfg.convert_file(source, str(output))
    print(name, output.stat().st_size, flush=True)
