#!/usr/bin/env python3
"""Contact sheets (3x3) of rendered QA frames. usage: contact.py QA_DIR F1 F2 ...  -> QA_DIR/sheet_<first>.png per 9 frames"""
import os, sys
from PIL import Image, ImageDraw
qa, frames = sys.argv[1], sys.argv[2:]
for g in range(0, len(frames), 9):
    grp = frames[g:g + 9]
    sheet = Image.new('RGB', (1920, 1080), 'white')
    d = ImageDraw.Draw(sheet)
    for j, fr in enumerate(grp):
        p = os.path.join(qa, 'f%05d.png' % int(fr))
        im = Image.open(p).convert('RGB').resize((640, 360))
        x, y = (j % 3) * 640, (j // 3) * 360
        sheet.paste(im, (x, y))
        d.rectangle([x, y, x + 639, y + 359], outline='red', width=2)
        d.text((x + 8, y + 8), 'frame %s' % fr, fill='red')
    out = os.path.join(qa, 'sheet_%05d.png' % int(grp[0]))
    sheet.save(out)
    print('contact sheet:', out)
