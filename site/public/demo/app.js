import { comeco } from './dados.js';
import { avisoPrivado, conferir, depois, semana } from './regras.js';

let e = comeco();
const app = document.getElementById('app');

const SEMANA = ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado', 'Domingo'];
const HOJE = 5;
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const nome = (id) => e.pessoas[id]?.nome ?? ''; // vazio enquanto ninguém aceitou
const dds = (d) => SEMANA[(d + 3) % 7];
const dm = (d) => `${String(d).padStart(2, '0')}/01`;
const longo = (d) => `${dds(d)}, ${d} de janeiro`;
const curto = (d) => `${dds(d).toLowerCase()}, ${dm(d)}`;
const meus = (id) => e.plantoes.filter((p) => p.quem === id);
const trabalha = (id, d) => meus(id).some((p) => p.dia === d);
const troca = (id) => e.trocas.find((t) => t.id === id);
const viva = (t) => t.situacao === 'aberta' || t.situacao === 'aceita';
const presa = (id, d) => e.trocas.some((t) => viva(t) && ((t.pede === id && t.folga === d) || (t.aceita === id && t.volta === d)));
const regrasDe = (t) => conferir(e, t);
const bloqueada = (t) => regrasDe(t).some((r) => r.bloqueia);
const avisada = (t) => regrasDe(t).some((r) => !r.ok);
// A troca que o passeio acompanha: a última que Renata pediu.
const principal = () => e.trocas.filter((t) => t.pede === 'renata').at(-1);

const botao = (acao, texto, { classe = 'cheio', v = '', extra = '' } = {}) => `<button type="button" class="${classe}" data-acao="${acao}" data-v="${esc(v)}" ${extra}>${texto}</button>`;
const ICONE = {
  ok: '<svg role="img" aria-label="Dentro da regra" width="22" height="22" viewBox="0 0 22 22"><circle cx="11" cy="11" r="11" fill="#0B6B3A"/><path d="M6 11.5l3.5 3.5L16 8" fill="none" stroke="#fff" stroke-width="2"/></svg>',
  aviso: '<svg role="img" aria-label="Atenção" width="22" height="22" viewBox="0 0 22 22"><path d="M11 1l10.5 19H.5z" fill="#FFD24A" stroke="#7A4300"/><path d="M11 8v6M11 16v2" stroke="#14213D" stroke-width="2"/></svg>',
};
const lista = (rs) => `<ul class="regras">${rs.map((r) => `<li>${r.ok ? ICONE.ok : ICONE.aviso}<span class="${r.ok ? '' : 'forte'}">${esc(r.texto)}</span></li>`).join('')}</ul>`;
const dois = (t, eu) => {
  const bloco = (d, vai, sai) => `<div class="dia ${!eu || vai === eu ? 'sol' : ''}"><span>${longo(d)}</span><strong>${vai === eu ? 'Você' : nome(vai)} trabalha</strong><span>${sai === eu ? 'Você' : nome(sai)} folga</span></div>`;
  return `<div class="dias">${bloco(t.folga, t.aceita, t.pede)}${t.volta ? bloco(t.volta, t.pede, t.aceita) : `<div class="dia"><span>Dia da volta</span><strong>A combinar</strong><span>${t.pede === eu ? 'Você fica' : `${nome(t.pede)} fica`} devendo um plantão</span></div>`}</div>`;
};
const abas = (itens) => `<nav class="abas" aria-label="Principal">${itens.map(([t, x]) => `<button type="button" data-acao="ir" data-v="${t}" ${raiz() === t ? 'aria-current="page"' : ''}>${x}</button>`).join('')}</nav>`;
const raiz = () => ({ pedir: 'agenda', mensagem: 'trocas', acompanhar: 'trocas', comprovante: 'trocas', aceitar: 'trocas', grupo: 'trocas', decidir: 'aprovar' })[e.tela] ?? e.tela;
const volta = (tela, texto) => botao('ir', texto, { classe: 'texto', v: tela });
const adiantar = (id) => (id === 'patricia' ? 'aprovar' : 'agenda');

const telas = {
  agenda() {
    const eu = e.quem, outros = e.outros[eu] ?? [], cels = ['', '', '', ''].map(() => '<span></span>');
    for (let d = 1; d <= 31; d++) {
      const aqui = trabalha(eu, d), la = outros.find((p) => p.dia === d);
      if (!aqui && !la) { cels.push(`<span class="livre">${d}</span>`); continue; }
      cels.push(`<button type="button" class="${aqui ? 'dia-hc' : 'noite'}" data-acao="ver" data-v="${d}" aria-pressed="${e.foco === d}" aria-label="${longo(d)}, ${aqui ? 'dia, Hospital Central' : `noite, ${la.onde}`}"><b>${d}</b><small>${aqui ? 'HC' : 'CN'}</small></button>`);
    }
    const d = e.foco, aqui = d && trabalha(eu, d), la = outros.find((p) => p.dia === d), resta = Math.max(0, e.regras.limite.valor - e.usadas[eu]);
    let pe = '<p class="fraco">Toque em um plantão para trocar.</p>';
    if (aqui) {
      const pode = d <= HOJE ? '<p class="fraco">Este plantão já começou ou já passou.</p>' : presa(eu, d) ? '<p class="fraco">Este plantão já está em um pedido de troca.</p>' : eu !== 'renata' ? '<p class="fraco">Nesta demonstração, só a Renata pede trocas.</p>' : botao('pedir', 'Trocar este plantão', { v: d });
      pe = `<h2>${longo(d)}</h2><p class="fraco">07:00 às 19:00, Imagem, Hospital Central</p><p>Você ainda pode fazer ${resta} das ${e.regras.limite.valor} trocas do mês aqui.</p>${pode}`;
    } else if (la) pe = `<h2>${longo(d)}</h2><p class="fraco">19:00 às 07:00, ${la.onde}</p><p>Só você vê este plantão. O Hospital Central não sabe dele.</p>`;
    return `<h1>Janeiro</h1><div class="mes cab" aria-hidden="true">${['seg', 'ter', 'qua', 'qui', 'sex', 'sáb', 'dom'].map((x) => `<span>${x}</span>`).join('')}</div><div class="mes">${cels.join('')}</div>
<p class="legenda"><span><i class="sol"></i>Dia, Hospital Central</span>${outros.length ? '<span><i class="lua"></i>Noite, Clínica Norte</span>' : ''}</p><section class="cartao">${pe}</section>`;
  },

  pedir() {
    const r = e.rascunho, eu = e.quem;
    const colegas = (d) => Object.keys(e.usadas).filter((id) => id !== eu && trabalha(id, d) && !trabalha(id, r.folga) && !presa(id, d));
    const dias = [];
    for (let d = HOJE + 1; d <= 31; d++) if (!trabalha(eu, d) && colegas(d).length) dias.push(d);
    const perto = dias.filter((d) => semana(d) === semana(r.folga)), longe = dias.filter((d) => !perto.includes(d));
    const linha = (d) => {
      const priv = avisoPrivado(e.outros[eu] ?? [], d, e.regras.descanso.valor);
      const mal = conferir(e, { pede: eu, aceita: colegas(d)[0], folga: r.folga, volta: d }).filter((x) => !x.ok && ['descanso', 'semana'].includes(x.id));
      return `<label class="opcao"><input type="checkbox" data-acao="opcao" data-v="${d}" ${r.opcoes.includes(d) ? 'checked' : ''}><span><b>${dds(d)}, ${d}</b>${priv ? `<small class="aviso">${priv} Só você vê este aviso.</small>` : ''}${mal.length ? `<small class="aviso">${esc(mal[0].texto)}.</small>` : ''}</span></label>`;
    };
    const nada = !r.opcoes.length && !r.depois;
    return `${volta('agenda', 'Voltar para a agenda')}<div class="dia sol"><span>Você quer folgar</span><h1>${longo(r.folga)}</h1><span>07:00 às 19:00, Imagem, Hospital Central</span></div>
<fieldset><legend>Quando você pode trabalhar no lugar?</legend>${perto.map(linha).join('')}${r.mais ? longe.map(linha).join('') : ''}
<label class="opcao"><input type="checkbox" data-acao="depois" ${r.depois ? 'checked' : ''}><span><b>Combinamos depois</b><small>Fica anotado que você deve um plantão.</small></span></label></fieldset>
${r.mais || !longe.length ? '' : botao('mais', 'Ver dias de outras semanas', { classe: 'texto' })}
<label class="campo">Motivo, se quiser contar<input type="text" maxlength="120" data-campo="motivo" value="${esc(r.motivo)}" aria-describedby="mot"><small id="mot">Só a coordenação lê. Não vai para o WhatsApp.</small></label>
${botao('criar', nada ? 'Escolha pelo menos uma opção' : 'Criar mensagem para o WhatsApp', { extra: nada ? 'disabled' : '' })}`;
  },

  mensagem() {
    const t = troca(e.aberta);
    return `${volta('trocas', 'Ver minhas trocas')}<h1>Mande para o grupo ou para um colega</h1><p class="fraco">A mensagem já está pronta. No app, você pode mudar o texto antes de enviar.</p>${balao(t, false)}
<p class="fraco">Só quem é da mesma função e do setor Imagem consegue aceitar, mesmo que a mensagem seja encaminhada.</p>${botao('mandar', 'Mandar no grupo', { classe: 'cheio verde' })}<p class="fraco">Nesta demonstração, o WhatsApp não abre. A mensagem chega ao celular do Diego.</p>`;
  },

  grupo() {
    const t = principal();
    return `<h1>Grupo da Imagem</h1><p class="fraco">Conversa no celular do Diego</p><p class="autor">Renata</p>${balao(t, t.situacao === 'aberta')}${t.situacao === 'aberta' ? '' : '<p class="fraco">Este pedido já foi respondido.</p>'}`;
  },

  aceitar() {
    const t = principal(), eu = e.quem, dias = t.opcoes.filter((d) => trabalha(eu, d) && !presa(eu, d));
    if (t.situacao !== 'aberta') return `<h1>Este pedido já foi respondido</h1>${volta('trocas', 'Ver minhas trocas')}`;
    if (!dias.length && !t.depois) return `${volta('grupo', 'Voltar para a conversa')}<h1>Nenhum dos dias é seu</h1><p>Renata ofereceu ${t.opcoes.map(curto).join(' ou ')}, e você não trabalha nesses dias.</p><p class="fraco">Volte para a Renata, cancele o pedido e ofereça o sábado, 16.</p>`;
    const escolhas = [...dias, ...(t.depois ? [0] : [])], v = escolhas.includes(e.escolha) ? e.escolha : escolhas[0];
    const prova = (d) => ({ ...t, aceita: eu, volta: d || null });
    const item = (d) => {
      const mal = regrasDe(prova(d)).filter((x) => !x.ok);
      return `<label class="opcao"><input type="radio" name="d" data-acao="escolha" data-v="${d}" ${d === v ? 'checked' : ''}><span><b>${d ? `${dds(d)}, ${d}` : 'Combinar depois'}</b>${mal.length ? `<small class="aviso">${esc(mal[0].texto)}. A coordenação pode recusar.</small>` : '<small class="bom">Dentro de todas as regras do setor.</small>'}</span></label>`;
    };
    const p = prova(v);
    return `${volta('grupo', 'Voltar para a conversa')}<h1>Renata quer trocar um plantão com você</h1>${dois(p, eu)}<fieldset><legend>Qual dia você quer folgar?</legend>${escolhas.map(item).join('')}</fieldset>
<p class="fraco">A troca só vale depois que a coordenação aprovar. Até lá, cada pessoa continua responsável pelo próprio plantão.</p>
${bloqueada(p) ? '<p class="alerta">As regras do setor bloqueiam esta troca.</p>' : botao('aceitar', v ? `Aceitar e folgar no dia ${v}` : 'Aceitar e combinar depois', { v })}`;
  },

  trocas() {
    const minhas = e.trocas.filter((t) => t.pede === e.quem || t.aceita === e.quem).reverse();
    const est = { aberta: ['Esperando um colega aceitar', 'aviso'], aceita: ['Falta a coordenação aprovar', 'aviso'], aprovada: ['Aprovada', 'bom'], recusada: ['Recusada', 'mau'], cancelada: ['Cancelada', ''] };
    const para = e.quem === 'diego' && principal()?.situacao === 'aberta' ? `<section class="cartao"><h2>Renata mandou um pedido no grupo</h2>${botao('ir', 'Ver a mensagem', { v: 'grupo' })}</section>` : '';
    return `<h1>Trocas</h1>${para}${minhas.length ? minhas.map((t) => {
      const folga = t.pede === e.quem ? t.folga : t.volta, vai = t.pede === e.quem ? t.volta : t.folga;
      return `<button type="button" class="linha" data-acao="abrir" data-v="${t.id}"><b>${folga ? `Folga ${dm(folga)}` : 'Folga a combinar'}, ${vai ? `trabalha ${dm(vai)}` : 'volta a combinar'}</b><span class="${est[t.situacao][1]}">${est[t.situacao][0]}</span></button>`;
    }).join('') : para ? '' : '<p class="fraco">Você ainda não tem trocas. Para pedir uma, abra a agenda e toque em um plantão.</p>'}`;
  },

  acompanhar() {
    const t = troca(e.aberta), eu = e.quem, meu = t.pede === eu ? t.folga : t.volta;
    const cab = {
      aberta: ['Esperando alguém aceitar', '<p class="fraco">A mensagem já foi para o grupo.</p>'],
      aceita: ['Falta a coordenação aprovar', `<p class="fraco">${eu === t.aceita ? 'Você' : nome(t.aceita)} aceitou. Patrícia Lemos já foi avisada.</p>`],
      aprovada: ['Troca aprovada', '<p>Patrícia Lemos aprovou. As duas agendas já mudaram.</p>'],
      recusada: ['Troca recusada', `<p>Patrícia escreveu: ${esc(t.nota ?? '')}</p>`],
      cancelada: ['Pedido cancelado', '<p class="fraco">Os plantões continuam como estavam.</p>'],
    }[t.situacao];
    const aviso = viva(t) && meu ? `<p class="alerta"><b>Por enquanto, o dia ${meu} ainda é seu.</b> Se ninguém aprovar, a troca não vale.</p>` : '';
    return `${volta('trocas', 'Ver minhas trocas')}<div class="${t.situacao === 'aprovada' ? 'feito' : ''}"><h1>${cab[0]}</h1>${cab[1]}</div>${aviso}${t.aceita ? dois(t, eu) : `<div class="dia"><span>Você quer folgar</span><strong>${longo(t.folga)}</strong><span>Ofereceu ${[...t.opcoes.map(curto), ...(t.depois ? ['combinar depois'] : [])].join(' ou ')}</span></div>`}
${t.situacao === 'aprovada' ? `<p>Você usou <b>${e.usadas[eu]} das ${e.regras.limite.valor} trocas</b> de janeiro no Hospital Central.</p>${botao('ir', 'Abrir comprovante', { v: 'comprovante' })}` : ''}${viva(t) && t.pede === eu ? botao('cancelar', 'Cancelar pedido', { classe: 'texto mau', v: t.id }) : ''}`;
  },

  comprovante() {
    const t = troca(e.aberta), a = e.pessoas[t.pede], b = e.pessoas[t.aceita], d = (x) => (x ? `${dm(x)}/2027` : 'A combinar');
    const l = [['Nome', a.completo, b.completo], ['Matrícula', a.matricula, b.matricula], ['Função', a.funcao, b.funcao], ['Folgará em', d(t.folga), d(t.volta)], ['Trabalhará em', d(t.volta), d(t.folga)], ['Turno', 'Diurno, 07:00 às 19:00', 'Diurno, 07:00 às 19:00']];
    return `<div class="so-tela">${volta('acompanhar', 'Voltar para a troca')}</div><article class="papel"><h1>Solicitação e autorização de troca de plantão</h1><p>Hospital Central, setor Imagem</p><table><thead><tr><td></td><th scope="col">Quem pediu</th><th scope="col">Quem substitui</th></tr></thead><tbody>${l.map((x) => `<tr><th scope="row">${x[0]}</th><td>${x[1]}</td><td>${x[2]}</td></tr>`).join('')}</tbody></table>
<p>Pedida por ${a.completo}, aceita por ${b.completo} e aprovada por Patrícia Lemos em 05/01/2027.</p>${t.nota ? `<p>Justificativa da coordenação: ${esc(t.nota)}</p>` : ''}<div class="assina"><span>Assinatura de quem pediu</span><span>Assinatura de quem substitui</span><span>Autorizo, chefia imediata</span></div><p class="fraco">Documento de demonstração, sem validade.</p></article><div class="so-tela">${botao('imprimir', 'Imprimir ou salvar em PDF')}</div>`;
  },

  devidos() {
    const eu = e.quem, devo = e.dividas.filter((x) => x.deve === eu), devem = e.dividas.filter((x) => x.para === eu);
    const item = (x, outro) => `<section class="cartao"><h3>${e.pessoas[outro].completo}</h3><p class="fraco">Plantão feito ${x.texto}</p>${x.espera ? `<p class="aviso">Falta ${nome(x.espera === eu ? eu : x.espera)} confirmar que está acertado.</p>${x.espera === eu ? botao('confirmar', 'Confirmar acerto', { classe: 'vazado', v: x.id }) : ''}` : botao('acertar', 'Já acertamos por fora', { classe: 'vazado', v: x.id })}</section>`;
    return `<h1>Plantões devidos</h1><p class="fraco">Só você e a outra pessoa veem isto. A coordenação não vê.</p>${devo.length ? `<h2>Você deve ${devo.length}</h2>${devo.map((x) => item(x, x.para)).join('')}` : ''}${devem.length ? `<h2>Devem ${devem.length} para você</h2>${devem.map((x) => item(x, x.deve)).join('')}` : ''}${devo.length + devem.length ? '' : '<p>Nenhum plantão pendente.</p>'}`;
  },

  aprovar() {
    const esp = e.trocas.filter((t) => t.situacao === 'aceita'), fim = e.trocas.filter((t) => t.situacao === 'aprovada' || t.situacao === 'recusada');
    const item = (t) => `<button type="button" class="linha" data-acao="decidir" data-v="${t.id}"><b>${nome(t.pede)} e ${nome(t.aceita)}</b><span>${dm(t.folga)} por ${t.volta ? dm(t.volta) : 'dia a combinar'}</span><span class="${avisada(t) ? 'aviso' : 'bom'}">${avisada(t) ? 'Tem aviso para conferir' : 'Dentro de todas as regras'}</span></button>`;
    return `<h1>${esp.length === 0 ? 'Nenhuma troca esperando você' : esp.length === 1 ? '1 troca esperando você' : `${esp.length} trocas esperando você`}</h1>${esp.map(item).join('')}<p class="fraco">Sem a sua resposta, a troca não vale.</p>${fim.length ? `<h2>Decididas</h2>${fim.map((t) => `<p class="linha fixa"><b>${nome(t.pede)} e ${nome(t.aceita)}</b><span class="${t.situacao === 'aprovada' ? 'bom' : 'mau'}">${t.situacao === 'aprovada' ? 'Aprovada' : 'Recusada'}</span></p>`).join('')}` : ''}`;
  },

  decidir() {
    const t = troca(e.aberta), rs = regrasDe(t), tem = rs.some((r) => !r.ok), trava = rs.some((r) => r.bloqueia), nao = e.recusando;
    return `${volta('aprovar', 'Voltar para a lista')}<h1>${nome(t.pede)} e ${nome(t.aceita)}</h1>${dois(t)}${lista(rs)}${t.motivo ? `<p>Motivo: ${esc(t.motivo)}</p>` : ''}<p class="fraco">Conferimos só os plantões deste hospital. Compare com a escala oficial antes de aprovar.</p>
${(tem && !trava) || nao ? `<label class="campo">${nao ? 'Por que está recusando? As duas pessoas vão ler.' : 'Por que aprovar mesmo assim? Fica registrado.'}<textarea rows="2" maxlength="200" data-campo="texto">${esc(e.texto)}</textarea></label>` : ''}${trava ? '<p class="alerta">Uma regra do setor bloqueia esta troca.</p>' : ''}<p class="erro" role="alert">${e.erro}</p>
<div class="par">${botao('recusar', nao ? 'Confirmar recusa' : 'Recusar', { classe: nao ? 'cheio vermelho' : 'vazado mau' })}${nao ? botao('desistir', 'Voltar', { classe: 'vazado' }) : botao('aprovar', 'Aprovar', { extra: trava ? 'disabled' : '' })}</div>`;
  },

  painel() {
    const barra = (t, v, max, u = '') => `<li><span>${t}</span><meter min="0" max="${max}" value="${v}">${v}${u}</meter><b>${v}${u}</b></li>`;
    const total = 22 + e.porFora;
    return `<h1>Dezembro no setor</h1><p class="fraco">Totais, sem ranking de pessoas. Números de exemplo.</p><section class="dia sol"><span>Trocas feitas pelo app</span><strong class="grande">${Math.round((22 / total) * 100)}%</strong><span>22 pelo app e ${e.porFora} por fora</span><label class="campo">Trocas feitas por fora<input type="number" min="0" max="999" data-campo="porFora" value="${e.porFora}"></label></section>
<section class="cartao"><h2>31 pedidos</h2><ul class="barras">${barra('Aprovados', 22, 22)}${barra('Sem colega', 4, 22)}${barra('Recusados', 3, 22)}${barra('Cancelados', 2, 22)}</ul></section><section class="cartao"><h2>Do pedido à aprovação</h2><ul class="barras">${barra('1 a 7/12', 14, 14, ' h')}${barra('8 a 14/12', 9, 14, ' h')}${barra('15 a 21/12', 6, 14, ' h')}${barra('22 a 31/12', 5, 14, ' h')}</ul></section>`;
  },

  regras() {
    const l = [['limite', 'Limite de trocas no mês', 'trocas'], ['antecedencia', 'Antecedência do pedido', 'horas'], ['descanso', 'Descanso entre plantões', 'horas'], ['semana', 'Horas na semana', 'horas']];
    return `<h1>Regras do setor</h1><p class="fraco">Com "Avisar", você ainda pode aprovar, desde que justifique. Mude um valor e veja o efeito nos pedidos.</p>${l.map(([id, t, u]) => `<section class="cartao regra"><h2 id="r-${id}">${t}</h2><label><input type="number" min="0" max="200" data-regra="${id}" value="${e.regras[id].valor}" aria-labelledby="r-${id}"> ${u}</label><select data-regra-acao="${id}" aria-label="O que fazer: ${t}"><option value="avisa" ${e.regras[id].acao === 'avisa' ? 'selected' : ''}>Avisar</option><option value="bloqueia" ${e.regras[id].acao === 'bloqueia' ? 'selected' : ''}>Bloquear</option></select></section>`).join('')}<p class="fraco">Funções diferentes e plantões no mesmo horário são sempre bloqueados.</p>`;
  },
};

function balao(t, link) {
  const ops = t.opcoes.map((d) => `<b>${curto(d)}</b>`);
  const frase = ops.length ? `Posso trabalhar no lugar de vocês em: ${ops.join(' ou ')}.` : '';
  const ver = '<b>Ver e aceitar a troca</b><small>troca.exemplo/t/k7m2</small>';
  return `<div class="conversa"><div class="balao"><p>Oi, pessoal! Preciso folgar na <b>${curto(t.folga)}</b>, das 07h às 19h, na Imagem.</p><p>${frase}${t.depois ? ' Também posso combinar a volta depois.' : ''} Quem topa?</p>${link ? `<button type="button" class="cartaz" data-acao="ir" data-v="aceitar">${ver}</button>` : `<div class="cartaz">${ver}</div>`}</div></div>`;
}

const passar = (id, tela, texto) => botao('trocar', texto, { v: `${id}:${tela}` });
function guia() {
  const t = principal(), em = (id) => e.quem === id;
  if (!t || t.situacao === 'cancelada') return em('renata')
    ? e.tela === 'pedir' ? [2, 'Ofereça um dia de volta', 'Deixe o sábado, 16, marcado e crie a mensagem. O aviso sobre a Clínica Norte aparece só para a Renata.'] : [1, 'Renata precisa folgar no dia 12', 'Ela trabalha em dois lugares, e a agenda mostra os dois. Toque no dia 12 e em "Trocar este plantão".']
    : [1, 'A história começa com a Renata', 'Ela precisa folgar no dia 12.', passar('renata', 'agenda', 'Ver o celular da Renata')];
  if (t.situacao === 'aberta' && !t.enviada) return [3, 'A mensagem já está escrita', 'A conversa continua no WhatsApp, onde já acontece hoje. Toque em "Mandar no grupo".', em('renata') ? '' : passar('renata', 'mensagem', 'Voltar para a Renata')];
  if (t.situacao === 'aberta') return em('diego') ? [4, 'Diego recebeu o link', 'Toque no link e veja o que muda para ele antes de aceitar.'] : [4, 'Agora é com o Diego', 'Ele recebeu a mensagem no grupo.', passar('diego', 'grupo', 'Ver o celular do Diego')];
  if (t.situacao === 'aceita') return em('patricia') ? [5, 'Patrícia coordena o setor', 'Abra o pedido de Renata e Diego. As regras já foram conferidas, e a decisão é dela.'] : [5, 'Falta a coordenação', 'Diego aceitou, mas nada mudou nas agendas ainda.', passar('patricia', 'aprovar', 'Ver o celular da Patrícia')];
  if (t.situacao === 'recusada') return [6, 'A troca não vale', 'As agendas continuam como estavam, e as duas pessoas leem o motivo.', em('renata') ? '' : passar('renata', 'trocas', 'Ver como ficou para a Renata')];
  return em('renata') ? [6, 'Pronto, as duas agendas mudaram', 'Abra o comprovante ou explore à vontade. Como Patrícia, decida o pedido de Marcos e Luana, que tem um aviso, ou mude as regras.'] : [6, 'Troca aprovada', 'Veja como ficou para quem pediu.', passar('renata', 'acompanhar', 'Voltar para a Renata')];
}

function desenhar(foco) {
  const t = principal();
  app.className = `tela ${e.quem === 'patricia' ? 'coord' : ''} t-${e.tela}`;
  const cab = e.quem === 'patricia' ? '<div class="faixa"><b>Imagem</b>, Hospital Central</div>' : '';
  const nav = e.quem === 'patricia' ? [['aprovar', 'Aprovar'], ['painel', 'Painel'], ['regras', 'Regras']] : [['agenda', 'Agenda'], ['trocas', 'Trocas'], ['devidos', 'Devidos']];
  const y = app.querySelector('.corpo')?.scrollTop ?? 0;
  app.innerHTML = `${cab}<div class="corpo">${telas[e.tela]()}</div>${abas(nav)}`;
  const [n, titulo, texto, extra = ''] = guia();
  document.getElementById('guia').innerHTML = `<p class="passo">Passo ${n} de 6</p><h2>${titulo}</h2><p>${texto}</p>${extra}`;
  document.getElementById('quem').innerHTML = [['renata', 'Renata', 'pede'], ['diego', 'Diego', 'aceita'], ['patricia', 'Patrícia', 'coordena']].map(([id, a, b]) => `<button type="button" data-acao="trocar" data-v="${id}:${id === 'diego' && t?.situacao === 'aberta' && t.enviada ? 'grupo' : adiantar(id)}" aria-pressed="${e.quem === id}"><b>${a}</b> ${b}</button>`).join('');
  if (foco) { const h = app.querySelector('h1'); h.tabIndex = -1; h.focus({ preventScroll: true }); app.querySelector('.corpo').scrollTop = 0; scrollTo(0, 0); } else app.querySelector('.corpo').scrollTop = y;
}

function ir(tela) { Object.assign(e, { tela, texto: '', erro: '', recusando: false }); desenhar(true); }
function decidir(situacao) {
  const t = troca(e.aberta);
  if (situacao === 'aprovada') {
    e.plantoes = depois(e.plantoes, t);
    e.usadas[t.pede]++; e.usadas[t.aceita]++;
    if (!t.volta) e.dividas.push({ id: Math.max(0, ...e.dividas.map((x) => x.id)) + 1, deve: t.pede, para: t.aceita, texto: `na ${curto(t.folga)}` });
  }
  t.situacao = situacao; t.nota = e.texto.trim();
  if (t.pede === 'renata' && situacao === 'aprovada') e.foco = t.volta || 0;
  ir('aprovar');
}

const acoes = {
  ir: (v) => ir(v),
  ver: (v) => { e.foco = +v; desenhar(); app.querySelector(`[data-acao=ver][data-v="${v}"]`)?.focus(); },
  pedir: (v) => { const d = +v, bom = [...meus('diego')].map((p) => p.dia).find((x) => semana(x) === semana(d) && !trabalha(e.quem, x) && !avisoPrivado(e.outros[e.quem] ?? [], x, e.regras.descanso.valor)); e.rascunho = { folga: d, opcoes: e.quem === 'renata' && bom && !trabalha('diego', d) ? [bom] : [], depois: false, motivo: '', mais: false }; ir('pedir'); },
  opcao: (v) => { const o = e.rascunho.opcoes, d = +v; e.rascunho.opcoes = o.includes(d) ? o.filter((x) => x !== d) : [...o, d].sort((a, b) => a - b); desenhar(); app.querySelector(`[data-acao=opcao][data-v="${v}"]`)?.focus(); },
  depois: () => { e.rascunho.depois = !e.rascunho.depois; desenhar(); app.querySelector('[data-acao=depois]').focus(); },
  mais: () => { e.rascunho.mais = true; desenhar(); },
  criar: () => { const { folga, opcoes, depois: d, motivo } = e.rascunho, id = Math.max(...e.trocas.map((t) => t.id)) + 1; e.trocas.push({ id, pede: e.quem, aceita: null, folga, volta: null, opcoes, depois: d, motivo: motivo.trim(), situacao: 'aberta', enviada: false }); e.aberta = id; ir('mensagem'); },
  mandar: () => { troca(e.aberta).enviada = true; ir('acompanhar'); },
  escolha: (v) => { e.escolha = +v; desenhar(); app.querySelector(`[data-acao=escolha][data-v="${v}"]`)?.focus(); },
  aceitar: (v) => { const t = principal(); Object.assign(t, { aceita: e.quem, volta: +v || null, situacao: 'aceita' }); e.aberta = t.id; ir('acompanhar'); },
  abrir: (v) => { e.aberta = +v; const t = troca(e.aberta); ir(t.situacao === 'aberta' && !t.enviada ? 'mensagem' : 'acompanhar'); },
  cancelar: (v) => { troca(+v).situacao = 'cancelada'; ir('acompanhar'); },
  decidir: (v) => { e.aberta = +v; ir('decidir'); },
  aprovar: () => { if (avisada(troca(e.aberta)) && !e.texto.trim()) { e.erro = 'Escreva a justificativa para aprovar.'; desenhar(); app.querySelector('textarea').focus(); } else decidir('aprovada'); },
  recusar: () => { if (!e.recusando) { Object.assign(e, { recusando: true, texto: '', erro: '' }); desenhar(); app.querySelector('textarea').focus(); } else if (!e.texto.trim()) { e.erro = 'Escreva o motivo para recusar.'; desenhar(); app.querySelector('textarea').focus(); } else decidir('recusada'); },
  desistir: () => { Object.assign(e, { recusando: false, texto: '', erro: '' }); desenhar(); },
  acertar: (v) => { const x = e.dividas.find((y) => y.id === +v); x.espera = x.deve === e.quem ? x.para : x.deve; desenhar(); },
  confirmar: (v) => { e.dividas = e.dividas.filter((y) => y.id !== +v); desenhar(); },
  imprimir: () => window.print(),
  trocar: (v) => { const [quem, tela] = v.split(':'); e.quem = quem; e.escolha = undefined; e.foco = quem === 'renata' ? 12 : 0; if (quem === 'renata' && !trabalha('renata', 12)) e.foco = 0; if (tela === 'acompanhar' || tela === 'mensagem') e.aberta = principal().id; ir(tela); },
  recomecar: () => { e = comeco(); desenhar(true); },
};

// Caixas e botões de rádio respondem a "change"; o resto, a "click".
document.addEventListener('click', (ev) => { const b = ev.target.closest('button[data-acao]'); if (b && !b.disabled) acoes[b.dataset.acao](b.dataset.v); });
document.addEventListener('change', (ev) => {
  const c = ev.target, d = c.dataset;
  if (c.matches('input[data-acao]')) acoes[d.acao](d.v);
  else if (d.regra) { e.regras[d.regra].valor = Math.min(200, Math.max(0, Math.round(+c.value) || 0)); c.value = e.regras[d.regra].valor; } else if (d.regraAcao) e.regras[d.regraAcao].acao = c.value;
  else if (d.campo === 'porFora') { e.porFora = Math.min(999, Math.max(0, Math.round(+c.value) || 0)); desenhar(); }
});
document.addEventListener('input', (ev) => { const c = ev.target; if (c.dataset.campo === 'motivo') e.rascunho.motivo = c.value; if (c.dataset.campo === 'texto') e.texto = c.value; });

desenhar();
