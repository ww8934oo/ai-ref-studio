#!/usr/bin/env python3
"""Assemble adopted regen images into doll-img/ and hair-img/, rebuild thumbs."""
import glob, os, shutil, sys
from PIL import Image

BASE = os.path.expanduser('~/workspace/ai-ref-studio')
RF = os.path.join(BASE, 'regen-full')
RN = os.path.join(BASE, 'regen-final')

# pose id -> hash prefix of adopted file in regen-full
POSE_RF = {
    'D001': 'd21b17d6', 'D010': 'b9811fd4', 'D013': '1a9d3359', 'D023': 'b2f7ff5e',
    'D025': '3481d292', 'D027': '2769e111', 'D028': '2be35db3', 'D029': 'd3ac109d',
    'D030': '11729949', 'D032': 'b6888499', 'D037': '4e284028', 'D039': 'b66e312a',
    'D040': '0ad46fc2', 'D042': '7d7aade3', 'D043': 'feb4049e', 'D044': 'ab57d183',
    'D045': '80313169', 'D046': '8db152ca', 'D050': '53582334', 'D051': 'b703f5d9',
    'D054': 'bb40bb8b', 'D058': 'd63944bd', 'D060': 'ee19cca5', 'D061': '33a23ee3',
    'D062': '76d524f5', 'D063': '2ad826a4', 'D064': '5c1030a3', 'D065': '4fe5abb2',
    'D066': 'b467a25e', 'D067': 'b0f2d956', 'D068': 'db3f5c39', 'D069': 'f1cc329e',
    'D070': 'ba4e4bc0', 'D071': 'ae6a09ba', 'D072': 'eb7333f6',
    # repairs
    'D009': '2057c838', 'D020': '6860294e', 'D047': 'd99868a8', 'D048': '6e448168',
    'D049': 'bf05d364', 'D052': '24908049', 'D053': '779a5ec0', 'D057': 'f708ad1c',
    # adopted with noted leg drift
    'D021': 'b0d0ef3d',
}
# pose ids whose adopted file is the fixed version in regen-final
POSE_FIXED = ['D002', 'D004', 'D005', 'D006', 'D007', 'D008', 'D011', 'D012',
              'D016', 'D017', 'D026', 'D035', 'D038', 'D041', 'D055', 'D056', 'D059']
# hair number -> hash prefix
HAIR_RF = {
    61: '6364c3e7', 62: 'e4831ffe', 63: 'cfc39768', 64: 'fdb48f0a', 65: '09762b94',
    66: 'e9614626', 67: '61a49de3', 68: '1e62c400', 69: '89821e37', 70: '8f07c27f',
    71: '4dd2f0ad', 72: '48ded2b8', 73: '5138a080', 74: '515b4db0', 75: 'bac8a744',
    76: '140fd68e', 77: 'a8c3eaa7', 78: '28edee81', 79: 'd6a6650d', 80: '9de524a8',
    81: '6ca26a80', 82: 'cf5d62de', 83: 'f0e6e62d', 84: '29f7bddb', 85: '250ee944',
    86: '76f629db', 87: '36303b16', 88: '201f4f8b', 89: '01e9c96c', 90: 'f7a7863b',
    91: '0ef38c37', 92: '0ceaeeda', 93: 'acafd6c4', 94: 'd6cd89d4', 95: 'd20eb445',
    96: '977cbb09', 97: '01d26d4d', 98: '68aed8b7', 99: 'c111ea10', 100: 'd45ce133',
    101: '19c289b9', 102: 'b905eeb0', 103: '08d30ddb', 104: 'e2b8beb1', 105: 'a188869f',
    106: 'a98a88c5', 107: '34fb2e67', 108: '2612b831', 109: '41d95842', 110: '10462a60',
    111: '8d76543b', 112: '602281cf', 113: '42144627', 114: '3acf269c',
}
# explicitly banned files (mislabeled / abandoned drafts)
BANNED = {'6d943971', '00272710', 'a5ecd1cc', 'dde17525', '7bc6a9ab', '7ce0a16e'}

errors = []
installed = []  # (kind, name, srcpath)

def resolve(pattern, label):
    hits = [p for p in glob.glob(pattern) if not any(b in p for b in BANNED)]
    if len(hits) != 1:
        errors.append(f'{label}: expected 1 file, got {len(hits)}: {hits}')
        return None
    return hits[0]

def install(src, dst, label):
    im = Image.open(src)
    if im.size != (1600, 1600):
        errors.append(f'{label}: size {im.size} != 1600x1600 ({src})')
        return
    shutil.copyfile(src, dst)
    installed.append((label, dst))
    # rebuild thumb: 400px wide, q78
    th = im.convert('RGB')
    th.thumbnail((400, 400), Image.LANCZOS)
    tname = os.path.join(BASE, 'thumbs', os.path.basename(dst))
    th.save(tname, 'WEBP', quality=78)

for pid, h in sorted(POSE_RF.items()):
    src = resolve(os.path.join(RF, f'media-generation-doll-{pid.lower()}-0-{h}*.webp'), pid)
    if src:
        install(src, os.path.join(BASE, 'doll-img', f'doll_{pid}.webp'), pid)

for pid in POSE_FIXED:
    src = os.path.join(RN, f'doll_{pid}.webp')
    if not os.path.exists(src):
        errors.append(f'{pid}: fixed file missing {src}')
        continue
    install(src, os.path.join(BASE, 'doll-img', f'doll_{pid}.webp'), pid)

for n, h in sorted(HAIR_RF.items()):
    src = resolve(os.path.join(RF, f'media-generation-hair-{n}-0-{h}*.webp'), f'HAIR-{n}')
    if src:
        install(src, os.path.join(BASE, 'hair-img', f'HAIR-{n}.webp'), f'HAIR-{n}')

print(f'installed: {len(installed)}')
if errors:
    print('ERRORS:')
    for e in errors:
        print(' -', e)
    sys.exit(1)
print('all ok')
