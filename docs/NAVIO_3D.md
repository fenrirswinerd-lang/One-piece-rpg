# O navio do bando em 3D

Todas as folhas da planta (Girar, De fora, A proa, O convés, Por dentro) e as 8 etapas da construção saem do **mesmo modelo 3D**. Por isso o que está num lugar numa folha está no mesmo lugar nas outras.

- **Molde:** `navio_v15` (Blender, por script). Fica no cofre do Obsidian do Fenrir, em `09 Para o GPT/imagens/mesa-one-piece/navio-moldes/`. Tem também em GLB, para abrir em qualquer visor 3D.
- **De onde veio:** largura e proporção do modelo do GPT (Leva 11, R1), jeito de detalhar do modelo do Claude.
- **Traço:** a linha é tirada do modelo e tremida de leve, sempre igual, para não ferver ao girar. O sombreado é hachura.
- **No lápis**, a imagem é branca e some no papel (`mix-blend-mode: multiply`). **Com cor**, a figura vem recortada.

| Arquivo em `site/assets` | O que é |
|---|---|
| `planta_1` a `planta_4` (e `…c` com cor) | as folhas |
| `obra_1` a `obra_8` (e `…c`) | as etapas da construção |
| `giro/00` a `47`, `girocor/00` a `47` | o navio girando, 48 ângulos |
| `navio_popa`, `cena_navio_proa`, `navio_bando_0` a `3`, `anim_navio_bando` | pixel art do GPT, limpa para o site |

**Onde clicar:** as posições das partes (`PT_PARTES`) e dos vãos (`PT_LUGARES`) em `71d-planta.js` foram calculadas pelo modelo. Se o modelo mudar, é preciso calcular de novo.

**Trocar a cor:** são 6 paletas prontas (natural, escura, mar, vinho, clara, noite). Mudar a cor não mexe nas folhas do lápis, só nas que terminam em `c` e na pasta `girocor`.
