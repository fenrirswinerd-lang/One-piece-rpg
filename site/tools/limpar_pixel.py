"""Limpa o "pixel falso" do ChatGPT: acha a grade do desenho, reduz cada quadradinho a UM pixel de verdade,
tira o fundo magenta e junta as cores quase iguais.

  python3 tools/limpar_pixel.py entrada.png saida.png [celula=auto] [cores=0] [rec=x0,y0,x1,y1]

Também serve de biblioteca: from limpar_pixel import limpar, tira_de_quadros"""
import sys
import numpy as np, cv2

def chave(rgb):
    """0 = fundo magenta, 1 = desenho (com a mancha rosa da borda já contada como fundo)"""
    r, g, b = (rgb[..., i].astype(np.float32) for i in range(3)); return ~((np.minimum(r, b) - g > 70) & (abs(r - b) < 90))

def grade(rgb, menor=3.0, maior=16.0):
    """tamanho do quadradinho e deslocamento em x e y: a batida (Fourier) das mudanças bruscas de cor"""
    im = rgb.astype(np.float32); sai = []
    for eixo in (1, 0):
        d = np.abs(np.diff(im, axis=eixo)).sum(2); d = (d > 60).sum(0 if eixo == 1 else 1).astype(np.float64); d /= d.max() + 1e-6; n = np.arange(len(d)) + 1; cs = np.arange(menor, maior, .01)
        z = np.array([(d * np.exp(-2j * np.pi * n / c)).sum() for c in cs]); k = int(np.abs(z).argmax()); c = cs[k]; o = (-np.angle(z[k]) / (2 * np.pi) * c) % c; sai.append((float(c), float(o)))
    return sai

def limpar(rgb, celula=None, alvo=None, cores=0, corte=.5):
    """devolve RGBA pequeno. celula = lado do quadradinho na imagem; alvo = (largura, altura) finais"""
    h, w = rgb.shape[:2]; a = chave(rgb); (cx, ox), (cy, oy) = ((celula, 0), (celula, 0)) if celula else grade(rgb)
    if alvo: cx, cy, ox, oy = w / alvo[0], h / alvo[1], 0, 0
    X, Y = np.arange(ox - cx if ox > cx * .5 else ox, w, cx), np.arange(oy - cy if oy > cy * .5 else oy, h, cy); out = np.zeros((len(Y), len(X), 4), np.uint8)
    for j, y in enumerate(Y):
        for i, x in enumerate(X):
            x0, x1, y0, y1 = max(int(round(x + cx * .22)), 0), int(round(x + cx * .78)) + 1, max(int(round(y + cy * .22)), 0), int(round(y + cy * .78)) + 1
            q = rgb[y0:y1, x0:x1].reshape(-1, 3); m = a[y0:y1, x0:x1].reshape(-1)
            if len(q) and m.mean() >= corte: out[j, i, :3] = np.median(q[m], axis=0); out[j, i, 3] = 255
    if cores:
        v = out[..., 3] > 0; Z = cv2.cvtColor(out[..., :3], cv2.COLOR_RGB2LAB)[v].astype(np.float32); _, lab, cen = cv2.kmeans(Z, min(cores, len(Z)), None, (3, 30, .5), 3, cv2.KMEANS_PP_CENTERS); cen = cv2.cvtColor(cen[None].astype(np.uint8), cv2.COLOR_LAB2RGB)[0]; out[..., :3][v] = cen[lab[:, 0]]
    return out

def fase(rgb, c, eixo):
    """deslocamento da grade, sabendo o tamanho do quadradinho"""
    d = np.abs(np.diff(rgb.astype(np.float32), axis=eixo)).sum(2); d = (d > 60).sum(0 if eixo == 1 else 1).astype(np.float64); n = np.arange(len(d)) + 1; return float((-np.angle((d * np.exp(-2j * np.pi * n / c)).sum()) / (2 * np.pi) * c) % c)

def tira_de_quadros(rgb, colunas, linhas, linha, celula, cores=28, margem=1):
    """uma linha da folha de animação → lista de quadros RGBA do mesmo tamanho, com o mesmo recorte e a mesma paleta"""
    h, w = rgb.shape[0] // linhas, rgb.shape[1] // colunas; Q = [rgb[linha * h:(linha + 1) * h, c * w:(c + 1) * w] for c in range(colunas)]; F = []
    for q in Q:
        ox, oy = fase(q, celula, 1), fase(q, celula, 0); nx, ny = int(np.ceil(w / celula)), int(np.ceil(h / celula)); a = chave(q); f = np.zeros((ny, nx, 4), np.uint8)
        for j in range(ny):
            for i in range(nx):
                x, y = ox + (i - (1 if ox > celula / 2 else 0)) * celula, oy + (j - (1 if oy > celula / 2 else 0)) * celula; x0, x1, y0, y1 = (int(round(v)) for v in (x + celula * .2, x + celula * .8 + 1, y + celula * .2, y + celula * .8 + 1)); x0, y0 = max(x0, 0), max(y0, 0)
                p, m = q[y0:y1, x0:x1].reshape(-1, 3), a[y0:y1, x0:x1].reshape(-1)
                if len(p) and m.mean() >= .5: f[j, i, :3] = np.median(p[m], axis=0); f[j, i, 3] = 255
        F.append(f)
    A = np.stack(F); v = A[..., 3] > 0; ys, xs = np.where(v.any(0)); y0, y1, x0, x1 = max(ys.min() - margem, 0), ys.max() + 1 + margem, max(xs.min() - margem, 0), xs.max() + 1 + margem
    if cores:
        Z = cv2.cvtColor(A.reshape(len(F), -1, 4)[..., :3], cv2.COLOR_RGB2LAB).reshape(A.shape[:3] + (3,))[v].astype(np.float32); _, lab, cen = cv2.kmeans(Z, min(cores, len(Z)), None, (3, 30, .5), 3, cv2.KMEANS_PP_CENTERS); cen = cv2.cvtColor(cen[None].astype(np.uint8), cv2.COLOR_LAB2RGB)[0]; B = A[..., :3]; B[v] = cen[lab[:, 0]]; A[..., :3] = B
    return A[:, y0:y1, x0:x1]

if __name__ == '__main__':
    op = dict(a.split('=', 1) for a in sys.argv[3:]); im = cv2.cvtColor(cv2.imread(sys.argv[1]), cv2.COLOR_BGR2RGB)
    if 'rec' in op: x0, y0, x1, y1 = map(int, op['rec'].split(',')); im = im[y0:y1, x0:x1]
    c = op.get('celula', 'auto'); g = grade(im) if c == 'auto' else None; print('grade', g)
    o = limpar(im, None if c == 'auto' else float(c), cores=int(op.get('cores', 0))); cv2.imwrite(sys.argv[2], cv2.cvtColor(o, cv2.COLOR_RGBA2BGRA)); print(o.shape)
