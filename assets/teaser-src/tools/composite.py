#!/usr/bin/env python3
"""Incruste des écrans de la maquette dans les plans Google Flow (écran vert), image par image.

Usage : python3 composite.py <dossier des plans Flow> <dossier des plans du fil> <dossier assets du teaser> <dossier de sortie>
Dépendances : opencv-python-headless, numpy, pillow, ffmpeg dans le PATH.

Pour chaque plan : détection du quadrilatère vert, lissage des coins dans le temps, déformation
perspective de l'écran à incruster, masque doux (les doigts restent devant), suppression du reflet vert.
"""
import subprocess
import sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFont

FLOW, FEED, ASSETS, OUT = map(Path, sys.argv[1:5])
OUT.mkdir(parents=True, exist_ok=True)
FPS = 24
FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
FONTB = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'


def frames(path):
    cap = cv2.VideoCapture(str(path))
    out = []
    while True:
        ok, f = cap.read()
        if not ok:
            break
        out.append(f)
    return out


def order(pts):
    pts = np.array(pts, dtype=np.float32)
    s, d = pts.sum(1), np.diff(pts, axis=1)[:, 0]
    return np.array([pts[np.argmin(s)], pts[np.argmin(d)], pts[np.argmax(s)], pts[np.argmax(d)]], dtype=np.float32)


def greenness(f):
    b, g, r = [f[..., i].astype(np.int16) for i in range(3)]
    return g - np.maximum(r, b)


def green_mask(f):
    gr = greenness(f)
    return ((gr > 30) & (f[..., 1] > 70)).astype(np.uint8) * 255


def find_quad(f, rect=False):
    mask = green_mask(f)
    mask = cv2.morphologyEx(mask, cv2.MORPH_CLOSE, np.ones((15, 15), np.uint8))
    cnts, _ = cv2.findContours(mask, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    if not cnts:
        return None
    c = max(cnts, key=cv2.contourArea)
    if cv2.contourArea(c) < 2000:
        return None
    hull = cv2.convexHull(c)
    approx = cv2.approxPolyDP(hull, 0.03 * cv2.arcLength(hull, True), True)
    if rect or len(approx) != 4:
        pts = cv2.boxPoints(cv2.minAreaRect(hull))
    else:
        pts = approx.reshape(-1, 2)
    return order(pts)


def composite(clip, content_at, start, dur, name, rotate=False, crop=None, grow=1.02, rect=False):
    fr = frames(FLOW / clip)
    i0, n = int(start * FPS), int(dur * FPS)
    quads, prev = [], None
    for k in range(i0, i0 + n):
        q = find_quad(fr[min(k, len(fr) - 1)], rect)
        q = prev if q is None else (q if prev is None else 0.55 * q + 0.45 * prev)
        quads.append(q)
        prev = q
    h, w = fr[0].shape[:2]
    ow, oh = (1280, 720)
    proc = subprocess.Popen(['ffmpeg', '-loglevel', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{ow}x{oh}', '-r', str(FPS), '-i', '-',
                             '-c:v', 'libx264', '-preset', 'slow', '-crf', '20', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', str(OUT / f'{name}.mp4')], stdin=subprocess.PIPE)
    for j, k in enumerate(range(i0, i0 + n)):
        f = fr[min(k, len(fr) - 1)].copy()
        q = quads[j]
        if q is not None:
            c = content_at(j / FPS)
            if rotate:
                c = cv2.rotate(c, cv2.ROTATE_90_COUNTERCLOCKWISE)
            ch, cw = c.shape[:2]
            ctr = q.mean(0)
            qq = (q - ctr) * grow + ctr
            M = cv2.getPerspectiveTransform(np.float32([[0, 0], [cw, 0], [cw, ch], [0, ch]]), qq)
            warped = cv2.warpPerspective(c, M, (w, h), flags=cv2.INTER_LINEAR)
            region = np.zeros((h, w), np.uint8)
            cv2.fillConvexPoly(region, qq.astype(np.int32), 255)
            gm = green_mask(f)
            cnts, _ = cv2.findContours(cv2.morphologyEx(gm, cv2.MORPH_CLOSE, np.ones((15, 15), np.uint8)), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
            if cnts:
                cv2.fillConvexPoly(region, cv2.convexHull(max(cnts, key=cv2.contourArea)), 255)
            region = cv2.dilate(region, np.ones((11, 11), np.uint8))
            gr = greenness(f).astype(np.float32)
            a = np.clip((gr - 12) / 45, 0, 1) * (region / 255.0)
            a = cv2.GaussianBlur(a, (3, 3), 0)[..., None]
            # despill: pull green down to the other channels near the screen
            sp = f.astype(np.float32)
            near = (region > 0)[..., None]
            sp[..., 1:2] = np.where(near, np.minimum(sp[..., 1:2], np.maximum(sp[..., 0:1], sp[..., 2:3]) + 8), sp[..., 1:2])
            f = (sp * (1 - a) + warped.astype(np.float32) * a).clip(0, 255).astype(np.uint8)
        if crop:
            x0, y0, x1, y1 = crop
            f = f[y0:y1, x0:x1]
        f = cv2.resize(f, (ow, oh), interpolation=cv2.INTER_CUBIC)
        proc.stdin.write(f.tobytes())
    proc.stdin.close()
    proc.wait()
    # the clip's own ambient sound, same window
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-ss', str(start), '-t', str(dur), '-i', str(FLOW / clip), '-vn', '-ac', '2', '-ar', '44100', str(OUT / f'{name}.wav')], check=True)
    print('ok', name, sum(q is not None for q in quads), '/', n)


def rgba(path):
    return np.array(Image.open(path).convert('RGBA'))


def over(base_bgr, rgba_img):
    a = rgba_img[..., 3:4].astype(np.float32) / 255
    fg = rgba_img[..., [2, 1, 0]].astype(np.float32)
    return (base_bgr.astype(np.float32) * (1 - a) + fg * a).astype(np.uint8)


def cover(img, w, h):
    ih, iw = img.shape[:2]
    s = max(w / iw, h / ih)
    r = cv2.resize(img, (int(iw * s + 0.5), int(ih * s + 0.5)), interpolation=cv2.INTER_AREA)
    y, x = (r.shape[0] - h) // 2, (r.shape[1] - w) // 2
    return r[y:y + h, x:x + w]


# ---------- 1 · the evening doomscroll: the Pause feed scrolls on the phone ----------
head = cv2.cvtColor(np.array(Image.open(ASSETS / 'pz-head.png').convert('RGB')), cv2.COLOR_RGB2BGR)[:320]
chrome = [rgba(ASSETS / f'pz-chrome-{i}.png') for i in range(8)]
feeds = [frames(FEED / f'pause-p{i + 1}.mp4') for i in range(8)]


def item(i, t):
    fr = feeds[i % 8]
    base = cover(fr[int(t * FPS) % len(fr)], 780, 1368)
    return over(base, chrome[i % 8])


def ease(k):
    k = min(max(k, 0), 1)
    return 1 - (1 - k) ** 3


def pause_screen(t):
    flicks = [0.7, 1.55, 2.35, 3.0]
    pos = sum(ease((t - f) / 0.32) for f in flicks)
    k = int(pos)
    frac = pos - k
    a, b = item(k, t), item(k + 1, t)
    strip = np.vstack([a, b])
    y = int(frac * 1368)
    win = strip[y:y + 1368]
    return np.vstack([head, win])


composite('Person_scrolling_phone_on_sofa_74f8a641.mp4', pause_screen, 0.25, 3.4, 'broll-sofa', grow=1.015)

# ---------- 2 · the interrupted player: the animated Archives on the phone, then the message ----------
mage = frames(FLOW / 'Mage_casting_spell_in_library_9598ecf3.mp4')
fb, fr_ = ImageFont.truetype(FONTB, 30), ImageFont.truetype(FONT, 24)
TOAST = False


def game_screen(t):
    f = cv2.resize(mage[min(int((t + 0.2) * FPS), len(mage) - 1)], (1280, 720))
    if TOAST and t > 1.7:  # off: the message arrives in the next scene, on the Grimoire phone
        k = ease((t - 1.7) / 0.35)
        im = Image.fromarray(cv2.cvtColor(f, cv2.COLOR_BGR2RGB)).convert('RGBA')
        layer = Image.new('RGBA', im.size, (0, 0, 0, 0))
        d = ImageDraw.Draw(layer)
        y = int(-150 + 180 * k)
        d.rounded_rectangle((300, y, 980, y + 118), radius=28, fill=(244, 244, 240, 245))
        d.text((336, y + 20), 'Inès · Club Jeux', font=fr_, fill=(85, 85, 79))
        d.text((336, y + 56), 'Tu viens au tournoi vendredi ?', font=fb, fill=(18, 18, 18))
        f = cv2.cvtColor(np.array(Image.alpha_composite(im, layer).convert('RGB')), cv2.COLOR_RGB2BGR)
    return f


composite('Hands_holding_gaming_phone_00b0afd6.mp4', game_screen, 0.2, 3.6, 'broll-gamer', grow=1.06, rect=True)

# ---------- 3 · the morning watch: the desktop prototype on the laptop ----------
desk = cv2.imread(str(ASSETS / 'd-01-defaut.jpg'))


def desk_screen(t):
    h, w = desk.shape[:2]
    y = int(min(t / 3.2, 1) * 0)  # static: the scroll comes in the next scene
    return desk[y:y + h]


composite('Person_rubbing_eyes_at_desk_a2bcc60d.mp4', desk_screen, 0.4, 3.2, 'broll-desk', grow=1.0)

# ---------- 4 · the club evening: announcements on the phone lying on the table ----------
commu = cv2.imread(str(ASSETS / 'm-06-communaute.jpg'))
composite('Hands_moving_board_game_pieces_71365530.mp4', lambda t: commu, 0.0, 4.0, 'broll-club', rotate=True, crop=(300, 190, 1242, 720), grow=1.05, rect=True)
