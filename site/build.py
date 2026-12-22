"""Monta a Mesa One Piece.

1) dist/site/   -> pasta para a Netlify (index.html + estilo.css + app.js + dados.js + fb.js + config.js + assets/ + sons/)
2) dist/previa/ -> a mesma coisa sem o Firebase: é a prévia do Artifact (só modo de teste)
3) python3 build.py unico -> também monta dist/previa.html, tudo num arquivo só
4) python3 build.py pacote -> também monta dist/pacote/, a prévia em 10 arquivos (é a que vai para o Artifact)
"""
import base64, hashlib, json, pathlib, re, shutil, sys

R = pathlib.Path(__file__).parent
A, D, SRC, OUT = R / 'assets', R / 'data', R / 'src', R / 'dist'
SITE = OUT / 'site'
FB = R / 'vendor' / 'fb.js'   # Firebase (esbuild), copiado do site publicado
CONFIG = R / 'vendor' / 'config.js'   # config do Firebase do projeto (vai pública no site de qualquer jeito)
DADOFIS = R / 'vendor' / 'dadofis.js'  # motor do dado com física (three + cannon-es, MIT), gerado por esbuild
if SITE.exists():
    shutil.rmtree(SITE)
(SITE / 'assets').mkdir(parents=True)
(SITE / 'fonts').mkdir()

def h(b):
    return hashlib.sha1(b).hexdigest()[:8]

def uri(p):
    return f'data:image/webp;base64,' + base64.b64encode(p.read_bytes()).decode()

def js(o):  # JSON seguro dentro de <script>
    return json.dumps(o, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')

manifest = json.loads((A / 'manifest.json').read_text())
webps = sorted(A.glob('*.webp'))
usados = set()
for grupo in ('icons', 'anims', 'images', 'tex', 'ui', 'tiras'):
    for v in manifest[grupo].values():
        if 'files' in v:
            usados.update(v['files'].values())
        else:
            usados.add(v['file'])
webps = [p for p in webps if p.name in usados or p.name.startswith('tex_')]

# endereços: arquivo separado na Netlify (com versão) ou embutido na prévia
url_site = {}
for p in webps:
    b = p.read_bytes()
    shutil.copy(p, SITE / 'assets' / p.name)
    url_site[p.name] = f'assets/{p.name}?v={h(b)}'
url_prev = {p.name: uri(p) for p in webps}

# modelos para baixar (ficha de PdN em branco) — só no site publicado
(SITE / 'modelos').mkdir(exist_ok=True)
for p in (pathlib.Path(__file__).parent / 'modelos').glob('*.xlsx'):
    shutil.copy(p, SITE / 'modelos' / p.name)

# sons do site (originais nossos e do GPT): arquivo solto, baixado só quando toca ou quando a mesa abre
(SITE / 'sons').mkdir()
url_sons = {}
for p in sorted((A / 'sons').glob('*.mp3')):
    shutil.copy(p, SITE / 'sons' / p.name)
    url_sons[p.stem] = f'sons/{p.name}?v={h(p.read_bytes())}'

FONTES = [  # (família, arquivo, peso, estilo) — todas SIL OFL
    ('Jersey 20', 'jersey-20-latin-400-normal.woff2', '400', 'normal'),
    ('Silkscreen', 'silkscreen-latin-400-normal.woff2', '400', 'normal'),
    ('Silkscreen', 'silkscreen-latin-700-normal.woff2', '700', 'normal'),
    ('Beli Pixel', 'beli-pixel.woff2', '400', 'normal'),
    ('Jersey 10', 'jersey-10-latin-400-normal.woff2', '400', 'normal'),
    ('Pixelify Sans', 'pixelify-sans-latin-wght-normal.woff2', '400 700', 'normal'),
    ('Atkinson Hyperlegible', 'atkinson-hyperlegible-latin-400-normal.woff2', '400', 'normal'),
    ('Atkinson Hyperlegible', 'atkinson-hyperlegible-latin-400-italic.woff2', '400', 'italic'),
    ('Atkinson Hyperlegible', 'atkinson-hyperlegible-latin-700-normal.woff2', '700', 'normal'),
    ('Atkinson Hyperlegible', 'atkinson-hyperlegible-latin-700-italic.woff2', '700', 'italic'),
]
def fontes(embutir):
    out = ''
    for fam, arq, peso, estilo in FONTES:
        b = (A / 'fonts' / arq).read_bytes()
        if embutir:
            src = 'data:font/woff2;base64,' + base64.b64encode(b).decode()
        else:
            shutil.copy(A / 'fonts' / arq, SITE / 'fonts' / arq)
            src = f'fonts/{arq}?v={h(b)}'
        out += f"@font-face{{font-family:'{fam}';src:url({src}) format('woff2');font-weight:{peso};font-style:{estilo};font-display:swap}}\n"
        if fam == 'Jersey 20':   # botões, menus e legendas: a Pixelify confundia (C parece O cortado, Z parece 2, 7 parece 1). A Jersey, um pouco maior, lê bem no mesmo espaço
            out += f"@font-face{{font-family:'Legenda';src:url({src}) format('woff2');font-weight:400 700;font-style:normal;font-display:swap;size-adjust:126%}}\n"
    return out

def css(embutir):
    c = fontes(embutir) + '\n'.join((SRC / n).read_text() for n in ('style.css', 'mesa.css', 'palco.css', 'navio.css'))
    for nome in ('madeira', 'pergaminho', 'mar'):
        f = f'tex_{nome}.webp'
        c = c.replace(f'__TEX_{nome.upper()}__', '"' + (url_prev[f] if embutir else url_site[f].replace('assets/', '')) + '"')
    assert '__TEX_' not in c
    return c

# a lore do mestre NUNCA vai na pasta publicada: quem abrisse o código leria. Lá vai só o sorteio (nomes e listas soltas).
# O arquivo lore_do_mestre.json fica fora do repositório (o mestre põe na conta dele pelo Escudo de lore). Se estiver aqui, entra só na prévia.
LORE_MESTRE = R / 'lore_do_mestre.json'
def lore(previa):
    g = {'gerador': json.loads((D / 'gerador.json').read_text())}
    return {**(json.loads(LORE_MESTRE.read_text()) if previa and LORE_MESTRE.exists() else {}), **g}

def dados(assets, previa=False):
    return '\n'.join([
        'window.ASSETS=' + js(assets) + ';',
        'window.SONS=' + js(url_sons) + ';',
        'window.MANIFEST=' + js(manifest) + ';',
        'window.MONS=' + js(json.loads((D / 'inimigos.json').read_text())) + ';',
        'window.DEMO=' + js(json.loads((D / 'demo_amy.json').read_text())) + ';',
        'window.BLOCKS=' + js(json.loads((D / 'blocks.json').read_text())) + ';',
        'window.ESCUDO=' + js(json.loads((D / 'escudo.json').read_text())) + ';',
        'window.PROFS=' + js(json.loads((D / 'profissoes.json').read_text())) + ';',
        'window.TABGN=' + js(json.loads((D / 'tabelas_gn.json').read_text())) + ';',
        'window.LORE=' + js(lore(previa)) + ';',
        'window.GLOSS=' + js(json.loads((D / 'glossario.json').read_text())) + ';',
        'window.NOVIDADES=' + js((SRC / 'novidades.md').read_text()) + ';',   # o mesmo texto do UPDATE_LOG_JOGADORES.md
    ])

def catalogo():  # frutas, estilos exclusivos e espécie nova: arquivo à parte, carregado só quando alguém abre o Catálogo
    import sys; sys.path.insert(0, str(R / 'tools')); import niveis   # o que cada estilo dá em cada nível (guia de subir de nível)
    return 'window.CATALOGO=' + js({'frutas': json.loads((D / 'frutas.json').read_text()), 'extra': json.loads((D / 'catalogo_extra.json').read_text()), 'niveis': niveis.niveis()}) + ';'

def livro():  # texto dos livros para a busca do Pergunte ao livro: arquivo à parte, baixado só na primeira pergunta
    return 'window.LIVRO=' + js(json.loads((D / 'livro_texto.json').read_text())) + ';'

partes = []
for p in sorted((SRC / 'app').glob('*.js')):
    partes.append(f'/* ── {p.name} ── */\n' + p.read_text())
app = '(() => {\n' + '\n'.join(partes) + '\n})();'

# ───── 1) pasta da Netlify ─────
css_site = css(False)
# no site, as texturas ficam em assets/ e o CSS fica na raiz: corrige o caminho
css_site = re.sub(r'url\("(tex_[a-z]+\.webp\?v=[0-9a-f]+)"\)', r'url("assets/\1")', css_site)
giro, girocor = (f'window.{n}=' + js(['data:image/webp;base64,' + base64.b64encode(p.read_bytes()).decode() for p in sorted((A / d).glob('*.webp'))]) + ';' for n, d in (('GIRO', 'giro'), ('GIROCOR', 'girocor')))   # o navio em 48 ângulos, baixado só ao abrir
arquivos = {
    'giro.js': giro.encode(),
    'girocor.js': girocor.encode(),
    'estilo.css': css_site.encode(),
    'dados.js': dados(url_site).encode(),
    'app.js': app.encode(),
    'fb.js': FB.read_bytes(),
    'config.js': CONFIG.read_bytes(),
    'catalogo.js': catalogo().encode(),
    'livro.js': livro().encode(),
    'dadofis.js': DADOFIS.read_bytes(),
}
for nome, b in arquivos.items():
    (SITE / nome).write_bytes(b)
v = {n: h(b) for n, b in arquivos.items()}
tpl = (SRC / 'template.html').read_text()
index = f'''<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#3a2414">
<title>Mesa One Piece</title>
<meta name="description" content="Mesa online da nossa campanha de One Piece RPG: fichas, dados, música, ilhas, diário e o controle do mestre.">
<link rel="icon" href="{url_site['peca_leme.webp']}">
<link rel="stylesheet" href="estilo.css?v={v['estilo.css']}">
</head>
<body>
{tpl}
<script src="config.js?v={v['config.js']}"></script>
<script src="fb.js?v={v['fb.js']}"></script>
<script>window.CATALOGO_URL="catalogo.js?v={v['catalogo.js']}";window.LIVRO_URL="livro.js?v={v['livro.js']}";window.DADOFIS_URL="dadofis.js?v={v['dadofis.js']}";window.GIRO_URL={{giro:"giro.js?v={v['giro.js']}",girocor:"girocor.js?v={v['girocor.js']}"}};</script>
<script src="dados.js?v={v['dados.js']}"></script>
<script src="app.js?v={v['app.js']}"></script>
</body>
</html>
'''
(SITE / 'index.html').write_text(index)
(SITE / '_headers').write_text('/assets/*\n  Cache-Control: public, max-age=31536000, immutable\n/fonts/*\n  Cache-Control: public, max-age=31536000, immutable\n/sons/*\n  Cache-Control: public, max-age=31536000, immutable\n/*.js\n  Cache-Control: public, max-age=0, must-revalidate\n')

# ───── 2) prévia (Artifact): a mesma pasta, sem o Firebase = modo de teste ─────
PREVIA = OUT / 'previa'
if PREVIA.exists():
    shutil.rmtree(PREVIA)
shutil.copytree(SITE, PREVIA, ignore=shutil.ignore_patterns('fb.js', 'config.js', '_headers', 'index.html', 'modelos'))
META = '<meta name="claude:search" content="Prévia do site Mesa One Piece, a mesa online de RPG de One Piece de uma tripulação de amigos. Modo de teste: abra uma aba como mestre e outra como jogador para ver dados, fichas, Quadro, navio e efeitos na tela. Visual em pixel art de jogo de piratas.">\n<meta name="claude:viewport-fit-sides" content="cover">\n'
prev = re.sub(r'<script src="(config|fb)\.js[^>]*></script>\n', '', index).replace('<link rel="icon"', META + '<link rel="icon"', 1)
assert 'fb.js' not in prev and 'config.js' not in prev
prev_dados = dados(url_site, True).encode(); (PREVIA / 'dados.js').write_bytes(prev_dados)
prev = prev.replace(f"dados.js?v={v['dados.js']}", f'dados.js?v={h(prev_dados)}')
assert not any(x in arquivos['dados.js'].decode() for x in ('Grisk', 'Orvald', 'Barnacle')), 'a lore do mestre vazou para o site publicado'
(PREVIA / 'index.html').write_text(prev)
if 'unico' in sys.argv:   # tudo num arquivo só (cuidado: o Artifact aceita até 16 MiB por página)
    previa = ('<!doctype html>\n<html lang="pt-BR">\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>Mesa One Piece</title>\n<meta name="claude:search" content="Prévia do site Mesa One Piece, a mesa online de RPG de One Piece de uma tripulação de amigos. Modo de teste: abra uma aba como mestre e outra como jogador para ver dados, fichas, Quadro, falas de NPC e efeitos na tela. Visual em pixel art de jogo de piratas.">\n<meta name="claude:viewport-fit-sides" content="cover">\n'
              f'<style>\n{css(True)}\n</style>\n{tpl}\n<script>\n{dados(url_prev, True)}\n{catalogo().replace("</", "<\\/")}\n</script>\n<script>\n{DADOFIS.read_text().replace("</script", "<\\/script")}\n</script>\n<script>\n{app.replace("</script", "<\\/script")}\n</script>\n')
    (OUT / 'previa.html').write_text(previa)
    # prévia só para teste local (não vai para o Artifact: passa do limite de tamanho): igual, com o texto do livro embutido
    (OUT / 'previa_livro.html').write_text(previa.replace('<script>\nwindow.ASSETS=', '<script>\n' + livro().replace('</', '<\\/') + '\nwindow.ASSETS=', 1))

if 'pacote' in sys.argv:   # a prévia em poucos arquivos (o Artifact aceita 256 por envio): as artes vão dentro de 4 scripts
    PAC = OUT / 'pacote'
    if PAC.exists():
        shutil.rmtree(PAC)
    PAC.mkdir()
    partes_img, tam = [{} for _ in range(4)], [0] * 4
    for k, u in sorted(url_prev.items(), key=lambda x: -len(x[1])):   # divide em quatro pedaços do mesmo peso
        i = tam.index(min(tam)); partes_img[i][k] = u; tam[i] += len(u)
    for i, x in enumerate(partes_img, 1):
        (PAC / f'arte{i}.js').write_text('window.ASSETS=Object.assign(window.ASSETS||{},' + js(x) + ');window.__carga&&window.__carga();')
    som64 = {p.stem: 'data:audio/mpeg;base64,' + base64.b64encode(p.read_bytes()).decode() for p in sorted((A / 'sons').glob('*.mp3'))}
    linhas = dados(url_prev, True).split('\n'); assert linhas[0].startswith('window.ASSETS=') and linhas[1].startswith('window.SONS=')
    (PAC / 'dados.js').write_text('\n'.join(['window.SONS=' + js(som64) + ';'] + linhas[2:]) + '\nwindow.__carga&&window.__carga();')
    # os sons que o mestre já usa na mesa dele: só na prévia (que é dele); nunca no site nem no repositório
    (PAC / 'sons').mkdir(); teste = []
    for i, p in enumerate(sorted((R / 'sons_do_mestre').glob('*.mp3')), 1):
        cat, nome = p.stem.split('__', 1); h = hashlib.md5(p.read_bytes()).hexdigest()[:8]; shutil.copy(p, PAC / 'sons' / f'{h}.mp3'); teste.append({'id': f'meu{h}', 'nome': nome, 'cat': cat, 'tipo': 'audio/mpeg', 'tam': p.stat().st_size, 'partes': 1, 'dono': 'mestre', 'em': i, 'url': f'sons/{h}.mp3'})
    with open(PAC / 'dados.js', 'a') as f: f.write('\nwindow.ARQ_TESTE=' + js(teste) + ';')
    if (R / 'sons_do_mestre/jornal.json').exists():   # a edição que está no ar, para testar o jornal novo com ela
        with open(PAC / 'dados.js', 'a') as f: f.write('\nwindow.JORNAL_TESTE=' + (R / 'sons_do_mestre/jornal.json').read_text().replace('</', '<\\/') + ';')
    (PAC / 'estilo.css').write_text(css(True))
    for n, c in (('app.js', app), ('catalogo.js', catalogo()), ('livro.js', livro()), ('giro.js', giro), ('girocor.js', girocor), ('dadofis.js', DADOFIS.read_text())):
        (PAC / n).write_text(c)
    carga = ('<div id="carga" style="position:fixed;inset:0;z-index:99999;display:grid;place-content:center;gap:10px;text-align:center;background:#2a180d;color:#f6ead0;font:18px/1.4 Verdana,sans-serif">Abrindo a mesa… <span id="carga-n">0 de 5</span></div>'
             "<script>window.__carga=(()=>{let n=0;return()=>{const e=document.getElementById('carga-n');n++;if(e)e.textContent=n+' de 5'}})();</script>")
    scripts = ''.join(f'<script src="arte{i}.js"></script>\n' for i in range(1, 5)) + '<script src="dados.js"></script>\n<script>window.CATALOGO_URL="catalogo.js";window.LIVRO_URL="livro.js";window.DADOFIS_URL="dadofis.js";document.getElementById("carga").remove();</script>\n<script src="app.js"></script>'
    (PAC / 'index.html').write_text(f'''<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<title>Mesa One Piece</title>
{META}<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="stylesheet" href="estilo.css">
</head>
<body>
{carga}
{tpl}
{scripts}
</body>
</html>
''')

tot = sum(f.stat().st_size for f in SITE.rglob('*') if f.is_file())
print('site:', len(list(SITE.rglob('*'))), 'arquivos,', round(tot / 1024), 'KB · prévia:', len([f for f in PREVIA.rglob('*') if f.is_file()]), 'arquivos')
