# Relatório Final de Homologação — Ponto Vital

**Organização:** EnfermagemFlow  
**Projeto:** 05 — Ponto Vital  
**Instituição:** SoulCode  
**Ano:** 2026  
**Data da homologação:** 08/12/2026  
**Responsabilidade técnica:** Scrum Master / Tech Lead  
**Repositório:** https://github.com/EnfermagemFlow/Ponto-Vital

## 1. Objetivo

Este relatório tem como objetivo registrar os resultados da homologação funcional do sistema Ponto Vital, verificando o atendimento aos requisitos estabelecidos, a integração entre as camadas da aplicação e a persistência das informações no banco de dados.

## 2. Escopo da homologação

A homologação contemplou:

- Interface e funcionalidades do front-end.
- Integração entre front-end e back-end.
- Comunicação com a API REST.
- Conexão e persistência no PostgreSQL.
- Autenticação de profissionais.
- Cadastro e conclusão de tarefas assistenciais.
- Indicadores de progresso do plantão.
- Alertas automáticos de atraso.
- Filtros por unidade e status.
- Encerramento de internações.
- Controle e encerramento de sessões.

## 3. Ambiente de testes

| Componente | Tecnologia |
|---|---|
| Sistema operacional | Windows |
| Editor de código | Visual Studio Code |
| Front-end | HTML5, CSS3, TypeScript e JavaScript |
| Back-end | Node.js, Express e TypeScript |
| Banco de dados | PostgreSQL |
| Administração do banco | pgAdmin |
| Controle de versão | Git e GitHub |
| Servidor local | localhost:3000 |
| Ambiente | Desenvolvimento e homologação acadêmica |

Os testes foram realizados utilizando dados de demonstração.

## 4. Critérios de aprovação

- Atendimento aos requisitos funcionais.
- Funcionamento integrado das funcionalidades.
- Persistência dos registros no banco de dados.
- Atualização correta dos indicadores.
- Preservação do histórico assistencial.
- Identificação automática de atrasos.
- Restrição de acesso às funcionalidades protegidas após logout.

## 5. Validação dos requisitos funcionais

| Requisito | Descrição | Resultado |
|---|---|---|
| RF01 | Cadastro de tarefas por leito, procedimento, horário e prioridade. | Aprovado |
| RF02 | Conclusão de tarefas e atualização do percentual do plantão. | Aprovado |
| RF03 | Identificação automática de tarefas em atraso. | Aprovado |
| RF04 | Filtragem por ala hospitalar e situação das tarefas. | Aprovado |

## 6. Cenários de homologação

### 6.1. Cenário Regular

**Objetivo:** verificar o funcionamento das tarefas assistenciais dentro do prazo.

**Validações:**

- Cadastro de tarefas.
- Exibição das informações no painel.
- Identificação de tarefas dentro do prazo.
- Filtragem por unidade.
- Conclusão de procedimentos.
- Atualização do percentual de conclusão.

**Resultado:** aprovado.

### 6.2. Cenário Alerta/Atraso

**Objetivo:** verificar a identificação automática de procedimentos pendentes com horário expirado.

**Validações:**

- Identificação de tarefas atrasadas.
- Apresentação de alertas no painel.
- Atualização dos indicadores críticos.
- Filtragem das tarefas pendentes.
- Atualização dos alertas após conclusão ou encerramento da internação.

**Resultado:** aprovado.

## 7. Registro dos testes funcionais

### TESTE-01 — Autenticação válida

**Objetivo:** verificar o acesso de um profissional cadastrado.

**Resultado obtido:** autenticação realizada e acesso ao painel autorizado.

**Status:** aprovado.

### TESTE-02 — Autenticação inválida

**Objetivo:** impedir o acesso utilizando credenciais inválidas.

**Resultado obtido:** acesso rejeitado pelo sistema.

**Status:** aprovado.

### TESTE-03 — Conclusão de tarefas

**Objetivo:** verificar o registro da conclusão de procedimentos assistenciais.

**Resultado obtido:** tarefas atualizadas e conclusão registrada no banco de dados.

**Status:** aprovado.

### TESTE-04 — Cálculo de porcentagem

**Objetivo:** verificar o cálculo do percentual de conclusão do plantão.

**Resultado obtido:** indicadores atualizados conforme a quantidade de tarefas concluídas e tarefas ativas.

**Status:** aprovado.

### TESTE-05 — Alertas automáticos de atraso

**Objetivo:** verificar a identificação de tarefas pendentes com horário expirado.

**Resultado obtido:** tarefas atrasadas identificadas e apresentadas como críticas no painel.

**Status:** aprovado.

### TESTE-06 — Filtros por unidade e status

**Objetivo:** verificar o funcionamento dos filtros assistenciais.

**Resultado obtido:**

- Filtragem por ala hospitalar.
- Filtragem de tarefas concluídas.
- Filtragem de tarefas dentro do prazo.
- Combinação de filtros.
- Atualização dos indicadores conforme a unidade selecionada.

**Status:** aprovado.

### TESTE-07 — Encerramento de internações

**Objetivo:** verificar o registro dos desfechos de internação.

**Desfechos testados:**

- Alta por recuperação.
- Óbito.

**Resultado obtido:**

- Registro do desfecho no PostgreSQL.
- Identificação do profissional responsável pelo encerramento.
- Registro da data e do horário.
- Exclusão das internações encerradas dos indicadores ativos.
- Preservação das tarefas históricas.
- Manutenção dos cuidados não realizados como não concluídos.

**Status:** aprovado.

### TESTE-08 — Persistência dos dados

**Objetivo:** verificar a manutenção dos registros após reiniciar o servidor.

**Procedimento:** interromper a execução da aplicação, reiniciar o servidor e realizar uma nova autenticação.

**Resultado obtido:**

- Registros preservados no PostgreSQL.
- Histórico de internações mantido.
- Tarefas concluídas preservadas.
- Indicadores recuperados corretamente.
- Sessão anterior invalidada após reinício.

**Status:** aprovado.

### TESTE-09 — Logout e controle de sessão

**Objetivo:** verificar a invalidação da sessão após o encerramento do acesso.

**Resultado obtido:**

- Logout realizado corretamente.
- Retorno à tela de autenticação.
- Bloqueio de acesso direto ao painel sem sessão válida.
- Bloqueio de acesso aos recursos protegidos da API.
- Nova autenticação realizada com sucesso.

**Status:** aprovado.

## 8. Matriz de resultados

| ID | Cenário | Resultado |
|---|---|---|
| TESTE-01 | Autenticação válida | Aprovado |
| TESTE-02 | Autenticação inválida | Aprovado |
| TESTE-03 | Conclusão de tarefas | Aprovado |
| TESTE-04 | Cálculo de porcentagem | Aprovado |
| TESTE-05 | Alertas automáticos de atraso | Aprovado |
| TESTE-06 | Filtros por unidade e status | Aprovado |
| TESTE-07 | Encerramento de internações | Aprovado |
| TESTE-08 | Persistência dos dados | Aprovado |
| TESTE-09 | Logout e controle de sessão | Aprovado |

## 9. Registro de bugs corrigidos

| ID | Descrição | Situação |
|---|---|---|
| BUG-001 | Restauração e integração do cadastro de responsáveis. | Corrigido |
| BUG-002 | Salvamento de tarefas e preservação da unidade selecionada. | Corrigido |
| BUG-003 | Normalização dos campos de leito e paciente. | Corrigido |
| BUG-004 | Controle de duplicidade numérica do COREN entre profissionais ativos. | Corrigido |

O detalhamento das correções está disponível no arquivo `REVISAO.md`.

## 10. Evidências finais

Ao término da homologação, foram observados os seguintes indicadores no ambiente de testes:

| Indicador | Resultado |
|---|---|
| Total de internações registradas | 12 |
| Internações ativas | 5 |
| Internações encerradas por situação | 7 |
| Tarefas assistenciais ativas | 5 |
| Tarefas ativas concluídas | 5 |
| Tarefas críticas | 0 |
| Tarefas em monitoramento | 0 |
| Percentual de conclusão do plantão | 100% |

Os registros foram preservados após o reinício do servidor e a realização de uma nova autenticação.

As evidências foram verificadas por meio da interface do sistema, das respostas da API e de consultas realizadas no PostgreSQL através do pgAdmin.

## 11. Indicadores da homologação

| Indicador | Resultado |
|---|---|
| Requisitos funcionais aprovados | 4 de 4 |
| Cenários funcionais executados | 9 |
| Cenários aprovados | 9 |
| Cenários reprovados | 0 |
| Bugs registrados e corrigidos | 4 |
| Taxa de aprovação dos testes executados | 100% |

## 12. Integridade e preservação do projeto

Durante o processo de revisão e homologação, foram adotados os seguintes critérios:

- Preservação da identidade visual.
- Respeito à nomenclatura estabelecida pela organização.
- Preservação das funcionalidades desenvolvidas pela equipe.
- Manutenção do histórico dos registros.
- Centralização da conexão com PostgreSQL.
- Preservação das credenciais locais de conexão.
- Separação das configurações sensíveis do código-fonte.
- Registro das correções na documentação técnica.

## 13. Limitações e recomendações

A homologação foi realizada em ambiente acadêmico e não representa uma certificação de segurança ou autorização para utilização clínica.

Limitações identificadas:

- Sessões armazenadas em memória.
- Expiração de oito horas não testada mediante espera contínua.
- Validação interna do COREN sem consulta oficial ao conselho profissional.
- Ausência de normalização de zeros à esquerda na regra de unicidade numérica do COREN.
- Possibilidade de registros legados sem data ou responsável pelo encerramento.
- Ausência de reversão de desfechos pela interface.
- Necessidade de auditoria de segurança e testes de desempenho antes de uma eventual implantação real.

A aplicação não deve utilizar dados reais de pacientes nesta versão.

## 14. Parecer técnico final

Com base nos nove cenários funcionais executados, o sistema Ponto Vital apresentou funcionamento satisfatório dentro do escopo acadêmico estabelecido.

Os requisitos funcionais foram atendidos nos testes realizados, incluindo a integração entre interface, API e banco de dados.

As correções registradas permitiram a continuidade dos fluxos assistenciais, a preservação do histórico e a atualização dos indicadores.

**Parecer: APROVADO PARA ENTREGA ACADÊMICA.**

A aprovação está restrita à versão homologada localmente e aos cenários efetivamente executados.

A revisão final dos arquivos para publicação e a integração da versão homologada ao repositório oficial constituem etapas posteriores.

## 15. Registro de aprovação

**Projeto:** Ponto Vital — EnfermagemFlow

**Responsável técnico:** __________________________________

**Função:** Scrum Master / Tech Lead

**Data da homologação:** 08/12/2026

**Resultado:** 9 de 9 cenários aprovados — 100%.

**Assinatura:** __________________________________

---

**Ponto Vital — EnfermagemFlow | SoulCode | 2026**

**Homologação funcional concluída.**
---

## 16. Homologação complementar — Segurança e controle de acesso

**Data:** 09/12/2026
**Projeto:** Ponto Vital — EnfermagemFlow
**Responsabilidade técnica:** Scrum Master / Tech Lead
**Referência:** Issue #25 — US09
**Ambiente:** Desenvolvimento e homologação acadêmica.

### 16.1. Objetivo

Validar as melhorias de segurança, autorização administrativa,
controle de acesso por perfil e delegação de atividades,
preservando as funcionalidades anteriormente homologadas.

### 16.2. Ambiente de testes

| Componente | Identificação |
|---|---|
| Banco de dados | ponto_vital_seguranca |
| Migração | 006_controle_acesso.sql |
| Servidor local | localhost:3000 |
| Servidor complementar | Porta 3001 em modo de produção |
| Acesso HTTPS | Túnel privado |
| Dados utilizados | Fictícios |
| Ambiente | Acadêmico isolado |

O banco original e suas credenciais foram preservados.

### 16.3. Requisitos complementares

| Requisito | Descrição | Resultado |
|---|---|---|
| RF05 | Autorização administrativa para cadastro de profissionais | Aprovado no escopo testado |
| RF06 | Controle de acesso por perfil, com acesso integral do ADM/TI | Aprovado no escopo testado |
| RF07 | Delegação individual de atividades assistenciais | Aprovado no escopo testado |

### 16.4. Validações funcionais complementares

| Validação | Resultado |
|---|---|
| Compilação do back-end | Aprovado |
| Verificação TypeScript do front-end | Aprovado |
| Acesso à API sem sessão | HTTP 401 confirmado |
| Cadastro interno autorizado | Aprovado |
| Auditoria de seis cadastros | Aprovado |
| Controle de acesso nos quatro perfis, incluindo acesso integral do ADM/TI: criação, delegação, redelegação, conclusão, ocultação, alta, óbito, cadastro, configurações, relatórios e impressão | Aprovado conforme validação funcional do responsável técnico |
| Delegação por categoria e turno | Aprovado |
| Visualização das atividades delegadas | Aprovado |
| Conclusão pelo profissional delegado | Aprovado |
| Ocultação de cartões sem alteração dos indicadores | Aprovado |
| Configurações exclusivas do ADM/TI | Aprovado |
| Registro de alta pelo enfermeiro-chefe | Aprovado |
| Registro de óbito pelo enfermeiro-chefe | Aprovado |
| Persistência e autoria dos desfechos | Aprovado |

### 16.5. PEND-01 — Permissões da API

**Objetivo:** verificar as restrições de acesso diretamente
na API para os quatro perfis autenticados.

**Resultado obtido:**

| Perfil | Verificações aprovadas |
|---|---:|
| ADM/TI | 6 |
| Enfermeiro-chefe | 5 |
| Enfermeiro | 6 |
| Técnico de enfermagem | 6 |
| Total | 23 |

Foram confirmadas respostas HTTP 200 para operações
permitidas e HTTP 403 para operações não autorizadas,
nos cenários executados.

**Status:** aprovado.

### 16.6. PEND-02 — Limitação de tentativas

**Objetivo:** verificar o bloqueio de autorizações
administrativas inválidas.

**Resultado obtido:**

- Cinco tentativas inválidas retornaram HTTP 403.
- A sexta e a sétima tentativas retornaram HTTP 429.
- O bloqueio impediu novas tentativas durante a janela
  de restrição.

**Status:** aprovado.

### 16.7. PEND-03 — Expiração do bloqueio

**Objetivo:** verificar a liberação de novas autorizações
após o período de bloqueio.

**Resultado obtido:** após o período de espera, uma
autorização válida permitiu concluir o cadastro,
retornando HTTP 201.

**Status:** aprovado.

### 16.8. PEND-04 — Expiração da sessão

**Objetivo:** verificar a validade da sessão de oito horas.

**Procedimento:** simulação temporal controlada em
processo isolado, sem alterar o relógio do sistema
operacional ou os dados do PostgreSQL.

| Tempo simulado | Resultado |
|---|---|
| 0 hora | HTTP 200 |
| 7 horas | HTTP 200 |
| 8 horas | HTTP 401 |
| 9 horas | HTTP 401 |

A configuração de validade do cookie também foi
confirmada em 28.800.000 milissegundos.

A validação foi realizada por simulação, sem espera
contínua de oito horas.

**Status:** aprovado.

### 16.9. PEND-05 — HTTPS e segurança do cookie

**Objetivo:** verificar o comportamento da autenticação
em modo de produção com acesso HTTPS.

**Procedimento:** execução de servidor complementar
na porta 3001, com NODE_ENV=production e acesso
por túnel privado HTTPS.

| Validação | Resultado |
|---|---|
| Protocolo HTTPS | Confirmado |
| Contexto seguro do navegador | Confirmado |
| Autenticação | HTTP 200 |
| Consulta de sessão | HTTP 200 |
| Cookie HttpOnly | Confirmado |
| Cookie Secure | Confirmado |
| Cookie SameSite=Strict | Confirmado |
| Cookie Path=/api | Confirmado |
| Validade de oito horas | Confirmada |

O teste não representa implantação hospitalar real.
A conexão HTTPS externa foi disponibilizada pelo túnel.

**Status:** aprovado.

### 16.10. PEND-06 — Acesso direto às telas restritas

**Objetivo:** verificar as restrições de navegação
mediante acesso direto às telas pelo endereço.

| Perfil | Configurações | Cadastro profissional |
|---|---|---|
| ADM/TI | Permitido | Permitido |
| Enfermeiro-chefe | Bloqueado | Permitido |
| Enfermeiro | Bloqueado | Bloqueado |
| Técnico de enfermagem | Bloqueado | Bloqueado |

**Resultado:** oito de oito verificações aprovadas.

**Status:** aprovado.

### 16.11. PEND-07 — Auditoria no PostgreSQL

**Objetivo:** verificar a persistência dos responsáveis
pela delegação e conclusão das atividades.

Campos conferidos:

- delegado_para
- delegado_por
- delegado_em
- concluido_por
- concluido_em

| Internação | Situação | Delegação | Conclusão |
|---|---|---|---|
| 13 | Óbito | Registrada | Não realizada |
| 14 | Alta por recuperação | Registrada | Registrada |
| 15 | Internado | Registrada | Registrada |

Foram confirmados os responsáveis e horários das
operações realizadas.

Os cuidados não realizados permaneceram sem registro
de conclusão após o encerramento da internação.

**Status:** aprovado.

### 16.12. Matriz final dos testes complementares

| ID | Cenário | Resultado |
|---|---|---|
| PEND-01 | Permissões da API | Aprovado |
| PEND-02 | Limitação de tentativas | Aprovado |
| PEND-03 | Expiração do bloqueio | Aprovado |
| PEND-04 | Expiração da sessão | Aprovado |
| PEND-05 | HTTPS e segurança do cookie | Aprovado |
| PEND-06 | Acesso direto às telas restritas | Aprovado |
| PEND-07 | Auditoria no PostgreSQL | Aprovado |

### 16.13. Indicadores finais

| Indicador | Resultado |
|---|---|
| Cenários da homologação original | 9 |
| Cenários originais aprovados | 9 |
| Cenários complementares executados | 7 |
| Cenários complementares aprovados | 7 |
| Cenários complementares reprovados | 0 |
| Cenários complementares pendentes | 0 |
| Taxa de aprovação complementar | 100% |

### 16.14. Limitações e parecer técnico

A delegação das atividades é permitida ao ADM/TI e ao
enfermeiro-chefe, respeitando as competências
profissionais e a supervisão aplicável.

O sistema não realiza validação automática da competência
clínica por procedimento ou nível de complexidade.

As sessões e os contadores de tentativas permanecem
armazenados em memória. A configuração de turno pelo
ADM/TI permanece local, sem atualização permanente
no banco de dados.

As limitações anteriormente documentadas permanecem
aplicáveis, considerando a validação complementar
da expiração da sessão por simulação controlada.

Os sete cenários complementares foram aprovados,
sem testes pendentes no escopo definido.

**Parecer: APROVADO PARA ENTREGA ACADÊMICA.**

A aprovação não representa certificação de segurança
ou autorização para utilização hospitalar real.

### 16.15. Registro de aprovação complementar

**Projeto:** Ponto Vital — EnfermagemFlow

**Responsável técnico:** __________________________________

**Função:** Scrum Master / Tech Lead

**Data da homologação complementar:** 09/12/2026

**Resultado:** 7 de 7 cenários aprovados — 100%.

**Assinatura:** __________________________________

---

**Ponto Vital — EnfermagemFlow | SoulCode | 2026**

**Homologação original: 9 de 9 cenários aprovados.**

**Homologação complementar: 7 de 7 cenários aprovados.**

**Homologação acadêmica concluída.**
