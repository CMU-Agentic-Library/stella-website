"""Build the two dinner-player WebP sheets from the published MP4s with FFmpeg."""

import json
import subprocess
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from tempfile import TemporaryDirectory

MEDIA = Path(__file__).resolve().parents[1] / 'assets/home/chapters'
# Seconds within the chapter. Each row starts with the cover, then three preview frames.
SCENES = {
    'T26': [45.62, 2.22, 29.71, 136.9],
    'T29': [77.56, 52.82, 84.25, 168.50],
    'T22': [200.07, 44.0, 135.65, 213.56],
    'T25': [94.88, 29.2, 38.13, 122.48],
    'T24': [101.92, 19.45, 33.1, 73.98],
    'T21': [49.37, 35.26, 42.53, 102.74],
    'T08': [91.14, 30.53, 52.26, 76.73],
    'T15': [152.04, 14.96, 62.47, 84.96],
    'T30': [51.19, 3.89, 56.94, 92.92],
    'T18': [53.24, 7.71, 91.06, 226.64],
    'T10': [119.93, 10.08, 128.15, 132.35],
    'T27': [80.06, 16.43, 67.13, 148.11],
}


def ffmpeg(*args):
    subprocess.run(['ffmpeg', '-nostdin', '-y', '-v', 'error', '-threads', '1', *args], check=True)


def sheet(name, shots, columns, width):
    with TemporaryDirectory() as tmp:
        def frame(entry):
            n, (task, seconds) = entry
            ffmpeg('-ss', str(seconds), '-i', MEDIA / f'{task}.mp4', '-frames:v', '1',
                   '-vf', f'scale={width}:-2', '-threads', '1', Path(tmp) / f'{n:03}.png')

        with ThreadPoolExecutor(4) as pool:
            list(pool.map(frame, enumerate(shots)))
        rows = (len(shots) + columns - 1) // columns
        ffmpeg('-i', Path(tmp) / '%03d.png', '-vf', f'tile={columns}x{rows}', '-frames:v', '1',
               '-quality', '86', Path(tmp) / name)
        (MEDIA / name).write_bytes((Path(tmp) / name).read_bytes())


if __name__ == '__main__':
    scenes, actions = [], []
    for chapter in json.loads((MEDIA / 'index.json').read_text()):
        key = chapter['task'][:3]
        scenes.extend((key, t) for t in SCENES[key])
        actions.extend((key, (s['start'] + s['end']) / 2) for s in chapter['steps'])
    sheet('stills.webp', scenes, 4, 320)
    sheet('actions.webp', actions, 10, 160)
