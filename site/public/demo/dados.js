// Dados inventados da demonstração. O relógio está parado em 5 de janeiro de 2027, às 14:20.
import { momento } from './regras.js';

const dia = (quem, dias) => dias.map((d) => ({ quem, dia: d, hora: 7, horas: 12 }));

export function comeco() {
  return {
    quem: 'renata', tela: 'agenda', foco: 12, agora: momento(5, 14) + 20 * 60e3,
    pessoas: {
      renata: { nome: 'Renata', completo: 'Renata Alves', funcao: 'Técnico(a) em radiologia', matricula: '00317' },
      diego: { nome: 'Diego', completo: 'Diego Martins', funcao: 'Técnico(a) em radiologia', matricula: '00295' },
      luana: { nome: 'Luana', completo: 'Luana Prado', funcao: 'Técnico(a) em radiologia', matricula: '00308' },
      marcos: { nome: 'Marcos', completo: 'Marcos Teles', funcao: 'Técnico(a) em radiologia', matricula: '00274' },
      patricia: { nome: 'Patrícia', completo: 'Patrícia Lemos' },
    },
    plantoes: [
      ...dia('renata', [1, 5, 8, 12, 15, 19, 22, 26, 29]),
      ...dia('diego', [2, 7, 9, 14, 16, 21, 23, 28, 30]),
      ...dia('luana', [2, 6, 9, 13, 16, 20, 23, 27, 30]),
      ...dia('marcos', [4, 7, 11, 14, 18, 21, 25, 28]),
    ],
    outros: { renata: [3, 6, 10, 13, 17, 20, 24, 27, 31].map((d) => ({ dia: d, hora: 19, horas: 12, onde: 'Clínica Norte' })) },
    usadas: { renata: 1, diego: 0, luana: 3, marcos: 1 },
    regras: {
      limite: { valor: 3, acao: 'avisa' }, antecedencia: { valor: 24, acao: 'avisa' },
      descanso: { valor: 11, acao: 'avisa' }, semana: { valor: 24, acao: 'avisa' },
    },
    trocas: [{ id: 1, pede: 'marcos', aceita: 'luana', folga: 18, volta: 23, opcoes: [23], situacao: 'aceita', motivo: '' }],
    dividas: [
      { id: 1, deve: 'renata', para: 'luana', texto: 'na terça, 15 de dezembro' },
      { id: 2, deve: 'marcos', para: 'renata', texto: 'no sábado, 19 de dezembro' },
    ],
    rascunho: null, aberta: 0, texto: '', erro: '', recusando: false, porFora: 9,
  };
}
