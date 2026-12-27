# Troca de plantões: resumo do produto

Versão de 26/12/2026, confirmada. Nada foi programado.

**Foco:** formalizar a troca que nasceu no WhatsApp, para enfermagem e radiologia. Aprovação e regras são o básico; os diferenciais são o link no WhatsApp, o plantão devido, o limite mensal e o comprovante no modelo do hospital.

## O problema

Hoje a troca é combinada pelo WhatsApp e depois formalizada em papel ou formulário digital, conforme o hospital. As mesmas datas são escritas mais de uma vez, é preciso colher assinaturas e ninguém confere as regras automaticamente.

## Para quem

Enfermeiros, técnicos de enfermagem e técnicos em radiologia/imaginologia, em hospitais públicos e privados. A adoção começa por um setor, com a equipe e a coordenação juntas.

### Dois usos

| | Profissional | Coordenação |
|---|---|---|
| **Conta** | Uma só, ligada a vários hospitais e setores | Ligada ao setor que coordena |
| **Vê** | Seus plantões de todos os lugares em uma agenda | Só os plantões e as trocas do próprio setor |
| **Faz** | Cadastra plantões, pede, oferece e aceita trocas | Convida a equipe, configura regras, aprova ou recusa |
| **Acompanha** | Limite do mês em cada hospital e plantões devidos | Painel de métricas |

A mesma pessoa pode ter os dois papéis. Um hospital nunca vê que a pessoa trabalha em outro.

## Como funciona uma troca

1. A pessoa escolhe o plantão que quer trocar e o que aceita em troca: datas específicas, um período ou retorno em aberto. O motivo é opcional.
2. Convida um colega ou publica para os compatíveis. O app gera uma mensagem com link para o WhatsApp.
3. O colega aceita, e o app confere as regras.
4. A coordenação aprova ou recusa. A recusa exige motivo.
5. A troca passa a valer, e as agendas são atualizadas.
6. O app gera um comprovante em PDF com os campos do formulário do hospital.

Até a aprovação, cada pessoa continua responsável pelo plantão original. O app envia lembretes, mas nunca aprova sozinho.

## De onde vêm os plantões

A pessoa informa seu padrão (por exemplo, 12x36, dia, a partir de uma data), o app preenche o mês e ela ajusta as exceções. A coordenação confere com a escala oficial ao aprovar, e também pode cadastrar ou corrigir plantões do seu setor.

O app só confere regras sobre plantões cadastrados, e avisa isso a quem aprova.

## Regras

| Regra | Padrão |
|---|---|
| Mesma categoria profissional | Bloqueia |
| Conflito de horário no mesmo setor ou hospital | Bloqueia |
| Limite de trocas por mês (3 e 4 nos hospitais ouvidos) | Avisa |
| As duas datas no mesmo mês | Avisa |
| Antecedência mínima | Avisa |
| Descanso entre jornadas | Avisa |
| Carga semanal | Avisa |

- A coordenação configura os valores e pode transformar avisos em bloqueios.
- Para aprovar apesar de um aviso, precisa justificar.
- O limite conta para as duas pessoas por padrão, só com trocas aprovadas.
- Conflito com plantão de outro hospital gera um aviso **só para a própria pessoa**.
- Registro depois do início do plantão é aceito como "registro tardio", com justificativa.

## Tipos de troca

- **Troca:** as duas datas definidas. Primeira versão.
- **Cobertura com dívida:** o retorno fica em aberto, e só as duas pessoas veem quem deve a quem. Primeira versão.
- **Venda:** fora da primeira versão, até entendermos melhor a prática e consultarmos um advogado trabalhista.

## Privacidade (LGPD)

- Guardamos nome, e-mail de acesso, matrícula, função, setor e plantões. Nada de pacientes, CPF ou fotos de documentos.
- Colegas veem nome, função e plantões oferecidos. A matrícula aparece só para a coordenação e no comprovante.
- O motivo da troca é opcional, com aviso de quem pode ler.
- A pessoa pode ver, exportar e pedir a exclusão dos seus dados. O histórico que o hospital precisar manter segue um prazo a definir.

## Acesso

A coordenação cria o setor, convida por link e aprova quem entra. Login por e-mail com código ou Google.

## Painel da coordenação

- Trocas pedidas, aprovadas, recusadas e canceladas
- Tempo entre pedido, aceite e aprovação
- Pedidos em cima da hora e registros tardios
- Avisos de regra mais frequentes
- Pedidos que não acharam colega

O painel mostra totais do setor, sem ranking de pessoas, para não virar ferramenta de punição.

## Piloto

- Um setor, por dois meses, gratuito. Depois, quem paga é o hospital, nunca o profissional.
- **Meta:** a maioria das trocas do setor passar pelo app.
- O app não enxerga as trocas feitas fora dele. Para medir a meta, a coordenação informa esse número uma vez por mês.

## Fases

1. **Primeira versão:** trocas, regras, aprovação, painel, PWA e link para o WhatsApp.
2. **Depois do piloto:** ajustes, leitura de escala em PDF ou foto e decisão sobre a venda.
3. **Montagem da escala.**
4. **Bot de WhatsApp**, nas últimas fases.

## Riscos em aberto

- **Autorização do hospital:** o setor usaria dados de funcionários. Antes do piloto, é preciso confirmar se a coordenação pode adotar o app sozinha ou se o hospital deve autorizar.
- **Setor do piloto:** ainda não escolhido.
- **Plantões desatualizados:** se as pessoas não mantiverem a agenda, as regras perdem valor.
- **Concorrentes:** troca com aprovação e validação de regras já existe no mercado. Ver [concorrentes.md](concorrentes.md). Falta testar o MedPlantão por dentro, o mais parecido.
- **Poucas entrevistas:** a visão atual vem de poucas pessoas próximas.

## Telas

[Desenho das 17 telas](https://claude.ai/artifact/6wmKT5GNxSJyFLLVeTvbTn), de 26/12/2026.

## Próximo passo

[Plano da primeira versão](plano-v1.md).
