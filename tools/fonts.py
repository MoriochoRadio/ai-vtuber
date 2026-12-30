# 나뉜 글꼴 조각(@fontsource)을 자주 쓰는 한글 2350자와 이 레포의 글자로 추려 한 파일로 합칩니다.
# python3 tools/fonts.py <@fontsource 폴더>
import glob, os, re, sys, tempfile
from fontTools import subset
from fontTools.merge import Merger
from fontTools.ttLib import TTFont
src, root = sys.argv[1], os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
want = {ord(bytes([a, b]).decode('euc-kr')) for a in range(0xB0, 0xC9) for b in range(0xA1, 0xFF)} | set(range(0x20, 0x7F)) | {ord(c) for c in '…·×→←↑↓“”‘’—％℃ㅋㅎㅠㅜㅇㄷㅊㄱㄴㅂㅅㅈㅏㅓㅗㅣ'}
for f in glob.glob(root + '/src/*.js') + glob.glob(root + '/*.html'):
    want |= {ord(c) for c in open(f, encoding='utf-8').read()}
for fam, w, out in (('gasoek-one', 400, 'GasoekOne'), ('gothic-a1', 400, 'GothicA1-400'), ('gothic-a1', 700, 'GothicA1-700')):
    parts, seen, tmp = [], set(), tempfile.mkdtemp()
    files = sorted(glob.glob(f'{src}/{fam}/files/{fam}-*-{w}-normal*.woff2'), key=lambda p: ('latin-' not in p, p))
    for i, p in enumerate(files):
        f = TTFont(p); have = (set(f.getBestCmap()) & want) - seen
        if not have: continue
        seen |= have; o = subset.Options(); o.layout_features = []; o.hinting = False; o.drop_tables += ['GPOS', 'GSUB', 'GDEF', 'gasp']; o.notdef_outline = True
        s = subset.Subsetter(o); s.populate(unicodes=have); s.subset(f); f.flavor = None; q = f'{tmp}/{i}.ttf'; f.save(q); parts.append(q)
    m = Merger().merge(parts); m.flavor = 'woff2'; dst = f'{root}/fonts/{out}.woff2'; m.save(dst); print(out, len(seen), len(want - seen), os.path.getsize(dst) // 1024, 'KB')
