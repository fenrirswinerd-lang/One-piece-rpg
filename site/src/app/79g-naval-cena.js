/* ═══════════ BATALHA NAVAL: a cena em volta da regra ═══════════
   Três coisas pequenas, todas da mesa (nenhuma é do livro), para a batalha ter história e não só tiro:
   · MAR DO COMBATE  o mestre põe rochedo, neblina ou redemoinho no mapa e arrasta. Rochedo tapa o tiro. Neblina no caminho: desvantagem.
                     Redemoinho: quem termina a rodada dentro perde 6 nós e gira 45°.
   · LANCE           uma vez por batalha, cada jogador escreve UMA frase do que o personagem dele faz. O mestre lê, narra e, se quiser,
                     dá um empurrão: vantagem no próximo tiro, +3 na CR até a vez do navio, ou +6 nós. Ou só narra.
   · E ELES?         o navio inimigo com metade do casco ou menos: o mestre escolhe se luta, foge ou se rende. O "Agir sozinho" obedece.
   Tudo mora no estado da batalha (b.mar, b.lances, n.atitude, n.vant, n.escora), então vai junto na cópia que os jogadores veem. */
const MR_TIPO = { rocha: ['Rochedo', 'Tapa o tiro', 0.05], neblina: ['Neblina', 'Tiro que passa por ela: desvantagem', 0.13], redemoinho: ['Redemoinho', 'Quem para dentro perde 6 nós e gira', 0.08] };
const mrDe = b => (b && b.mar) || [];
/* a linha do tiro passa por algum obstáculo deste tipo? */
function mrNoCaminho(b, A, T, tipo) {
  const dx = T.x - A.x, dy = T.y - A.y, L2 = dx * dx + dy * dy || 1;
  return mrDe(b).find(o => { if (o.k !== tipo) return false; const t = clamp(((o.x - A.x) * dx + (o.y - A.y) * dy) / L2, 0, 1); return Math.hypot(A.x + dx * t - o.x, A.y + dy * t - o.y) < o.r * 0.9; }) || null;
}
/* vantagem e desvantagem do tiro: longe, neblina, pedido do mestre e lance. Uma de cada lado se anulam */
function bnModo(b, A, T, longe, pedido) { const ruim = longe || pedido === 'desv' || !!mrNoCaminho(b, A, T, 'neblina'), boa = pedido === 'vant' || !!A.vant; return ruim && boa ? '' : ruim ? 'desv' : boa ? 'vant' : ''; }
const mrSVG = b => !mrDe(b).length ? '' : '<defs><radialGradient id="mr-nv"><stop offset="0" stop-color="#f2f6f6" stop-opacity=".9"/><stop offset=".55" stop-color="#e4ecee" stop-opacity=".6"/><stop offset="1" stop-color="#dde8ea" stop-opacity="0"/></radialGradient></defs>' + mrDe(b).map(o => { const r = o.r, p = (n, f) => Array.from({ length: n }, (_, i) => { const a = i / n * 2 * Math.PI, q = r * f[i % f.length]; return `${(Math.cos(a) * q).toFixed(1)},${(Math.sin(a) * q).toFixed(1)}`; }).join(' ');
  const c = o.k === 'rocha' ? `<ellipse class="mr-espuma" rx="${r * 1.15}" ry="${r * 1.05}"/><polygon class="mr-r1" points="${p(9, [1, .82, .95, .75])}"/><polygon class="mr-r2" points="${p(7, [.62, .45, .58])}" transform="translate(${-r * .12},${-r * .14})"/>`
    : o.k === 'neblina' ? [[-.4, .1, .8], [.4, -.12, .85], [0, .32, .75], [-.05, -.32, .8], [.15, .05, .9]].map(([x, y, q], i) => `<circle class="mr-n" style="animation-delay:-${i * 2.3}s" cx="${x * r}" cy="${y * r}" r="${q * r}"/>`).join('')
      : `<g class="mr-gira"><circle class="mr-w" r="${r}"/><circle class="mr-w" r="${r * .68}" stroke-dasharray="${r * 1.6} ${r * .5}"/><circle class="mr-w" r="${r * .38}" stroke-dasharray="${r * .9} ${r * .35}"/></g>`;
  return `<g class="mr mr-${o.k}" data-mr="${o.id}" transform="translate(${o.x.toFixed(1)},${o.y.toFixed(1)})"><title>${MR_TIPO[o.k][0]}</title>${c}</g>`; }).join('');
ACT['mr-por'] = el => { if (!souMestre()) return; const k = el.dataset.k; if (!MR_TIPO[k]) return;
  bnMuda(b => { const W = b.mapa || 600, i = mrDe(b).length; if (i >= 12) return toast('Já tem 12 coisas no mar. Tire alguma antes.'); b.mar = mrDe(b).concat({ id: uid(), k, r: Math.round(W * MR_TIPO[k][2]), x: W * (0.42 + 0.08 * (i % 3)), y: W * 2 / 3 * (0.3 + 0.16 * (i % 4)) }); }); };
ACT['mr-tirar'] = el => { if (souMestre()) bnMuda(b => { b.mar = mrDe(b).filter(o => o.id !== el.dataset.id); }); };
ACT['mr-tam'] = el => { if (souMestre()) bnMuda(b => { const o = mrDe(b).find(x => x.id === el.dataset.id); if (o) o.r = clamp(o.r * (+el.dataset.d > 0 ? 1.25 : 0.8), 8, 300); }); };
/* arrastar */
let mrPega = null;
document.addEventListener('pointerdown', ev => { const g = ev.target.closest && ev.target.closest('.mr'); if (!g || !souMestre() || ev.target.closest('.bn-navio')) return; const p = bnPonto(ev), o = mrDe(bn()).find(x => x.id === g.dataset.mr); if (!p || !o) return; ev.preventDefault(); mrPega = { id: o.id, dx: o.x - p.x, dy: o.y - p.y, x: o.x, y: o.y }; });
document.addEventListener('pointermove', ev => { if (!mrPega) return; const p = bnPonto(ev), g = document.querySelector(`.mr[data-mr="${mrPega.id}"]`); if (!p || !g) return; const W = bn().mapa || 600; mrPega.x = clamp(p.x + mrPega.dx, 0, W); mrPega.y = clamp(p.y + mrPega.dy, 0, W * 2 / 3); mrPega.foi = true; g.setAttribute('transform', `translate(${mrPega.x.toFixed(1)},${mrPega.y.toFixed(1)})`); });
document.addEventListener('pointerup', () => { const a = mrPega; mrPega = null; if (a && a.foi) bnMuda(b => { const o = mrDe(b).find(x => x.id === a.id); if (o) { o.x = Math.round(a.x); o.y = Math.round(a.y); } }); });
const mrHTML = b => `<div class="mr-ctl"><b>Mar do combate</b>${hbAjuda('Mar do combate e a decisão deles')} ${Object.entries(MR_TIPO).map(([k, [n, d]]) => `<button class="bt fino" data-act="mr-por" data-k="${k}" title="${d}">+ ${n}</button>`).join('')}
  ${mrDe(b).length ? `<ul class="mr-l">${mrDe(b).map(o => `<li><b>${MR_TIPO[o.k][0]}</b><small>${MR_TIPO[o.k][1]}</small><button class="bt-ic mini" data-act="mr-tam" data-id="${o.id}" data-d="-1" aria-label="Menor">−</button><button class="bt-ic mini" data-act="mr-tam" data-id="${o.id}" data-d="1" aria-label="Maior">+</button><button class="bt-ic mini" data-act="mr-tirar" data-id="${o.id}" aria-label="Tirar">✕</button></li>`).join('')}</ul>` : ''}</div>`;
/* fim do turno dentro de um redemoinho */
function mrFimTurno(b, n) { if (!n || n.pv <= 0 || n.ancora) return; const o = mrDe(b).find(x => x.k === 'redemoinho' && Math.hypot(n.x - x.x, n.y - x.y) < x.r); if (!o) return;
  n.vel = Math.max(0, n.vel - 6); n.dir = bnAng(n.dir + 45); bnFx(b, { k: 'evento', nome: 'Redemoinho' }); bnLog(b, `O <b>redemoinho</b> puxa ${bnNome(n)}: −6 nós, e a proa gira para o ${bnBussola(n.dir).toLowerCase()}.`, 'evento'); }

/* ───── lance: uma frase por jogador, por batalha ───── */
const lnJa = (b, u) => !!((b.lances || {})[u]);
const lnVivo = (b, j) => j.lance && j.lance.txt && !lnJa(b, j.uid) && Date.now() - (j.lance.em || 0) < 3600000;
ACT['ln-mandar'] = () => { const j = eu(), t = (($('#ln-txt') || {}).value || '').trim().slice(0, 160); if (!t) return toast('Escreva o que o seu personagem faz.'); if (lnJa(bnVendo(), j.uid)) return toast('Você já usou o seu lance nesta batalha.');
  gravarEu({ lance: { id: novoId(), txt: t, em: Date.now() } }).then(() => toast('O mestre recebeu o seu lance.', { tipo: 'bom' })); };
ACT['ln-voltar'] = () => gravarEu({ lance: APAGAR });
function lnJogHTML(b) { const j = eu(), nav = bnBando(b); if (!j.uid || !nav || !b.rodada) return '';
  const u = (b.lances || {})[j.uid]; if (u) return `<div class="ln"><h3>Seu lance</h3><p class="ln-f">“${esc(u.txt)}”</p><p class="nota">Já aconteceu nesta batalha.</p></div>`;
  if (lnVivo(b, j)) return `<div class="ln"><h3>Seu lance</h3><p class="ln-f">“${esc(j.lance.txt)}”</p><p class="nota">Com o mestre. <button class="link" data-act="ln-voltar">escrever de novo</button></p></div>`;
  return `<div class="ln"><h3>Seu lance <small>um por batalha</small></h3><p class="nota">Uma frase: o que o seu personagem faz que muda esta batalha?</p><textarea id="ln-txt" rows="2" maxlength="160" aria-label="O seu lance" placeholder="Ex.: corto a corda da vela e desço no convés deles"></textarea><button class="bt ouro" data-act="ln-mandar">Mandar para o mestre</button></div>`; }
const LN_DA = { vant: ['Vantagem no próximo tiro', n => { n.vant = true; }], cr: ['+3 na CR até a vez do navio', n => { n.escora = 3; }], nos: ['+6 nós agora', n => { n.vel = Math.min(bnVelMax(n) + 6, n.vel + 6); }], so: ['Só narrar', () => {}] };
ACT['ln-dar'] = el => { if (!souMestre()) return; const j = (M.jogadores || []).find(x => x.uid === el.dataset.uid), d = LN_DA[el.dataset.k]; if (!j || !j.lance || !d) return; const txt = String(j.lance.txt).slice(0, 160), nome = bnPrimeiro(j);
  bnMuda(b => { const n = bnBando(b); if (!n) return; b.lances = Object.assign({}, b.lances, { [j.uid]: { txt } }); d[1](n); bnFx(b, { k: 'evento', nome: `Lance de ${nome}` });
    bnLog(b, `<b>Lance de ${esc(nome)}:</b> “${esc(txt)}”${el.dataset.k === 'so' ? '' : `<br>${bnNome(n)}: ${d[0].toLowerCase()}.`}`, 'lance'); });
  DB.gravar('jogadores/' + j.uid, { lance: APAGAR }).catch(() => {}); };
ACT['ln-nao'] = el => souMestre() && DB.gravar('jogadores/' + el.dataset.uid, { lance: APAGAR }).then(() => toast('Devolvido. O jogador pode escrever outro.'));
const lnMestreHTML = b => (M.jogadores || []).filter(j => lnVivo(b, j)).map(j => `<div class="ln ln-m">${fotoJ(j, 32)}<div><b>${esc(bnPrimeiro(j))}</b><p class="ln-f">“${esc(j.lance.txt)}”</p><div class="linha-bts">${Object.entries(LN_DA).map(([k, [t]]) => `<button class="bt fino ${k === 'so' ? 'bom' : ''}" data-act="ln-dar" data-k="${k}" data-uid="${esc(j.uid)}">${t}</button>`).join('')}<button class="bt-ic mini" data-act="ln-nao" data-uid="${esc(j.uid)}" title="Devolver ao jogador">✕</button></div></div></div>`).join('');

/* ───── e eles? ───── */
const AT_T = { foge: ['Tenta fugir', 'FUGINDO'], rende: ['Se rende', 'RENDIDO'] };
ACT['at-por'] = el => { if (!souMestre()) return; const k = el.dataset.k; bnMuda(b => { const n = bnSel(b); if (!n) return; if (k === 'luta') { delete n.atitude; return bnLog(b, `${bnNome(n)} continua na luta.`, 'passa'); } if (!AT_T[k]) return; n.atitude = k; bnFx(b, { k: 'evento', nome: `${n.nome}: ${AT_T[k][0].toLowerCase()}` });
  bnLog(b, k === 'rende' ? `${bnNome(n)} <b>se rende</b>. A bandeira desce.` : `${bnNome(n)} <b>tenta fugir</b>.`, 'evento'); }); };
function atHTML(n) { if (n.bando || n.pv <= 0 || (!n.atitude && n.pv > n.pvMax / 2)) return '';
  return `<div class="at"><b>${n.pv <= n.pvMax / 4 ? 'O casco está por um fio. E eles?' : 'Metade do casco já foi. E eles?'}</b><div class="linha-bts">${[['luta', 'Seguem lutando'], ['foge', 'Tentam fugir'], ['rende', 'Se rendem']].map(([k, t]) => `<button class="bt fino ${(n.atitude || 'luta') === k ? 'on' : ''}" data-act="at-por" data-k="${k}">${t}</button>`).join('')}</div></div>`; }
/* "Agir sozinho" de quem fugiu ou se rendeu. Devolve true se já resolveu o turno. */
function atAuto(b, A, T) { if (!A.atitude) return false; const id = A.id;
  if (A.atitude === 'foge') { const quer = bnAng(bnRumo(A, T) + 180), rel = bnAng(quer - A.dir); if (rel > 22.5 && rel < 337.5) ACT['bn-virar']({ dataset: { g: rel < 180 ? '45' : '-45' } }); else if (A.vel < bnVelMax(A)) ACT['bn-vel']({ dataset: { v: String(bnVelMax(A)) } }); }
  else if (A.vel > 0) ACT['bn-vel']({ dataset: { v: '0' } });
  b = bn(); if (b.vez >= 0 && b.navios[b.vez] && b.navios[b.vez].id === id) ACT['bn-prox'](); else if (b.vez < 0) ACT['bn-mover'](); return true; }
if (window.__expor) Object.assign(window, { bnModo, mrNoCaminho, mrDe, bnMira, bnMuda, atAuto, lnVivo, bnVendo });
