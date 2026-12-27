# Plano da primeira versão

27/12/2026. Baseado no [resumo do produto](resumo-do-produto.md) e nas [17 telas](https://claude.ai/artifact/6wmKT5GNxSJyFLLVeTvbTn). Nada foi programado.

## O que a primeira versão entrega

Uma pessoa pede a troca, manda o link no WhatsApp, o colega aceita, a coordenação aprova e as duas agendas mudam. O resto existe para apoiar esse caminho.

**Fora:** venda de plantão, leitura de escala por foto ou PDF, montagem de escala, bot de WhatsApp, duas aprovações, app nas lojas e integração com ponto ou RH.

## Base técnica

A mesma do app-professores, que já roda neste computador:

| Parte | Escolha | Por quê |
|---|---|---|
| Servidor | Go, um único programa | Simples de publicar, e a base já existe |
| Telas | HTML, CSS e JavaScript servidos pelo Go | Sem Node, que não está instalado aqui |
| Banco | Postgres 16 com isolamento por linha (RLS) | O próprio banco impede um setor de ver o outro |
| Testes | Go e Playwright no navegador | Mesmo esquema do app-professores |
| Comprovante | Página pronta para imprimir ou salvar em PDF pelo navegador | Evita um gerador de PDF na primeira versão |

**Copiar e adaptar:** sessão, login com Google, envio de e-mail, limite de tentativas, instalação no celular, verificações automáticas e o padrão de isolamento. Fica em repositório separado, sem código compartilhado entre os dois produtos.

**Muda:** o login usa código de 6 números em vez de link. O link do e-mail pode abrir em outro navegador e perder a troca que veio do WhatsApp.

## Dados

| Tabela | Guarda |
|---|---|
| `people` | Nome e e-mail |
| `hospitals`, `sectors` | Hospital, setor e fuso horário |
| `memberships` | Pessoa no setor: função, matrícula, papel (equipe ou coordenação) e situação (aguardando, ativa, saiu) |
| `shifts` | Plantão com início, fim, quem trabalha e setor |
| `private_shifts` | Plantão de outro lugar, visível só para a própria pessoa |
| `sector_rules` | Valor de cada regra e se avisa ou bloqueia |
| `swaps` | Pedido, situação, tipo, código do link, se é tardio e motivo |
| `swap_options` | Datas de volta oferecidas |
| `swap_checks` | Resultado das regras no momento do aceite e da aprovação |
| `debts` | Quem deve plantão a quem |
| `events` | Histórico que só cresce: quem fez o quê e quando |
| `outside_swaps` | Total mensal de trocas feitas por fora, informado pela coordenação |

### Situações de uma troca

```
aberta ──colega aceita──▶ aceita ──coordenação──▶ aprovada
   │                        │                 └──▶ recusada
   ├──cancelada             ├──cancelada
   └──expirada              └──expirada
```

- Uma troca aberta ou aceita expira no início do primeiro plantão, exceto o registro tardio.
- Só a aprovação muda as agendas, tudo em uma única operação: ou muda para os dois, ou para ninguém.
- As regras rodam no aceite e **de novo na aprovação**, porque algo pode ter mudado no meio.
- Se dois colegas aceitarem ao mesmo tempo, vale o primeiro, e o outro recebe um aviso claro.
- O mesmo plantão não pode estar em duas trocas aceitas.

## Privacidade que o sistema precisa garantir

1. A coordenação nunca recebe plantões de outros hospitais, nem de forma indireta.
2. O aviso sobre outro emprego é calculado só para a própria pessoa. Ele **não pode** aparecer no resultado que vai ao colega ou à coordenação, nem tirar a pessoa da lista de compatíveis, porque isso revelaria o segundo emprego.
3. Quem abre o link sem ser do setor vê só um convite para entrar, sem nomes nem datas.
4. A matrícula aparece só para a coordenação e no comprovante.
5. Quem deve a quem é visível só para as duas pessoas.
6. Ao excluir a conta, o histórico do setor fica sem identificar a pessoa, pelo prazo que o hospital precisar.

Cada item vira um teste automático.

## Etapas

Cada etapa termina com algo que dá para abrir e testar, e só começa depois do seu "ok" na anterior.

### 1. Base e login
**Telas:** Entrar.
Projeto, banco, verificações automáticas, login por código e com Google.
**Pronto quando:** a pessoa entra, sai e entra de novo; código errado, vencido ou repetido é recusado; um setor não lê dados de outro.

### 2. Equipe e escala
**Telas:** Equipe, Cadastrar plantões, Agenda.
Convite por link, confirmação pela coordenação, padrões 12x36, dias fixos e dia por dia, e plantões de outros lugares.
**Pronto quando:** um mês em 12x36 noturno sai certo, inclusive na virada do mês; a coordenação corrige um plantão do setor e não vê os outros.

### 3. Regras
**Telas:** Regras do setor.
Função, conflito, limite mensal, antecedência, descanso, horas na semana e mesmo mês, como um módulo separado das telas.
**Pronto quando:** cada regra tem testes no limite exato (10h59 e 11h de descanso; 3ª e 4ª troca).

### 4. Troca pelo WhatsApp
**Telas:** Pedir troca, Mensagem pronta, Colega abre o link, Aguardando aprovação, Lista de trocas.
**Pronto quando:** o caminho completo funciona em dois celulares; o link encaminhado para fora do setor não revela nada; dois aceites simultâneos não quebram.

### 5. Aprovação
**Telas:** Aprovar trocas, Aprovar no celular, Troca aprovada, Comprovante.
Justificativa, recusa com motivo, pessoa substituta para aprovar e avisos por e-mail.
**Pronto quando:** aprovar muda as duas agendas e o limite do mês; aprovar com aviso exige justificativa; o comprovante traz os campos dos dois formulários reais.

> **Aqui dá para mostrar às suas entrevistadas o app funcionando,** com dados inventados.

### 6. Casos especiais
**Telas:** Plantões devidos, Registro tardio.
**Pronto quando:** uma cobertura gera dívida e a volta aprovada a encerra; "já acertamos por fora" exige a confirmação das duas pessoas; o registro tardio guarda o horário real.

### 7. Painel e preparo do piloto
**Telas:** Painel.
Lembretes, exportar e excluir dados, aviso de privacidade, servidor, cópia de segurança e teste de restauração.
**Pronto quando:** os números do painel batem com os do banco; uma cópia de segurança foi restaurada de verdade; nenhum item de privacidade está falhando.

### 8. Piloto
Um setor, dois meses. Só começa com a autorização resolvida e a equipe confirmada com antecedência.

## Testes

- **Regras:** testes rápidos, com datas fixas.
- **Isolamento:** direto no banco, tentando ler e alterar o que não pode.
- **Caminhos:** no navegador, em tamanho de celular e computador, um por tela no mínimo.
- **Aparelhos reais:** abrir o link pelo WhatsApp em Android e iPhone nas etapas 4 e 7. Isso o teste automático não cobre.

## Suposições que preciso confirmar com quem coordenou

O app funciona com o valor sugerido, mas um erro aqui gera avisos errados.

| Dúvida | Valor sugerido | Necessário na etapa |
|---|---|---|
| A semana conta de segunda a domingo? | Sim | 3 |
| Plantão noturno conta inteiro no dia em que começa? | Sim | 3 |
| O limite conta pelo mês do plantão ou do pedido? | Mês do plantão que a pessoa deixa de fazer | 3 |
| Cobertura sem volta conta no limite de trocas? | Sim, para as duas | 6 |
| Quem pode ser substituto da coordenação? | Qualquer pessoa ativa que ela escolher | 5 |

## Riscos

| Risco | O que fazer |
|---|---|
| O hospital precisa autorizar o uso de dados dos funcionários | Perguntar já. Trava o piloto, não a programação |
| Pessoa nova não consegue aceitar antes de ser confirmada | Confirmar toda a equipe antes do piloto |
| Colega não cadastrou o plantão que vai trocar | No aceite, o app pede para cadastrar, e a coordenação confere |
| Avisos por e-mail passam despercebidos | A pessoa também manda o lembrete pelo WhatsApp. Medir no piloto antes de criar notificações no celular |
| O MedPlantão já resolve o problema | Testar uma troca nele antes da etapa 4 |

## Decisões suas, por momento

- **Agora:** aprovar este plano. O repositório começa privado.
- **Antes da etapa 7:** nome do app, endereço na internet e servidor. Recomendo dados guardados no Brasil. Os preços serão pesquisados nessa hora.
- **Antes do piloto:** hospital, setor, autorização e quem responde pelos dados.
