#!/usr/bin/env python3
"""Join output/lecturep01..p14.mp4 into output/Cybersecurity_Main.mp4 with chapters and write output/Таймкоды.txt. usage: join.py [--part-ok]"""
import json, os, shutil, subprocess, sys
R = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
FF, FP = (os.path.expanduser(f'~/.local/bin/{x}') if os.path.exists(os.path.expanduser(f'~/.local/bin/{x}')) else shutil.which(x) for x in ('ffmpeg', 'ffprobe'))  # Mac or cloud
P = f'{R}/state/progress.json'
items = json.load(open(P))['items'] if os.path.exists(P) else json.load(open(f'{R}/work/join/chapters.json'))  # the cloud gets only the chapter titles
V = [(x, f'{R}/output/lecture{x["id"]}.mp4') for x in items]
miss = [x['id'] for x, p in V if not os.path.exists(p)]
if miss and '--part-ok' not in sys.argv: sys.exit('missing parts: ' + ' '.join(miss))
V = [(x, p) for x, p in V if os.path.exists(p)]
def dur(p): return float(subprocess.run([FP, '-v', 'error', '-select_streams', 'v', '-show_entries', 'stream=duration', '-of', 'csv=p=0', p], capture_output=True, text=True).stdout)
W = f'{R}/work/join'; os.makedirs(W, exist_ok=True); t = 0; meta = [';FFMETADATA1', 'title=Cybersecurity Essentials: the main things']; txt = []
for x, p in V:
    d = dur(p); meta += ['[CHAPTER]', 'TIMEBASE=1/1000', f'START={round(t * 1000)}', f'END={round((t + d) * 1000)}', f'title={x["num"]}. {x["title"]}']
    h, m, s = int(t // 3600), int(t // 60 % 60), int(t % 60)
    txt.append(f'{h}:{m:02}:{s:02}  {x["num"]}. {x["title"]} ({x["titleRu"]}), модули {", ".join(str(int(k[1:])) for k in x["modules"])}'); t += d
open(f'{W}/meta.txt', 'w').write('\n'.join(meta) + '\n'); open(f'{W}/list.txt', 'w').write(''.join(f"file '{p}'\n" for _, p in V))
name = 'Cybersecurity_Main.mp4' if not miss else 'test_join.mp4'
out = f'{R}/output/{name}'
subprocess.run([FF, '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', f'{W}/list.txt', '-i', f'{W}/meta.txt', '-map', '0:v', '-map', '0:a', '-map_metadata', '1', '-map_chapters', '1',
                '-c:v', 'copy', '-af', 'aresample=async=1', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', out], check=True)
if not miss: open(f'{R}/output/Таймкоды.txt', 'w').write('\n'.join(txt) + '\n')
print('\n'.join(txt)); print(f'{out}: {dur(out) / 60:.1f} min, parts together {t / 60:.1f} min, {os.path.getsize(out) / 1e6:.0f} MB')
