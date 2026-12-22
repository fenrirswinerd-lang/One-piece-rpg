/* ═══════════ A ABA NAVIO ═══════════
   Três partes, para não ser uma página sem fim:
   · O navio: a vida, os números que importam na mesa e a planta viva (depois que o mestre revela).
   · Estaleiro: comprar, construir, obras e peças. · Diário: anotações e o que já mudou nele. */
VIEWS.navio.chaves = ['navio', 'navioLog', 'trip', 'banco', 'jogadores', 'estado'];
VIEWS.navio.aba = lembrar('aba-navio') || 'navio';
/* mudança de jogador (vida, golpe, voto) não redesenha a aba: só quando mexe no cofre ou nos objetos do navio */
VIEWS.navio.ao = function (ch) { const a = document.activeElement; if (a && /INPUT|TEXTAREA|SELECT/.test(a.tagName) && $('#vista').contains(a)) return false;
  if (ch === 'jogadores' || ch === 'estado') { const k = JSON.stringify([(M.jogadoresTodos || []).map(j => [j.uid, j.banco, j.deco, (fichaDe(j) || {}).profissao]), Relogio.agora().min, bancoSaldo()]); if (k === this._k) return false; this._k = k; } };
ACT['nv-aba'] = el => { VIEWS.navio.aba = el.dataset.a; lembrar('aba-navio', el.dataset.a); App.render(); };
VIEWS.navio.render = function () {
  const n = navio(), m = souMestre(), pode = podeMexerNavio(), st = estadoNavio(n.pv, n.pvMax), tam = TAM_NAVIO[n.tamanho] || TAM_NAVIO.Pequeno, c = nvCalc(n);
  const velReal = st.vel == null ? 0 : Math.max(8, n.vel + st.vel), L = M.navioLog || [], jolly = (M.trip || {}).jolly, par = nvPar(n), R = Relogio.agora(), K = nvConserto(n), E = nvEfetivo();
  const campo = (k, v, tipo = 'number', extra = '') => pode && !c ? `<input type="${tipo}" value="${esc(v)}" data-chg="nv-campo" data-k="${k}" ${extra}>` : `<b>${esc(v)}</b>`;
  const desp = nvDespesa(n), atras = nvDespAtrasada(n), obras = n.obras || [], peds = bancoPeds().filter(p => p.tipo === 'navio').length, aba = ['navio', 'estaleiro', 'diario'].includes(this.aba) ? this.aba : 'navio';
  const efeRuim = E ? E.L.filter(x => x.est !== 'ok' && x.nec > 0) : [], prontas = obras.filter(o => o.fim <= R.min).length;
  const obrasHTML = obras.length ? `<section class="painel-cat"><h2>${ic('status:turno', 32)} Obras em andamento</h2><ul class="nv-l est-obras">${obras.map(o => { const falta = o.fim - R.min, tot = o.ini != null ? o.fim - o.ini : 0;
      return `<li class="${falta <= 0 ? 'pronta' : ''}"><b>${esc(o.nome)}</b><small>${falta <= 0 ? 'pronta para instalar' : `faltam ${nvTempo(falta)} (dia ${Math.floor(o.fim / 1440) + 1})`}${o.cd ? ` · teste CD ${o.cd}` : ''}${o.ac && o.ac.t !== 'conserto' ? ` · ${o.eng ? 'Engenheiro' : 'Carpinteiro'}` : ''}</small>${tot > 0 ? barrinha(clamp(tot - Math.max(0, falta), 0, tot), tot, falta <= 0 ? 'bom' : '') : ''}
        ${m ? `<span class="nv-bts"><button class="bt fino ${falta <= 0 ? 'ouro' : ''}" data-act="est-obra-fim" data-id="${o.id}">${falta <= 0 ? 'Instalar' : 'Terminar agora'}</button><button class="bt-ic mini" data-act="est-obra-cancelar" data-id="${o.id}" title="Cancelar a obra">✕</button></span>` : ''}</li>`; }).join('')}</ul>
      <p class="nota">O tempo anda com o relógio da Mesa (hoje é dia ${R.dia}).</p></section>` : '';
  const avisos = [c && c.av.length ? `<ul class="est-avisos">${c.av.map(a => `<li>${esc(a)}</li>`).join('')}</ul>` : '',
    efeRuim.length ? `<p class="est-efe"><b>Falta gente:</b> ${efeRuim.map(x => `${x.n} (${x.tem} de ${x.nec})`).join(' · ')}. <button class="link" data-rota="tripulacao">Ver quem faz o quê</button></p>` : '',
    c && desp && atras ? `<p class="est-efe"><b>Despesa atrasada</b> desde o dia ${n.desp.ate}: os cômodos não dão benefício até pagar ${nvB(desp)} (LJ p. 312). ${m ? '<button class="bt fino ouro" data-act="est-semana">Pagar a semana</button>' : ''}</p>` : ''].join('');
  const cab = `<section class="painel-cat nv-cab">
      <div class="nv-img">${n.img ? iconeHTML(n.img, 160) : plaVe() && plaN().rev ? `<img src="${img('navio_bando_0')}" alt="" class="nv-mini">` : ic('mar:navio_pirata', 128)}${pode ? `<div class="linha-bts"><button class="bt fino" data-act="nv-img">Ícone</button><button class="bt fino" data-act="nv-img-up">Enviar arte</button></div>` : ''}</div>
      <div class="nv-id">${pode ? `<input class="nv-nome" value="${esc(n.nome)}" data-chg="nv-campo" data-k="nome" data-t="texto" aria-label="Nome do navio">` : `<h2>${esc(n.nome)}</h2>`}
        <p class="nv-tags"><span class="tag">${esc(n.tamanho)}</span><span class="tag">${esc(n.madeira)}</span><span class="tag ${st.cls}">${st.t}</span>${c && n.pecas.klab ? '<span class="tag bom">Klabautermann</span>' : ''}${jolly ? `<span class="nv-jolly">${iconeHTML(jolly, 32)}</span>` : ''}</p>
        <div class="vt nv-pvl"><b><i class="at-ic pv"></i>PV</b>${blocos(n.pv, n.pvMax, 'pv', pode ? { act: 'nv-pv-set', variante: 'navio' } : { variante: 'navio' })}<span>${n.pv}/${n.pvMax}</span></div>
        ${pode ? `<div class="linha-bts"><input id="nv-val" type="number" inputmode="numeric" placeholder="0" aria-label="Valor" style="width:5em"><button class="bt ruim fino" data-act="nv-dano">Dano</button><button class="bt bom fino" data-act="nv-conserto">Conserto</button>${m ? `<button class="bt fino" data-act="est-emergencia" title="Carpinteiro, no meio da batalha: 30d10 + 50 PV paralelos (LJ p. 140)">Reparo Emergencial</button>` : ''}<small class="nota">O dano já desconta o BR (${n.br}).</small></div>` : ''}
        ${par ? `<p class="nv-par">${ic('status:defesa', 32)} <b>+${par} PV paralelos</b> do Reparo Emergencial, até o dia ${n.par.ate}. Apanham primeiro. ${m ? '<button class="link" data-act="est-par-fim">tirar</button>' : ''}</p>` : ''}
        ${st.nota || st.vel ? `<p class="nota">${st.nota}${st.vel ? ` Velocidade ${st.vel} nós.` : ''}</p>` : ''}
        ${K ? `<details class="nv-cons"><summary>Consertar ${K.falta} PV</summary>${K.irrep ? 'O casco está <b>irreparável</b> (5% ou menos de PV).' : `Com o Carpinteiro do bando: <b>${nvB(K.carp.custo)}</b> e ${K.carp.dado} dias (LJ p. 140). Num estaleiro contratado: até <b>${nvB(K.fora.custo)}</b> (${K.fora.pct}% do valor) e ${K.fora.dias} dias (LJ p. 317).`}
          ${m && !K.irrep ? `<span class="linha-bts"><button class="bt fino" data-act="est-conserto" data-q="carp">Carpinteiro conserta</button><button class="bt fino" data-act="est-conserto" data-q="fora">Contratar estaleiro</button></span>` : ''}</details>` : ''}
      </div></section>
    <ul class="nums nv-nums">
      <li>${ic('status:defesa', 32)}<span>CR</span>${campo('cr', n.cr, 'number', 'style="width:4em"')}</li>
      <li><i class="at-ic defesa" style="width:32px;height:32px"></i><span>BR (madeira)</span>${campo('br', n.br, 'number', 'style="width:4em"')}</li>
      <li>${ic('mar:luneta', 32)}<span>Velocidade</span>${pode && !c ? campo('vel', n.vel, 'number', 'style="width:4em"') : `<b>${velReal} nós</b>`}${st.vel && (c || pode) ? `<small>${c ? `inteiro: ${n.vel} nós` : `agora ${velReal} nós`}</small>` : ''}</li>
      ${c ? `<li>${ic('navios:canhao', 32)}<span>Canhões</span><b>${c.can} de ${c.canMax}</b></li><li>${ic('itens:mochila', 32)}<span>Cômodos</span><b>${c.com} de ${c.comMax}</b></li>
        <li>${ic('mesa:tripulacao', 32)}<span>Cabem a bordo</span><b>${c.trip}</b></li>` : `<li>${ic('mesa:tripulacao', 32)}<span>Tripulação mínima</span><small>${tam.trip}</small></li>`}
    </ul>${avisos}`;
  const estal = () => `${bancoPedidosHTML('navio')}${obrasHTML}
    ${!c && m ? `<section class="painel-cat"><div class="est-convite"><b>Montar por peças:</b> mastros, leme, motor, canhões e cômodos. O site calcula CR, PV e velocidade sozinho. ${hbAjuda('Comprar, construir e esperar')} <button class="bt ouro" data-act="est-ligar">Montar por peças</button></div>
      <div class="linha-bts"><label class="campo-inline">Tamanho <select data-chg="nv-tam">${nvTamOpts(n.tamanho)}</select></label><label class="campo-inline">Madeira <select data-chg="nv-mad">${Object.keys(MADEIRA).map(t => `<option ${t === n.madeira ? 'selected' : ''}>${t}</option>`).join('')}</select></label></div>
      <p class="nota">Enquanto o navio está digitado à mão, trocar o tamanho preenche PV e velocidade pela tabela do livro (LJ p. 320) e trocar a madeira preenche CR e BR (LJ p. 316).</p></section>` : ''}
    ${c && desp ? `<section class="painel-cat est-desp ${atras ? 'atras' : ''}"><h2>${ic('itensop:beli_moedas', 32)} Despesas dos cômodos</h2>
      <p><b>${nvB(desp)} por semana.</b> ${atras ? `<b class="ruim">Atrasado desde o dia ${n.desp.ate}: os cômodos não dão benefício até pagar (LJ p. 312).</b>` : n.desp && n.desp.ate ? `Pago até o dia ${n.desp.ate} (hoje é dia ${R.dia}).` : ''}
      ${m ? `<button class="bt fino ${atras ? 'ouro' : ''}" data-act="est-semana">Pagar a semana</button>` : ''}</p></section>` : ''}
    ${c ? nvEstaleiroHTML(n, c, m) : `<section class="painel-cat est">${nvTabelaTam(n)}</section>`}
    <div class="nv-grade">
      ${c ? nvPecasHTML(n, c, m) : ''}
      <section class="painel-cat"><h2>${ic('navios:canhao', 32)} Armas</h2>
        ${n.armas.length ? `<ul class="nv-l">${n.armas.map((a, i) => `<li><b>${esc(a.n)}</b>${a.q > 1 ? ` <small>×${a.q}</small>` : ''}${(c ? m : pode) ? `<span class="nv-bts"><button class="bt-ic mini" data-act="nv-arma-q" data-i="${i}" data-d="-1">−</button>${c ? '' : `<button class="bt-ic mini" data-act="nv-arma-q" data-i="${i}" data-d="1">+</button>`}</span>` : ''}</li>`).join('')}</ul>` : '<p class="nota">Nenhuma arma no navio.</p>'}
        ${pode && !c ? `<div class="linha-bts"><select id="nv-arma">${ARMAS_NAVIO.map(a => `<option>${a}</option>`).join('')}</select><button class="bt fino" data-act="nv-arma-add">+ Arma</button></div>` : ''}
        <p class="nota"><small>${c ? 'Canhão novo: no Estaleiro, em Canhões. Estilhaços são improviso e não custam nada.' : `Tabela das armas no Escudo › Batalha naval (LJ p. 315–316). Pelo tamanho, cabem até ${(NV.tam[n.tamanho] || NV.tam.Pequeno).can} canhões.`}</small></p></section>
      <section class="painel-cat"><h2>${ic('itens:mochila', 32)} Cômodos e melhorias</h2>
        ${n.comodos.length ? `<ul class="nv-l">${n.comodos.map((cm, i) => { const K2 = nvComodo(cm.tipo); return `<li class="${K2 && atras ? 'sem-ben' : ''}"><b>${esc(cm.n)}</b><small>${K2 ? esc(atras ? 'sem benefício: despesa atrasada' : K2.ben) : esc(cm.nota || '')}</small>${(c ? m : pode) ? `<button class="bt-ic mini" data-act="nv-comodo-tirar" data-i="${i}" title="Tirar">✕</button>` : ''}</li>`; }).join('')}</ul>` : '<p class="nota">O navio vem com âncora e cômodos vazios (LJ p. 320).</p>'}
        ${pode ? `<div class="linha-bts"><input id="nv-comodo" placeholder="${c ? 'Outra melhoria (figura de proa, aquário…)' : 'Ex.: cozinha equipada, enfermaria, figura de proa'}" maxlength="60"><input id="nv-comodo-nota" placeholder="Detalhe (opcional)" maxlength="80"><button class="bt fino" data-act="nv-comodo-add">+ Pôr</button></div>` : ''}</section>
    </div>`;
  const diario = () => `<section class="painel-cat"><h2>${ic('tesouro:livro', 32)} Anotações do navio</h2>
      ${pode ? `<textarea rows="4" data-chg="nv-campo" data-k="notas" data-t="texto" placeholder="História do navio, quem construiu, quem deu cada remendo…">${esc(n.notas)}</textarea>` : `<p class="pre">${esc(n.notas || 'Nada anotado ainda.')}</p>`}</section>
    <section class="painel-cat"><h2>${ic('modos:anotar', 32)} O que já mudou nele</h2>
      ${L.length ? `<ol class="nv-hist">${L.map(x => `<li><b>${esc(x.quem || '')}</b> ${esc(x.txt)} <small>${bancoData(x.em)}</small></li>`).join('')}</ol>` : '<p class="nota">Nada mudou ainda.</p>'}</section>
    ${m ? `<section class="painel-cat nv-chave"><label class="ck"><input type="checkbox" data-chg="nv-editavel" ${n.editavel ? 'checked' : ''}> <b>Os jogadores podem mexer no navio</b></label>
      <p class="nota">Desligado, eles olham, pedem compras e arrumam por dentro. Ligado, também mudam PV, nome e anotações, e tudo fica no histórico.</p></section>` : ''}`;
  const abas = [['navio', 'O navio', 'mar:navio_pirata', ''], ['estaleiro', 'Estaleiro', 'prof:carpinteiro', peds + prontas || ''], ['diario', 'Diário do navio', 'modos:anotar', '']];
  return `<div class="navio-v"><h1>${ic('mar:navio_pirata', 64)}Navio</h1>
    <nav class="abas nv-abas" aria-label="Partes do navio">${abas.map(([k, t, i, q]) => `<button class="aba ${aba === k ? 'on' : ''}" data-act="nv-aba" data-a="${k}" aria-pressed="${aba === k}">${ic(i, 32)}<span>${t}${q ? ` <b class="nv-q">${q}</b>` : ''}</span></button>`).join('')}</nav>
    ${!m && aba === 'navio' && pode ? '<p class="nota nv-aviso">O mestre liberou: vocês podem atualizar o navio. Tudo fica registrado no Diário do navio.</p>' : ''}
    ${aba === 'navio' ? cab + plaHTML() + obrasHTML : aba === 'estaleiro' ? estal() : diario()}</div>`;
};
