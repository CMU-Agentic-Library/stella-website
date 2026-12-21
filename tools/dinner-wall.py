"""Build a single muted loop per viewport from published STELLA recordings."""
from pathlib import Path
import subprocess

HOME = Path(__file__).resolve().parents[1] / 'assets'
OUT = HOME / 'home/chapters'

# Ten-second excerpts. Keep both sides diverse around the central player.
CLIPS = [
    ('T26', 126), ('snack', 79), ('T18', 3), ('T15', 143), ('T21', 44), ('T29', 146), ('microwave', 7), ('T29', 10),
    ('T22', 142), ('T27', 137), ('T29', 74), ('T26', 95), ('T26', 44), ('stack', 23), ('T25', 90), ('matched', 32),
    ('T18', 52), ('T24', 26), ('book-obstructed', 0), ('T30', 47), ('fridge', 80), ('T10', 115), ('T15', 72), ('T26', 14),
    ('T27', 12), ('snack', 188), ('can', 55), ('T25', 132), ('plate-clear', 0), ('T21', 5), ('breakfast', 18), ('plate-obstructed', 0),
    ('T21', 88), ('T08', 20), ('steaming', 15), ('T24', 94), ('T18', 93), ('T08', 74), ('T24', 57), ('T22', 178),
    ('countertop', 18), ('T29', 121), ('T10', 36), ('book-clear', 0), ('T27', 71), ('stack', 10), ('T08', 56), ('snack', 7),
    ('T25', 15), ('T18', 211), ('T22', 29), ('snack', 216), ('book', 10), ('can', 183), ('book', 78), ('T30', 80),
    ('wipe', 21), ('T24', 8), ('T15', 30), ('T10', 124), ('breakfast', 94), ('T25', 52), ('T27', 111), ('T18', 139),
]


def source(key):
    if key.startswith('T'):
        return OUT / f'{key}.mp4'
    if '-' in key:
        return HOME / 'home/pairs' / f'{key}.mp4'
    if (HOME / 'gt' / f'{key}.mp4').is_file():
        return HOME / 'gt' / f'{key}.mp4'
    return HOME / 'paired' / key / 'follow.mp4'


def build(lite=False):
    assert len(CLIPS) == len(set(CLIPS)) == 64
    tile = '224:126' if lite else '320:180:flags=lanczos'
    mobile = '640:1440' if lite else '960:2160:flags=lanczos'
    preset, crf = ('medium', '27') if lite else ('slow', '24')
    args = ['ffmpeg', '-v', 'error', '-y', '-filter_complex_threads', '4']
    filters = []
    for i, (key, start) in enumerate(CLIPS):
        args.extend(['-threads', '1', '-ss', str(start), '-t', '10', '-i', str(source(key))])
        filters.append(f'[{i}:v]fps=15,scale={tile},setsar=1,format=yuv420p[t{i}]')
    inputs = ''.join(f'[t{i}]' for i in range(len(CLIPS)))
    # The final second dissolves into the first. Stack the left and right halves
    # vertically on phones so all 64 shots fit without opening 64 video players.
    filters.extend([
        inputs + 'xstack=inputs=64:grid=8x8:shortest=1,split[head][body]',
        '[head]trim=end=1,setpts=PTS-STARTPTS[a]',
        '[body]trim=start=1:end=10,setpts=PTS-STARTPTS[b]',
        '[b][a]xfade=transition=fade:duration=1:offset=8,format=yuv420p,split=3[wide][l][r]',
        '[l]crop=iw/2:ih:0:0[left]',
        '[r]crop=iw/2:ih:iw/2:0[right]',
        f'[left][right]vstack,scale={mobile},setsar=1[tall]',
    ])
    args.extend(['-filter_complex', ';'.join(filters)])
    outputs = [('wide', 'rooms'), ('tall', 'rooms-mobile')]
    if lite:
        outputs = [(stream, name + '-lite') for stream, name in outputs]
    for stream, name in outputs:
        args.extend(['-map', f'[{stream}]', '-an', '-c:v', 'libx264', '-threads', '4',
                     '-preset', preset, '-crf', crf, '-movflags', '+faststart', str(OUT / f'{name}.mp4')])
    subprocess.run(args, check=True)
    for _, name in outputs:
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', OUT / f'{name}.mp4', '-frames:v', '1',
                        '-quality', '83', OUT / f'{name}.webp'], check=True)


if __name__ == '__main__':
    build()
    build(lite=True)
