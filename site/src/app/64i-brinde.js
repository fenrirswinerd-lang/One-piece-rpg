/* ═══════════ PUXAR UM BRINDE ═══════════
   O mestre solta em Em cena › Brinde e marca quem entra. O jogador também pode puxar: na Mesa, perto dos dados, escolhe a que brinda e com quem.
   O pedido fica no registro dele (jogadores/uid.brinde = { n, em, txt, quem }) e aparece para o mestre, que solta na tela ou guarda para depois. */
function bdGente(d) { const L = plGente(), q = d && Array.isArray(d.quem) && d.quem.length ? d.quem : null; return q ? L.filter(j => q.includes(j.uid)) : L; }
function bdQuemHTML(fixo) { const L = plGente(); return `<fieldset class="mo-quem bd-quem"><legend>Quem brinda</legend>${L.map(j => `<label class="check"><input type="checkbox" name="bd-quem" value="${esc(j.uid)}" checked ${j.uid === fixo ? 'disabled' : ''}> ${esc(nomeJ(j))}${j.uid === fixo ? ' (você)' : ''}</label>`).join('') || '<span class="nota">Nenhum jogador na mesa agora.</span>'}</fieldset>`; }
function bdLer() { return [...document.querySelectorAll('input[name="bd-quem"]')].filter(i => i.checked).map(i => i.value); }
ACT['bd-puxar'] = () => Modal.abrir(`<h2>${ic('itensop:sake', 32)} Puxar um brinde</h2><p class="nota">Vai para o mestre. Quando ele soltar, cada um ergue o copo na própria tela.</p><div class="mo-f"><label>A que vocês brindam (opcional) <input id="bd-t" maxlength="90" autofocus></label>${bdQuemHTML(Eu.uid)}</div><div class="modal-bts"><button class="bt ouro" data-act="bd-pedir">Pedir o brinde</button></div>`, { titulo: 'Puxar um brinde' });
ACT['bd-pedir'] = () => { const txt = ($('#bd-t').value || '').trim(), quem = bdLer(); if (!quem.length) return toast('Marque quem brinda.', { tipo: 'ruim' }); Modal.fechar(); gravarEu({ brinde: { n: novoId(), em: Date.now(), txt, quem } }).then(() => toast('Brinde pedido. Agora é com o mestre.', { tipo: 'bom' })); };
/* do lado do mestre: o pedido espera num cartão, sem parar a narração */
const bdPedidos = () => (M.jogadores || []).filter(j => j.brinde && j.brinde.n && !j.brinde.nao && Date.now() - (j.brinde.em || 0) < 15 * 60000);
function bdVer() {
  let el = document.getElementById('bd-ped'); const j = Mesa.aberta && souMestre() ? bdPedidos()[0] : null; if (!j) { if (el) el.remove(); return; }
  if (!el) { el = document.createElement('div'); el.id = 'bd-ped'; el.setAttribute('role', 'status'); document.body.appendChild(el); } const b = j.brinde, com = (M.jogadores || []).filter(x => x.uid !== j.uid && (b.quem || []).includes(x.uid)), h = `${ic('itensop:sake', 32)}<div><b>${esc(nomeJ(j))} quer brindar${com.length ? ' com ' + plNomes(com) : ''}</b>${b.txt ? `<small>“${esc(b.txt)}”</small>` : ''}</div><button class="bt fino ouro" data-act="bd-soltar" data-id="${esc(j.uid)}">Soltar na tela</button><button class="bt fino" data-act="bd-depois" data-id="${esc(j.uid)}">Agora não</button>`;
  if (el.dataset.h !== h) { el.dataset.h = h; el.innerHTML = h; carregarArquivos(el); }
}
ACT['bd-soltar'] = async el => { const j = (M.jogadores || []).find(x => x.uid === el.dataset.id); if (!j || !j.brinde || !souMestre()) return; const b = j.brinde; Palco.espiar = false; await plGravar('brinde', { txt: b.txt || '', quem: b.quem || [], de: nomeJ(j) }); DB.gravar('jogadores/' + j.uid, { brinde: APAGAR }); };
ACT['bd-depois'] = el => { const j = (M.jogadores || []).find(x => x.uid === el.dataset.id); if (j && j.brinde && souMestre()) DB.gravar('jogadores/' + j.uid, { brinde: { nao: true } }); };
let bdAvisei = '';
Mesa.on(ch => { if (ch !== 'jogadores' || !Mesa.aberta) return; bdVer(); const b = !souMestre() && eu().brinde; if (b && b.nao && bdAvisei !== b.n) { bdAvisei = b.n; toast('O mestre guardou o brinde para daqui a pouco.'); gravarEu({ brinde: APAGAR }); } });
/* o botão do jogador, junto dos golpes */
(() => { const orig = TelaMesa.rolar; TelaMesa.rolar = function () { orig.apply(this, arguments); const el = $('#mt-rolar'); if (!el || souMestre() || !eu().uid) return; const c = el.querySelector('.gl-mesa'), h = `<button class="chip bd-bt" data-act="bd-puxar">${ic('itensop:sake', 20)} Puxar um brinde</button>`; if (c) c.insertAdjacentHTML('beforeend', h); else el.insertAdjacentHTML('beforeend', `<div class="chips gl-mesa">${h}</div>`); }; })();
