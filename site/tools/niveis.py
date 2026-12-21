"""O que cada Estilo de Combate dá em cada nível, tirado do texto do Livro do Jogador 2.1 (data/livro_texto.json)
e da lista de características e Técnicas do catálogo (data/catalogo_extra.json). Vai junto no catalogo.js.
Saída por estilo: [{nv, n (nome), pai (característica de onde vem, se for parte de outra), pg, t (resumo curto), esc (é escolha?)}]."""
import json, re, unicodedata
from pathlib import Path

D = Path(__file__).resolve().parent.parent / 'data'
ORD = r'(\d{1,2})º'

def sem(s):
    s = unicodedata.normalize('NFD', str(s or '')).encode('ascii', 'ignore').decode().lower()
    return re.sub(r'[^a-z0-9]+', ' ', s).strip()

def resumo(txt, maxc=230):
    """primeiras frases até ~maxc caracteres, sem cortar no meio da palavra; tira o "A partir do 5º nível," do começo"""
    txt = re.sub(r'\s+', ' ', txt).strip()
    txt2 = re.sub(r'^(?:A partir do|No|Ao atingir o|Quando atingir o)\s+\d{1,2}º\s+nível(?:\s+de\s+[^,]{2,30})?,\s*', '', txt)
    if txt2 != txt and txt2: txt = txt2[0].upper() + txt2[1:]
    frases = re.split(r'(?<=[.!?])\s+(?=[A-ZÀ-Ý“"(])', txt)
    out = ''
    for f in frases:
        if not out: out = f
        elif len(out) + 1 + len(f) <= maxc: out += ' ' + f
        else: break
    if len(out) > maxc + 40:
        out = out[:maxc].rsplit(' ', 1)[0].rstrip(',;:') + '…'
    out = re.sub(r'(crítico de )(1[5-9])(20)\b', r'\1\2–\3', out)          # "19–20" que o PDF juntou em "1920"
    out = re.sub(r',\s\d{1,3}\s(?=[a-zà-ú])', ', ', out)                     # número de página perdido no meio da frase
    return out

ESCOLHA = re.compile(r'\b(escolh[aeo]|à sua escolha|decis[aã]o fundamental|pode optar|selecion[ae])', re.I)
SUB = re.compile(r'(?:(?<=^)|(?<=[.;:!?]\s))([A-ZÀ-Ý][^:.;!?]{2,42}?):\s*(?:No|A partir do|Ao atingir o|Quando atingir o)\s+' + ORD + r'\s+nível', re.U)

def niveis_livro(cat, liv):
    tit, P = liv['tit'], liv['p']
    T = lambda x: tit[x[1]] if x[1] is not None and x[1] < len(tit) else ''
    ests = sorted(cat['livro'], key=lambda e: int(re.search(r'\d+', e['pg']).group()))
    ini = [int(re.search(r'\d+', e['pg']).group()) for e in ests] + [113]
    out = {}
    for i, e in enumerate(ests):
        a, b = ini[i], ini[i + 1] - 1
        par = [x for x in P if a <= x[0] <= b]
        itens, vistos = [], set()
        def add(nv, n, pg, t, pai=None, esc=False, k='carac'):
            chave = (nv, sem(n), sem(pai))
            if chave in vistos: return
            vistos.add(chave); itens.append({'nv': nv, 'n': n, 'pai': pai, 'pg': pg, 't': t, 'esc': esc, 'k': k})
        # características com nível (e as opções sem nível ficam presas à anterior)
        ult = None
        for c in e['carac']:
            ps = [x for x in par if sem(T(x)) == sem(c['n'])]
            pg = ps[0][0] if ps else a
            txt = ' '.join(x[2] for x in ps[:2])
            if c['nv'] is None:
                tab = re.match(r'(Tamanho do Objeto|Resultado do Dado|Nível\s)', txt) or ' Custo ' in txt[:60]
                if ult and sem(c['n']) != sem(ult['n']): ult.setdefault('ops', []).append({'n': c['n'], 'pg': pg, 't': '' if tab else resumo(txt, 160)})
                continue
            nvs = [c['nv']]
            m = re.search(r'novamente no ((?:\d{1,2}º(?:,\s*|\s+e\s+)?)+)', txt)
            if m: nvs += [int(x) for x in re.findall(r'(\d{1,2})º', m.group(1))]
            esc = bool(ESCOLHA.search(txt[:400])) or 'AVA' in c['n']
            for k, nv in enumerate(sorted(set(nvs))):
                add(nv, c['n'], pg, resumo(txt), esc=esc, k='carac' if k == 0 else 'repete')
            ult = itens[-1] if itens else None
            # partes que chegam em outro nível dentro da característica ("Sentido de Perigo: No 6º nível de Atirador, ...")
            for x in ps:
                for m in SUB.finditer(x[2]):
                    nome, nv = m.group(1).strip(), int(m.group(2))
                    if nv == c['nv']: continue
                    resto = x[2][m.start():]
                    prox = SUB.search(resto, 1)
                    trecho = resto[: prox.start()] if prox else resto
                    trecho = re.sub(r'^[^:]+:\s*', '', trecho)
                    add(nv, nome, x[0], resumo(trecho, 200), pai=c['n'], esc=bool(ESCOLHA.search(trecho[:300])), k='parte')
        # Técnicas (tabela do estilo)
        tp = [x for x in par if sem(T(x)) == 'tecnicas']
        tpg = tp[0][0] if tp else a
        tc, ta = {}, {}
        for row in e.get('tecs', []):
            nv, grau, comb, nva, aux, cam = (list(row) + [None] * 6)[:6]
            if nv: tc.setdefault((nv, grau), []).append((cam, comb))
            if nva: ta.setdefault(nva, []).append((cam, aux))
        lista = lambda xs: ' ou '.join(f'{n} ({c})' if c and len(xs) > 1 else n for c, n in xs)
        for (nv, grau), xs in sorted(tc.items()):
            add(nv, f'Técnica de Combate de {grau}º grau', tpg, f'A do livro: {lista(xs)}. Ou crie a sua, com o mestre aprovando.', esc=True, k='tec')
        for nv, xs in sorted(ta.items()):
            add(nv, 'Técnica Auxiliar', tpg, f'A do livro: {lista(xs)}. Ou crie a sua, com o mestre aprovando.', esc=True, k='aux')
        itens.sort(key=lambda x: (x['nv'], {'carac': 0, 'repete': 1, 'parte': 2}.get(x['k'], 3)))
        out[e['id']] = {'nome': e['nome'], 'pg': a, 'dv': e['dv'], 'itens': itens}
    return out

def niveis_exclusivos(cat):
    out = {}
    for e in cat['estilos']:
        itens, vistos = [], set()
        for b in e['blocos']:
            if b.get('k') != 'regra': continue
            ps = [p for p in b.get('p', []) if isinstance(p, str)]
            if not ps: continue
            txt = ' '.join(ps[:2]); nome = b['t']
            m = re.match(r'(?:A partir do|No|Quando você atinge o)\s+' + ORD + r'\s+nível', txt)
            if not m: continue
            nvs = [int(m.group(1))]
            mm = re.search(r'novamente no ((?:\d{1,2}º(?:,\s*|\s+e\s+)?)+)', txt)
            if mm: nvs += [int(x) for x in re.findall(r'(\d{1,2})º', mm.group(1))]
            for nv in sorted(set(nvs)):
                if (nv, nome) in vistos: continue
                vistos.add((nv, nome)); itens.append({'nv': nv, 'n': nome, 'pai': None, 'pg': None, 't': resumo(txt), 'esc': bool(ESCOLHA.search(txt[:400])) or 'AVA' in nome, 'k': 'carac'})
            for p in ps:
                for m2 in SUB.finditer(p):
                    nome2, nv = m2.group(1).strip(), int(m2.group(2))
                    if nv == nvs[0] or (nv, nome2) in vistos: continue
                    resto = p[m2.start():]; prox = SUB.search(resto, 1)
                    trecho = re.sub(r'^[^:]+:\s*', '', resto[: prox.start()] if prox else resto)
                    vistos.add((nv, nome2)); itens.append({'nv': nv, 'n': nome2, 'pai': nome, 'pg': None, 't': resumo(trecho, 200), 'esc': False, 'k': 'parte'})
            for p in b.get('p', []):
                if isinstance(p, dict) and p.get('tab') and 'GRAU' in [str(c).upper() for c in p['tab'][0]]:
                    for r in p['tab'][1:]:
                        r = (r + [''] * 5)[:5]
                        nv = re.search(r'\d+', r[0] or ''); gr = re.search(r'\d+', r[1] or ''); nva = re.search(r'\d+', r[3] or '')
                        if nv and r[2]: itens.append({'nv': int(nv.group()), 'n': f'Técnica de Combate de {gr.group() if gr else "?"}º grau', 'pai': None, 'pg': None, 't': f'A do livro: {r[2]}. Você também pode criar a sua com o mestre.', 'esc': True, 'k': 'tec'})
                        if nva and r[4] and r[4] != '-': itens.append({'nv': int(nva.group()), 'n': 'Técnica Auxiliar', 'pai': None, 'pg': None, 't': f'A do livro: {r[4]}.', 'esc': True, 'k': 'aux'})
        itens.sort(key=lambda x: (x['nv'], {'carac': 0, 'parte': 2}.get(x['k'], 3)))
        out[e['id']] = {'nome': e['nome'], 'pg': None, 'dv': e['dv'], 'itens': itens, 'exclusivo': True}
    return out

def niveis():
    cat = json.loads((D / 'catalogo_extra.json').read_text())
    liv = json.loads((D / 'livro_texto.json').read_text())['LJ']
    r = niveis_livro(cat, liv); r.update(niveis_exclusivos(cat))
    for v in r.values():   # enxuga: tira chave vazia
        for x in v['itens']:
            for k in [k for k, val in x.items() if val in (None, False, '', [])]: del x[k]
            if x.get('k') == 'carac': del x['k']
    return r

if __name__ == '__main__':
    import sys
    r = niveis()
    alvo = sys.argv[1] if len(sys.argv) > 1 else None
    for k, v in r.items():
        if alvo and k != alvo: continue
        print('==', k, v['nome'], 'p.', v['pg'], v['dv'], len(v['itens']), 'itens')
        for x in v['itens']:
            print(f"  {x['nv']:>2} {'*' if x.get('esc') else ' '} {x.get('k', 'carac')[:8]:8} {x['n'][:38]:38} {('← ' + x['pai'][:22]) if x.get('pai') else '':24} p.{x.get('pg')} | {x.get('t', '')[:110]}")
            for o in x.get('ops', []): print(f"          opção: {o['n']} p.{o['pg']} | {o['t'][:90]}")
