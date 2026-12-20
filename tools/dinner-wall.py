"""Make the muted, looping backdrop from the published STELLA home recordings."""
from pathlib import Path
import subprocess

HOME = Path(__file__).resolve().parents[1] / 'assets'
OUT = HOME / 'home/chapters'
# Each row mixes rooms and tasks. Times are local to the respective MP4.
CLIPS = [
    ('T26', 126), ('snack', 79), ('T18', 3), ('plate', 173),
    ('breakfast', 54), ('T29', 73), ('book', 79), ('T27', 12),
    ('plate', 133), ('T24', 97), ('T08', 74), ('fridge', 81),
    ('T21', 44), ('stack', 23), ('T30', 47), ('T25', 90),
]


def build():
    args = ['ffmpeg', '-v', 'error', '-y', '-filter_complex_threads', '4']
    filters = []
    for i, (key, start) in enumerate(CLIPS):
        source = OUT / f'{key}.mp4' if key.startswith('T') else HOME / 'paired' / key / 'follow.mp4'
        args.extend(['-threads', '1', '-ss', str(start), '-t', '10', '-i', str(source)])
        filters.append(f'[{i}:v]fps=15,scale=320:180,setsar=1,format=yuv420p[t{i}]')
    inputs = ''.join(f'[t{i}]' for i in range(len(CLIPS)))
    # Blend the ninth second back into the beginning, then loop at the one-second mark.
    filters.extend([
        inputs + 'xstack=inputs=16:grid=4x4:shortest=1,split[head][body]',
        '[head]trim=end=1,setpts=PTS-STARTPTS[a]',
        '[body]trim=start=1:end=10,setpts=PTS-STARTPTS[b]',
        '[b][a]xfade=transition=fade:duration=1:offset=8,format=yuv420p[out]',
    ])
    movie = OUT / 'rooms.mp4'
    subprocess.run(args + ['-filter_complex', ';'.join(filters), '-map', '[out]', '-an',
                   '-c:v', 'libx264', '-threads', '5', '-preset', 'slow', '-crf', '25',
                   '-movflags', '+faststart', str(movie)], check=True)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', movie, '-frames:v', '1',
                    '-quality', '83', str(OUT / 'rooms.webp')], check=True)


if __name__ == '__main__':
    build()
