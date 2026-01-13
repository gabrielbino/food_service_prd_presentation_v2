# Product Requirements Document (PRD)

## Sistema de Gestão de Pedidos para Food Trucks e Pequenos Restaurantes

**Versão:** 1.0

**Autor:** Manus AI

**Data:** 2026-01-12

---

### 1. Introdução e Visão Geral

Este documento descreve os requisitos de produto e a visão para um novo sistema de gestão de pedidos (PDV/POS) projetado especificamente para as necessidades de Food Trucks e Pequenos Restaurantes. O objetivo é criar uma solução moderna, robusta e acessível que substitua sistemas legados e processos manuais, oferecendo uma plataforma integrada que otimiza operações, melhora a eficiência e impulsiona o crescimento do negócio. A arquitetura **Offline-First** é um pilar central, garantindo que a operação nunca pare, mesmo com conectividade de internet instável, um cenário comum para Food Trucks.

### 2. Objetivos e Metas

| Objetivo Estratégico | Métrica de Sucesso Chave (KPI) |
| :--- | :--- |
| **Aumentar a Eficiência Operacional** | Redução de 30% no tempo médio de lançamento de pedidos. |
| **Melhorar a Experiência do Cliente** | Aumento de 20% na taxa de recompra de clientes. |
| **Reduzir Erros e Desperdício** | Diminuição de 50% nos erros de pedidos reportados e 15% no desperdício de ingredientes. |
| **Garantir Conformidade Fiscal** | 100% de conformidade com a emissão de NFC-e e SAT no Brasil. |
| **Fornecer Inteligência de Negócio** | Aumento de 25% na utilização de dados para tomada de decisão estratégica (ex: ajuste de cardápio). |

### 3. Personas de Usuário

| Persona | Descrição | Necessidades e Dores |
| :--- | :--- | :--- |
| **Ana, a Dona do Food Truck** | 35 anos, empreendedora. Gerencia todos os aspectos do negócio, desde a cozinha até o financeiro. | Precisa de uma visão completa do negócio em tempo real, relatórios financeiros claros e uma ferramenta que funcione em qualquer lugar, sem depender de internet. A gestão de estoque é um pesadelo manual. |
| **Carlos, o Operador de Caixa** | 22 anos, estudante. Responsável por tirar pedidos, receber pagamentos e interagir com os clientes. | Necessita de uma interface rápida e intuitiva para não criar filas. Precisa de um sistema que seja fácil de aprender e que evite erros ao anotar pedidos com modificações. |
| **Mariana, a Chefe de Cozinha** | 42 anos, experiente. Comanda a cozinha e a preparação dos pratos. | Sofre com comandas de papel ilegíveis e perdas de pedidos. Precisa de uma comunicação clara e instantânea com a frente de caixa para otimizar o fluxo de preparo e o tempo de entrega. |

### 4. Requisitos Funcionais

#### 4.1. Módulo de Pedidos (PDV - Ponto de Venda)
- **Lançamento Rápido:** Interface otimizada para touch-screen, permitindo adicionar produtos ao pedido com poucos toques.
- **Tipos de Pedido:** Suporte para pedidos de **Balcão**, **Delivery** e **Mesas**.
- **Modificadores de Item:** Capacidade de adicionar/remover ingredientes (ex: "sem cebola") e incluir itens adicionais com custo extra (ex: "adicional de bacon").
- **Gestão de Clientes:** Cadastro simplificado de clientes para agilizar pedidos futuros e vincular ao histórico.
- **Pagamentos:** Integração com múltiplos métodos de pagamento (dinheiro, cartão de crédito/débito, PIX).
- **Fechamento de Caixa:** Processo guiado para fechamento e conferência de caixa ao final do turno.

#### 4.2. KDS (Kitchen Display System)
- **Visualização em Tempo Real:** Pedidos lançados no PDV aparecem instantaneamente na tela da cozinha.
- **Organização Visual:** Pedidos organizados em colunas ou cartões, com cores indicando o tempo de espera.
- **Cronômetro de Preparo:** Cada pedido exibe um cronômetro, alertando visualmente quando o tempo de preparo excede o ideal.
- **Status do Pedido:** O cozinheiro pode marcar itens ou pedidos como "Em Preparo" e "Pronto", atualizando o status no PDV.
- **Agrupamento de Itens:** O sistema deve ser capaz de agrupar itens idênticos de pedidos diferentes para otimizar a produção na chapa.

#### 4.3. Gestão de Papéis e Permissões (RBAC)
- **Admin/Dono:** Acesso irrestrito. Visualiza relatórios financeiros, gerencia cardápio, cadastra usuários, define promoções e configurações do sistema.
- **Operador/Garçom:** Acesso limitado. Pode abrir/fechar pedidos, gerenciar mesas e visualizar o status dos pedidos. Não pode alterar preços, excluir histórico ou acessar relatórios financeiros.

#### 4.4. Dashboards e KPIs
- **Painel Gerencial:** Visão consolidada com os principais indicadores de performance.
- **Ticket Médio:** Cálculo automático do valor médio gasto por cliente.
- **Curva ABC de Produtos:** Gráfico que classifica os produtos mais vendidos (A), intermediários (B) e menos vendidos (C).
- **Horários de Pico:** Análise de vendas por hora para identificar os períodos de maior movimento.
- **Comparativo de Vendas:** Gráficos comparando o faturamento por Dia, Semana e Mês.

#### 4.5. Gestão de Estoque por Ficha Técnica
- **Ficha Técnica:** Cadastro detalhado da composição de cada produto do cardápio (ex: 1 X-Burger = 1 pão, 1 hambúrguer, 1 fatia de queijo).
- **Baixa Automática:** Ao vender um produto, o sistema automaticamente deduz os ingredientes correspondentes do estoque.
- **Alerta de Estoque Mínimo:** Notificações automáticas quando um ingrediente atinge o nível mínimo pré-definido, sugerindo a necessidade de compra.
- **Entrada de Notas:** Ferramenta para dar entrada em notas fiscais de compra de fornecedores, atualizando o estoque automaticamente.

#### 4.6. Módulo Fiscal (Brasil)
- **Emissão de NFC-e:** Integração nativa com APIs para emissão da Nota Fiscal de Consumidor Eletrônica.
- **Suporte a SAT:** Compatibilidade com o hardware SAT (Sistema Autenticador e Transmissor de Cupons Fiscais Eletrônicos) para os estados que ainda o utilizam.
- **Contingência Offline:** O sistema deve ser capaz de emitir notas em modo de contingência quando a internet estiver indisponível e transmiti-las automaticamente no retorno da conexão.
- **Armazenamento e Envio:** Armazenamento seguro dos arquivos XML das notas e envio automático para o email do cliente e do contador.

#### 4.7. Integração com WhatsApp
- **Resumo do Pedido:** Envio automático de uma mensagem no WhatsApp do cliente com o resumo do pedido assim que ele é finalizado no PDV.
- **Notificação de Status:** Envio de uma mensagem automática quando o pedido é marcado como "Pronto para retirada" ou "Saiu para entrega".
- **Opt-in:** O cliente deve consentir em receber as notificações no momento do cadastro ou do pedido.

### 5. Requisitos Não-Funcionais

| Categoria | Requisito |
| :--- | :--- |
| **Performance** | O KDS deve exibir um novo pedido em menos de 500ms após o lançamento no PDV. A interface do PDV deve responder a toques em menos de 200ms. |
| **Confiabilidade** | O sistema deve ter uma disponibilidade de 99.9%. A funcionalidade offline deve garantir 100% de uptime para as operações críticas de venda. |
| **Usabilidade** | Um novo operador de caixa deve ser capaz de realizar um pedido completo sem treinamento em menos de 5 minutos. |
| **Segurança** | Todos os dados devem ser criptografados em trânsito e em repouso. O sistema deve seguir as melhores práticas de segurança para prevenir acesso não autorizado e vazamento de dados. |
| **Escalabilidade** | A arquitetura em nuvem deve suportar um aumento de 10x no número de clientes e transações sem degradação de performance. |
| **Manutenibilidade** | O código deve ser bem documentado e seguir padrões de desenvolvimento que facilitem a correção de bugs e a adição de novas funcionalidades. |

### 6. Arquitetura Offline-First

O pilar do sistema é sua capacidade de operar sem conexão com a internet. A abordagem será a seguinte:

- **Banco de Dados Local:** Cada terminal (PDV, KDS) terá um banco de dados local (ex: IndexedDB no navegador, SQLite em um aplicativo nativo) que será a fonte primária de verdade para a interface do usuário.
- **Sincronização em Background:** Um serviço em segundo plano será responsável por sincronizar os dados do banco de dados local com o servidor na nuvem assim que a conexão for detectada.
- **Resolução de Conflitos:** A estratégia utilizará UUIDs para todos os registros e "delta updates" (enviando operações ao invés do estado final) para resolver conflitos de dados que possam ocorrer quando múltiplos terminais estão offline.

---

**Fim do Documento**
