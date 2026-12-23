#!/usr/bin/env python3
"""Loudness -16 LUFS + mux -> output/lectureNN.mp4, 5 stills -> output/stills/lectureNN/. usage: finish.py NN"""
import json, os, subprocess, sys
NN = sys.argv[1]
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
import shutil
FF, FP = [p if os.path.exists(p) else shutil.which(os.path.basename(p)) for p in (os.path.expanduser('~/.local/bin/ffmpeg'), os.path.expanduser('~/.local/bin/ffprobe'))]
W = os.path.join(ROOT, 'work', f'lecture{NN}')
out = os.path.join(ROOT, 'output', f'lecture{NN}.mp4')
r = subprocess.run([FF, '-hide_banner', '-nostats', '-i', f'{W}/mix.wav', '-af', 'loudnorm=print_format=json', '-f', 'null', '-'], capture_output=True, text=True)
js = json.loads(r.stderr[r.stderr.rindex('{'): r.stderr.rindex('}') + 1])
gain = -16.0 - float(js['input_i'])
subprocess.run([FF, '-hide_banner', '-loglevel', 'error', '-y', '-i', f'{W}/video_silent.mp4', '-i', f'{W}/mix.wav', '-map', '0:v:0', '-map', '1:a:0', '-c:v', 'copy',
                '-af', f'volume={gain:.2f}dB,alimiter=limit=0.84:level=0', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-ac', '2', '-shortest', '-movflags', '+faststart', out], check=True)
tl = json.load(open(f'{W}/timeline.json'))
sc = tl['scenes']
n = len(sc)
sd = os.path.join(ROOT, 'output', 'stills', f'lecture{NN}')
os.makedirs(sd, exist_ok=True)
for k in sorted({0, n // 4, n // 2, (3 * n) // 4, n - 1}):
    s = sc[k]
    fr = max(s['startF'], s['endF'] - 20)
    subprocess.run([FF, '-hide_banner', '-loglevel', 'error', '-y', '-ss', f'{fr / 30:.3f}', '-i', out, '-frames:v', '1', os.path.join(sd, f'{k + 1:02d}_{s["id"]}.png')], check=True)
d = json.loads(subprocess.run([FP, '-v', 'error', '-show_entries', 'format=duration,size', '-of', 'json', out], capture_output=True, text=True).stdout)['format']
print(f'DONE {out}  {float(d["duration"]):.1f}s  {int(d["size"]) / 1e6:.1f} MB  gain {gain:+.1f} dB  stills -> {sd}')
