# python3 -I pack.py out_dir target.js name:piece:cell:tris[:side,W,H,x0,y0,x1,y1]...   makes buddata.js: skins squeezed small, and the carving as pictures
import sys, subprocess, numpy as np, zlib, base64, io, json, os
from PIL import Image
import fast_simplification as fs
from scipy import ndimage as nd
O, T = sys.argv[1:3]; S = O + '/sculpt'; run = lambda *a: subprocess.run([S, *map(str, a)], check=True, capture_output=True)
def zz(a): return ((a << 1) ^ (a >> 15)).astype(np.uint16)
def planes(a): a = a.astype(np.uint16); return (a & 255).astype(np.uint8).tobytes() + (a >> 8).astype(np.uint8).tobytes()
blob = b''; head = {}; pics = {}
for spec in sys.argv[3:]:
    f = spec.split(':'); nm, pc, cell, tris = f[0], int(f[1]), float(f[2]), int(f[3]); m = f'{O}/m_{nm}.raw'; run('mesh', pc, cell, m); b = open(m, 'rb').read(); n = int(np.frombuffer(b, np.uint32, 1)[0]); P = np.frombuffer(b, np.float32, n * 3, 4).reshape(-1, 3); I = np.frombuffer(b, np.uint32, -1, 4 + n * 12).reshape(-1, 3)
    if tris and len(I) > tris: P, I = fs.simplify(P.copy(), I.astype(np.int32).copy(), target_count=tris, agg=4)
    def attr(P):
        open(m + 'p', 'wb').write(np.uint32(len(P)).tobytes() + P.astype(np.float32).tobytes()); run('attr', pc, m + 'p', m + 'a'); return np.fromfile(m + 'a', np.float32).reshape(-1, 8)
    A = attr(P)
    if pc < 3: # nobody ever sees the back of him
        nz = A[:, 5]; keep = ~((nz[I[:, 0]] < -0.55) & (nz[I[:, 1]] < -0.55) & (nz[I[:, 2]] < -0.55)); I = I[keep]
    # points in the order they are first used
    fl = I.reshape(-1); u, first, inv = np.unique(fl, return_index=True, return_inverse=True); o = np.argsort(first); rank = np.empty(len(o), int); rank[o] = np.arange(len(o)); idx = rank[inv]; A = A[u[o]]; nv = len(A); assert nv < 65536, (nm, nv)
    lo = A[:, :3].min(0); sz = (A[:, :3].max(0) - lo).max(); q = np.clip(np.round((A[:, :3] - lo) / sz * 65535), 0, 65535).astype(np.int64)
    hw = -1; e = np.empty(len(idx), np.int64)
    for i, x in enumerate(idx):
        if x > hw: hw = x
        e[i] = hw - x if x != hw or i and idx[i] in () else 0
    # index i is: 0 for a new point, else how far back it is. a new point raises the mark
    hw = -1
    for i, x in enumerate(idx):
        if x == hw + 1: e[i] = 0; hw = x
        else: e[i] = hw - x + 1
    N = A[:, 3:6]; N = N / np.linalg.norm(N, axis=1, keepdims=True); d = np.abs(N).sum(1); ox, oy = N[:, 0] / d, N[:, 1] / d; s = N[:, 2] < 0; ax, ay = ox.copy(), oy.copy(); ax[s] = (1 - np.abs(oy[s])) * np.where(ox[s] >= 0, 1, -1); ay[s] = (1 - np.abs(ox[s])) * np.where(oy[s] >= 0, 1, -1)
    k = np.clip(1 - (np.abs(A[:, 7]) - 0.006) / 0.010, 0, 1) * np.clip((N[:, 2] - 0.10) / 0.25, 0, 1); B8 = lambda a: np.clip(np.round(a), 0, 255).astype(np.uint8)
    data = b''.join(planes(zz(np.diff(q[:, c], prepend=0).astype(np.int16))) for c in range(3)) + planes(e) + B8(ax * 127 + 128).tobytes() + B8(ay * 127 + 128).tobytes() + B8(A[:, 6] * 255).tobytes() + B8(k * 255).tobytes()
    head[nm] = dict(o=len(blob), v=nv, i=len(idx), lo=[round(float(x), 5) for x in lo], s=round(float(sz), 5)); blob += data
    for g in f[4:]:
        sd, W, H, *r = g.split(','); W, H = int(W), int(H); run('map', pc, sd, W, H, *r, m + 'm'); M = np.fromfile(m + 'm', np.float32).reshape(H, W, 4); hole = M[..., 3] < -5; ix = nd.distance_transform_edt(hole, return_distances=False, return_indices=True); M = M[ix[0], ix[1]]
        im = np.stack([M[..., 0] * 0.5 + 0.5, M[..., 1] * 0.5 + 0.5, M[..., 2]], -1); im = Image.fromarray(B8(im * 255)); key = nm + ('' if sd == '1' else 'b'); im.save(f'{O}/map_{key}.png'); bf = io.BytesIO(); im.save(bf, 'JPEG', quality=int(os.environ.get('Q', 84)), subsampling=0, optimize=True, progressive=True); pics[key] = bf.getvalue(); head[nm]['m' if sd == '1' else 'mb'] = [float(x) for x in r]
    print(nm, 'points', nv, 'tris', len(idx) // 3, {k: len(v) // 1024 for k, v in pics.items() if k.startswith(nm)})
co = zlib.compressobj(9, zlib.DEFLATED, -15); z = co.compress(blob) + co.flush(); b6 = lambda b: base64.b64encode(b).decode()
js = '// The seated mountain and his monks, made by dev/bud2/pack.py. Skins, and pictures of the carving seen from the front. Nothing here is written by hand\nexport const HEAD=' + json.dumps(head, separators=(',', ':')) + ';\nexport const SKIN="' + b6(z) + '";\nexport const PIC={' + ','.join(f'{k}:"{b6(v)}"' for k, v in pics.items()) + '};\n'
open(T, 'w').write(js); print('skins', len(z) // 1024, 'KB, file', len(js) // 1024, 'KB')
