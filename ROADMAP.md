# Roadmap Panorâmico - Sistema de Gestão de Pedidos para Food Service

**Autor:** Manus AI  
**Data:** 24 de Janeiro de 2026  
**Versão Atual do Sistema:** MVP com PDV e KDS funcionais

---

## Sumário Executivo

Este documento apresenta o roadmap completo para evolução do sistema de gestão de pedidos voltado para Food Trucks e Pequenos Restaurantes. O projeto encontra-se atualmente na fase de **MVP funcional** com módulos PDV (Ponto de Venda) e KDS (Kitchen Display System) implementados. O objetivo é entregar um sistema comercialmente viável que substitua ferramentas legadas, oferecendo funcionalidades modernas de gestão, conformidade fiscal e operação offline-first.

---

## Estado Atual do Projeto

### Funcionalidades Implementadas

O sistema atual possui uma base sólida com as seguintes capacidades operacionais:

**Backend e Infraestrutura**

O backend foi construído utilizando Node.js com Express e tRPC, proporcionando uma arquitetura type-safe que garante contratos de API consistentes entre frontend e backend. O banco de dados MySQL armazena informações estruturadas de produtos, pedidos, ingredientes e receitas (ficha técnica). A sincronização offline-first foi implementada através do PouchDB no cliente, permitindo que o sistema continue operando mesmo sem conectividade com a internet, sincronizando automaticamente quando a conexão é restabelecida.

**Módulo PDV (Ponto de Venda)**

A interface do PDV oferece uma experiência ágil para lançamento de pedidos, com grid visual de produtos organizados por categoria. O sistema de carrinho permite adicionar múltiplos itens, ajustar quantidades e aplicar modificadores personalizados (como "sem cebola" ou "adicional de bacon"). A finalização de pedidos suporta diferentes tipos (balcão, delivery, retirada) e métodos de pagamento, gerando automaticamente números sequenciais de pedido.

**Módulo KDS (Kitchen Display System)**

O KDS substitui as tradicionais impressoras de cozinha por uma interface digital em tempo real. Os pedidos aparecem instantaneamente na tela da cozinha assim que são lançados no PDV, organizados por status (pendente, em preparo, pronto). Cada pedido exibe um cronômetro visual que indica o tempo decorrido desde o recebimento, auxiliando na gestão do tempo de preparo e priorização.

**Qualidade e Testes**

O sistema possui cobertura de testes automatizados com Vitest, incluindo testes unitários para rotas de produtos e pedidos. Todos os 10 testes implementados estão passando com sucesso, validando as operações críticas de criação, listagem e atualização de dados.

---

## Roadmap de Desenvolvimento

### Fase 1: Consolidação do MVP ✅ **CONCLUÍDA**

**Objetivo:** Estabelecer base funcional com operações essenciais de PDV e KDS.

**Entregas Realizadas:**
- Schema de banco de dados completo
- APIs tRPC para produtos e pedidos
- Interface PDV com modificadores de item
- Interface KDS com cronômetro em tempo real
- Sincronização offline-first básica
- Testes automatizados (10 testes passing)

**Duração:** 3 semanas  
**Status:** ✅ Completo

---

### Fase 2: Dashboard Gerencial e Analytics 🔄 **EM ANDAMENTO**

**Objetivo:** Fornecer visibilidade gerencial sobre performance do negócio através de KPIs e relatórios visuais.

**Entregas Planejadas:**

**Dashboard Principal**

O dashboard gerencial será o centro de comando para proprietários e gestores, oferecendo uma visão consolidada do desempenho do negócio. A interface apresentará cards com métricas-chave atualizadas em tempo real, incluindo receita do dia, número de pedidos, ticket médio e taxa de conversão. Gráficos interativos construídos com Recharts permitirão análise temporal de vendas por dia, semana e mês, facilitando a identificação de tendências e sazonalidades.

**KPIs Implementados**

O sistema calculará automaticamente indicadores críticos de performance. O **Ticket Médio** será obtido dividindo a receita total pelo número de pedidos, permitindo avaliar a efetividade de estratégias de upselling. A **Curva ABC de Produtos** classificará os itens do cardápio em três categorias: produtos A (80% da receita), B (15%) e C (5%), auxiliando na gestão de estoque e decisões de cardápio. A análise de **Horários de Pico** identificará os períodos de maior movimento, otimizando escalas de equipe e preparação de ingredientes.

**Relatórios Comparativos**

Relatórios comparativos permitirão avaliar performance ao longo do tempo. O sistema gerará comparações de vendas entre dias da semana, identificando padrões de comportamento do consumidor. Comparativos mensais destacarão crescimento ou retração, enquanto análises de produtos mais vendidos por período revelarão preferências sazonais.

**Entregas Técnicas:**
- Página `/dashboard` com layout responsivo
- Componentes de gráficos reutilizáveis (Recharts)
- APIs tRPC para agregação de dados (`analytics.getKPIs`, `analytics.getSalesByPeriod`)
- Filtros de período (hoje, semana, mês, customizado)
- Exportação de relatórios em CSV

**Duração Estimada:** 2 semanas  
**Prioridade:** Alta  
**Dependências:** Dados históricos de pedidos

---

### Fase 3: Gestão de Estoque Inteligente 📦 **PRÓXIMA**

**Objetivo:** Automatizar controle de estoque através de ficha técnica, reduzindo desperdícios e evitando rupturas.

**Entregas Planejadas:**

**Ficha Técnica de Produtos**

Cada produto do cardápio terá uma ficha técnica associada, definindo os ingredientes necessários e suas quantidades. Por exemplo, um X-Burger consumirá 1 pão, 150g de carne, 2 fatias de queijo, 50g de alface e 30ml de molho especial. Essa estrutura permitirá rastreabilidade completa do consumo de insumos.

**Baixa Automática de Estoque**

Quando um pedido for finalizado no PDV, o sistema executará automaticamente a baixa dos ingredientes correspondentes no estoque. Se um cliente pedir 2 X-Burgers, o sistema deduzirá 2 pães, 300g de carne, 4 fatias de queijo, e assim sucessivamente. Essa automação elimina a necessidade de controle manual e garante precisão nos níveis de estoque.

**Alertas e Notificações**

O sistema monitorará continuamente os níveis de estoque e emitirá alertas quando ingredientes atingirem o estoque mínimo configurado. Notificações visuais aparecerão no dashboard e no PDV, indicando quais ingredientes precisam ser repostos. Produtos com ingredientes em falta serão automaticamente marcados como indisponíveis no cardápio, evitando vendas impossíveis de serem atendidas.

**Interface de Gestão**

Uma interface dedicada permitirá cadastro e edição de ingredientes, definição de unidades de medida (kg, litros, unidades), configuração de estoque mínimo e máximo, e registro de entradas de mercadorias. Relatórios de consumo mostrarão quais ingredientes têm maior giro e quais apresentam desperdício.

**Entregas Técnicas:**
- Tabelas `ingredients`, `recipes` (ficha técnica)
- APIs tRPC para gestão de estoque
- Lógica de baixa automática no fluxo de pedidos
- Página `/estoque` com CRUD de ingredientes
- Sistema de alertas em tempo real
- Relatório de consumo por período

**Duração Estimada:** 3 semanas  
**Prioridade:** Alta  
**Dependências:** Schema de banco atualizado

---

### Fase 4: Autenticação e RBAC (Role-Based Access Control) 🔐 **PLANEJADA**

**Objetivo:** Implementar controle de acesso baseado em papéis, garantindo segurança e segregação de funções.

**Entregas Planejadas:**

**Sistema de Autenticação**

O sistema utilizará o OAuth do Manus já configurado como base, permitindo login seguro com credenciais únicas por usuário. Cada sessão será protegida por tokens JWT com expiração configurável, garantindo que apenas usuários autenticados acessem o sistema.

**Papéis e Permissões**

Três papéis principais serão implementados, cada um com permissões específicas:

**Admin/Dono:** Acesso total ao sistema, incluindo dashboard gerencial, relatórios financeiros, configuração de cardápio, gestão de usuários, cadastro de produtos e ingredientes, e configurações fiscais. Este papel tem permissão para visualizar dados sensíveis como receita total e margem de lucro.

**Operador/Caixa:** Acesso ao PDV para lançamento de pedidos, consulta de histórico de pedidos do dia, e fechamento de caixa. Não possui permissão para alterar preços, excluir pedidos finalizados ou acessar relatórios gerenciais.

**Garçom/Atendente:** Acesso ao PDV para lançamento de pedidos e consulta de status. Não possui permissão para finalizar caixa, alterar configurações ou acessar informações financeiras.

**Proteção de Rotas**

Rotas sensíveis serão protegidas no backend através de middlewares que verificam o papel do usuário autenticado. No frontend, componentes e páginas serão renderizados condicionalmente baseados nas permissões do usuário logado, ocultando funcionalidades não autorizadas.

**Auditoria**

Todas as ações críticas (criação de pedidos, alteração de preços, exclusão de dados) serão registradas em um log de auditoria, incluindo timestamp, usuário responsável e detalhes da operação.

**Entregas Técnicas:**
- Middleware de autenticação no tRPC
- Tabela `users` com campo `role`
- Procedures protegidas (`protectedProcedure`, `adminProcedure`)
- Hook `useAuth()` com verificação de permissões
- Página de login e gestão de usuários
- Log de auditoria

**Duração Estimada:** 2 semanas  
**Prioridade:** Média-Alta  
**Dependências:** Sistema de autenticação base

---

### Fase 5: Integração Fiscal (NFC-e e SAT) 🧾 **PLANEJADA**

**Objetivo:** Garantir conformidade fiscal brasileira através de emissão automática de notas fiscais.

**Entregas Planejadas:**

**Integração com API de NFC-e**

O sistema se conectará a um provedor de emissão de NFC-e (como eNotas, PlugNotas ou NFe.io) através de APIs REST. Quando um pedido for finalizado e o pagamento confirmado, o sistema enviará automaticamente os dados para emissão da nota fiscal, incluindo informações do estabelecimento, itens vendidos, valores e forma de pagamento.

**Suporte a SAT (Sistema Autenticador e Transmissor)**

Para estabelecimentos que utilizam SAT-CF-e (comum em São Paulo), o sistema se comunicará com o equipamento SAT através de biblioteca nativa, gerando cupons fiscais eletrônicos conforme legislação vigente.

**Modo de Contingência Offline**

Em caso de indisponibilidade da SEFAZ ou perda de conectividade, o sistema operará em modo de contingência, armazenando localmente as notas a serem transmitidas. Quando a conexão for restabelecida, as notas em contingência serão automaticamente enviadas para homologação.

**Gestão de Certificados Digitais**

Interface para upload e gestão de certificados digitais A1/A3, com alertas de vencimento e renovação automática quando possível.

**Entregas Técnicas:**
- Integração com API de provedor fiscal (eNotas)
- Biblioteca de comunicação com SAT
- Fila de emissão de notas com retry
- Armazenamento de XMLs e PDFs de notas
- Página de consulta e reemissão de notas
- Modo de contingência offline

**Duração Estimada:** 4 semanas  
**Prioridade:** Média  
**Dependências:** Homologação com SEFAZ, contrato com provedor

---

### Fase 6: Integração com WhatsApp Business 📱 **PLANEJADA**

**Objetivo:** Automatizar comunicação com clientes através de notificações via WhatsApp.

**Entregas Planejadas:**

**Notificações Automáticas**

O sistema enviará mensagens automáticas em momentos-chave da jornada do pedido. Quando um pedido for confirmado, o cliente receberá uma mensagem com resumo dos itens, valor total e previsão de entrega. Quando o pedido estiver pronto, uma notificação informará que pode ser retirado ou que está a caminho (no caso de delivery).

**Templates de Mensagens**

Mensagens seguirão templates aprovados pelo WhatsApp Business API, garantindo conformidade com políticas da plataforma. Templates incluirão variáveis dinâmicas como nome do cliente, número do pedido e tempo estimado.

**Integração com API Oficial**

A integração utilizará a API oficial do WhatsApp Business, garantindo confiabilidade e suporte a recursos avançados como botões interativos e confirmação de leitura.

**Entregas Técnicas:**
- Integração com WhatsApp Business API
- Sistema de filas para envio de mensagens
- Templates de mensagens configuráveis
- Página de histórico de mensagens enviadas
- Opt-in/opt-out de clientes

**Duração Estimada:** 2 semanas  
**Prioridade:** Baixa-Média  
**Dependências:** Conta WhatsApp Business API aprovada

---

### Fase 7: Melhorias de UX e Performance ⚡ **CONTÍNUA**

**Objetivo:** Refinar experiência do usuário e otimizar performance do sistema.

**Entregas Planejadas:**

**Otimizações de Performance**

Implementação de cache em múltiplas camadas (Redis para dados frequentes, cache de queries no tRPC) reduzirá latência de operações comuns. Lazy loading de componentes React diminuirá tempo de carregamento inicial. Compressão de assets e otimização de imagens melhorarão performance em conexões lentas.

**Melhorias de Interface**

Feedback visual imediato para todas as ações do usuário (loading states, toasts de sucesso/erro) aumentará percepção de responsividade. Atalhos de teclado no PDV acelerarão operações repetitivas. Modo escuro opcional reduzirá fadiga visual em ambientes de baixa luminosidade.

**Acessibilidade**

Implementação de navegação por teclado completa, suporte a leitores de tela e contraste adequado garantirão que o sistema seja utilizável por pessoas com diferentes necessidades.

**Progressive Web App (PWA)**

Transformação do sistema em PWA permitirá instalação em dispositivos móveis e tablets, funcionando como aplicativo nativo com ícone na tela inicial e operação offline completa.

**Entregas Técnicas:**
- Service Workers para PWA
- Cache strategies otimizadas
- Componentes com skeleton loading
- Atalhos de teclado
- Testes de acessibilidade (WCAG 2.1)

**Duração:** Contínua  
**Prioridade:** Média

---

### Fase 8: Módulos Complementares 🎯 **FUTURO**

**Objetivo:** Expandir funcionalidades para cobrir necessidades avançadas de gestão.

**Entregas Planejadas:**

**Gestão de Mesas (para Restaurantes)**

Sistema de controle de mesas com visualização gráfica do salão, status de ocupação, transferência de pedidos entre mesas e divisão de contas.

**Programa de Fidelidade**

Acúmulo de pontos por compra, resgate de prêmios, cupons de desconto personalizados e campanhas de marketing direcionadas.

**Integração com Delivery (iFood, Rappi)**

Recebimento automático de pedidos de plataformas de delivery, sincronização de cardápio e status de pedidos.

**Gestão de Fornecedores**

Cadastro de fornecedores, histórico de compras, comparação de preços e geração automática de pedidos de reposição baseada em estoque mínimo.

**Duração:** 6-8 semanas  
**Prioridade:** Baixa

---

## Cronograma Consolidado

| Fase | Descrição | Duração | Início | Término | Status |
|------|-----------|---------|--------|---------|--------|
| 1 | Consolidação do MVP | 3 semanas | Sem 1 | Sem 3 | ✅ Concluída |
| 2 | Dashboard Gerencial | 2 semanas | Sem 4 | Sem 5 | 🔄 Em Andamento |
| 3 | Gestão de Estoque | 3 semanas | Sem 6 | Sem 8 | 📦 Próxima |
| 4 | Autenticação e RBAC | 2 semanas | Sem 9 | Sem 10 | 🔐 Planejada |
| 5 | Integração Fiscal | 4 semanas | Sem 11 | Sem 14 | 🧾 Planejada |
| 6 | WhatsApp Business | 2 semanas | Sem 15 | Sem 16 | 📱 Planejada |
| 7 | Melhorias UX | Contínua | Sem 4 | - | ⚡ Contínua |
| 8 | Módulos Complementares | 6-8 semanas | Sem 17+ | - | 🎯 Futuro |

**Tempo Total Estimado:** 16-18 semanas para sistema comercialmente viável  
**Tempo para MVP Expandido (Fases 1-4):** 10 semanas

---

## Critérios de Sucesso

### Métricas Técnicas

O sistema será considerado bem-sucedido quando atingir os seguintes indicadores técnicos:

- **Disponibilidade:** Uptime de 99.5% ou superior
- **Performance:** Tempo de resposta médio inferior a 200ms para operações críticas
- **Cobertura de Testes:** Mínimo de 80% de cobertura de código
- **Sincronização Offline:** Resolução automática de 95% dos conflitos sem intervenção manual
- **Tempo de Recuperação:** Restauração completa em menos de 5 minutos após falha

### Métricas de Negócio

- **Redução de Tempo:** Diminuição de 40% no tempo médio de lançamento de pedidos comparado a sistemas legados
- **Precisão de Estoque:** Acurácia de 95% ou superior no controle de inventário
- **Conformidade Fiscal:** 100% das transações com emissão de nota fiscal
- **Satisfação do Usuário:** NPS (Net Promoter Score) acima de 50

---

## Riscos e Mitigações

### Riscos Técnicos

**Complexidade da Sincronização Offline**

A sincronização bidirecional entre múltiplos dispositivos pode gerar conflitos de dados difíceis de resolver automaticamente. **Mitigação:** Implementação de estratégia de resolução baseada em timestamps e UUIDs, com interface manual para conflitos críticos.

**Performance com Volume Alto**

Sistema pode apresentar degradação de performance com milhares de pedidos históricos. **Mitigação:** Implementação de paginação, arquivamento de dados antigos e otimização de queries com índices apropriados.

**Integração com APIs Externas**

Dependência de APIs de terceiros (fiscal, WhatsApp) pode causar indisponibilidade. **Mitigação:** Implementação de filas com retry exponencial e modo de contingência offline.

### Riscos de Negócio

**Curva de Aprendizado**

Usuários acostumados com sistemas legados podem resistir à mudança. **Mitigação:** Criação de tutoriais interativos, onboarding guiado e suporte dedicado nas primeiras semanas.

**Custo de Integrações**

APIs de emissão fiscal e WhatsApp Business têm custos recorrentes. **Mitigação:** Modelagem de preços que repasse custos proporcionalmente ao uso, com planos escalonados.

---

## Stack Tecnológico

### Backend
- **Runtime:** Node.js 22.x
- **Framework:** Express 4.x
- **API Layer:** tRPC 11.x (type-safe APIs)
- **Banco de Dados:** MySQL 8.x (TiDB compatível)
- **ORM:** Drizzle ORM
- **Autenticação:** JWT + OAuth (Manus)

### Frontend
- **Framework:** React 19
- **Roteamento:** Wouter
- **Estilização:** Tailwind CSS 4
- **Componentes:** shadcn/ui
- **Gráficos:** Recharts
- **State Management:** TanStack Query (via tRPC)
- **Offline Storage:** PouchDB

### DevOps e Qualidade
- **Testes:** Vitest
- **Linting:** ESLint + Prettier
- **CI/CD:** GitHub Actions (futuro)
- **Monitoramento:** Logs estruturados + Analytics

---

## Conclusão

O sistema de gestão de pedidos para Food Service encontra-se em estágio avançado de desenvolvimento, com fundações sólidas estabelecidas na Fase 1. As próximas fases focarão em agregar valor gerencial (Dashboard), automatizar operações críticas (Gestão de Estoque), garantir segurança (RBAC) e conformidade legal (Integração Fiscal).

A arquitetura offline-first garante que o sistema seja resiliente a falhas de conectividade, um requisito essencial para food trucks que operam em locais com internet instável. A escolha de tecnologias modernas e type-safe (tRPC, TypeScript) reduz bugs e acelera desenvolvimento de novas funcionalidades.

Com execução disciplinada do roadmap apresentado, o sistema estará pronto para comercialização em aproximadamente 16 semanas, oferecendo uma alternativa moderna e robusta aos sistemas legados do mercado de food service.

---

**Documento gerado por Manus AI**  
**Última atualização:** 24 de Janeiro de 2026
