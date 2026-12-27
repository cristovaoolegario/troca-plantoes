// Regras de troca. Funções puras: recebem os dados e devolvem o resultado, sem tocar na tela.
// Os dias são de janeiro de 2027, e a semana vai de segunda a domingo.

const HORA = 3600e3;
export const momento = (dia, hora) => Date.UTC(2027, 0, dia, hora);
const inicio = (p) => momento(p.dia, p.hora);
const fim = (p) => inicio(p) + p.horas * HORA;
export const semana = (dia) => Math.floor((dia + 3) / 7);

// Como ficam os plantões se a troca for aprovada. Sem dia de volta, é uma cobertura.
export function depois(plantoes, t) {
  return plantoes.map((p) => {
    if (p.quem === t.pede && p.dia === t.folga) return { ...p, quem: t.aceita };
    if (t.volta && p.quem === t.aceita && p.dia === t.volta) return { ...p, quem: t.pede };
    return p;
  });
}

function menorDescanso(plantoes, dias) {
  const ps = [...plantoes].sort((a, b) => inicio(a) - inicio(b));
  let menor = Infinity;
  for (let i = 1; i < ps.length; i++) {
    if (dias.includes(ps[i].dia) || dias.includes(ps[i - 1].dia)) menor = Math.min(menor, (inicio(ps[i]) - fim(ps[i - 1])) / HORA);
  }
  return menor;
}

// Confere a troca com os plantões do setor. Nunca recebe os plantões de outros lugares.
export function conferir({ plantoes, usadas, regras, pessoas, agora }, t) {
  const nome = (id) => pessoas[id].nome;
  const dois = [t.pede, t.aceita], dias = [t.folga, t.volta].filter(Boolean);
  const novo = depois(plantoes, t), de = (id) => novo.filter((p) => p.quem === id);
  const r = [];
  const por = (id, ok, bom, mau, acao) => r.push({ id, ok, texto: ok ? bom : mau, bloqueia: !ok && acao === 'bloqueia' });

  por('funcao', pessoas[t.pede].funcao === pessoas[t.aceita].funcao, 'Mesma função', 'Funções diferentes', 'bloqueia');

  const choque = dois.find((id) => new Set(de(id).map((p) => p.dia)).size < de(id).length);
  por('horario', !choque, 'Sem plantões no mesmo horário', choque && `${nome(choque)} já trabalha nesse horário`, 'bloqueia');

  const passou = dois.filter((id) => usadas[id] + 1 > regras.limite.valor);
  por('limite', !passou.length, `Dentro do limite de ${regras.limite.valor} trocas no mês`, `${passou.map(nome).join(' e ')} passaria do limite de ${regras.limite.valor} trocas`.replace(/ e (.*) passaria/, ' e $1 passariam'), regras.limite.acao);

  const horas = Math.floor((momento(Math.min(...dias), 7) - agora) / HORA);
  const quanto = horas >= 48 ? `${Math.floor(horas / 24)} dias` : `${horas} horas`;
  por('antecedencia', horas >= regras.antecedencia.valor, `Pedido com ${quanto} de antecedência`, `Só ${quanto} de antecedência. O mínimo é ${regras.antecedencia.valor} horas`, regras.antecedencia.acao);

  const cansado = dois.find((id) => menorDescanso(de(id), dias) < regras.descanso.valor);
  por('descanso', !cansado, `Pelo menos ${regras.descanso.valor} horas de descanso`, cansado && `${nome(cansado)} teria menos de ${regras.descanso.valor} horas de descanso`, regras.descanso.acao);

  let excesso = null;
  for (const id of dois) for (const d of dias) {
    const h = de(id).filter((p) => semana(p.dia) === semana(d)).reduce((s, p) => s + p.horas, 0);
    if (h > regras.semana.valor && (!excesso || h > excesso.h)) excesso = { id, h };
  }
  por('semana', !excesso, `Até ${regras.semana.valor} horas na semana`, excesso && `${nome(excesso.id)} faria ${excesso.h} horas na semana. O limite é ${regras.semana.valor}`, regras.semana.acao);
  return r;
}

// Avisos sobre outro emprego. Só podem aparecer para a própria pessoa.
export function avisoPrivado(outros, dia, descanso) {
  const a = momento(dia, 7), b = a + 12 * HORA;
  for (const p of outros) {
    if (inicio(p) < b && fim(p) > a) return `Você já trabalha na ${p.onde} nesse horário.`;
    if (fim(p) <= a && a - fim(p) < descanso * HORA) return `Você sai da ${p.onde} às 07:00 desse dia.`;
    if (inicio(p) >= b && inicio(p) - b < descanso * HORA) return `Você entra na ${p.onde} às 19:00 desse dia.`;
  }
  return '';
}
