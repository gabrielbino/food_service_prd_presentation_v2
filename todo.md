# Project TODO

## Fase 1: MVP - Core Offline-First (PDV + KDS)
- [x] Criar schema do banco de dados (produtos, pedidos, ingredientes, ficha técnica)
- [x] Popular banco de dados com dados fict- [x] Implementar sincronização offline-first com PouchDB
- [x] Desenvolver interface PDV (Ponto de Venda)
- [x] Adicionar funcionalidade de modificadores de item no PDV
- [x] Implementar KDS (Kitchen Display System) em tempo real
- [x] Conectar PDV e KDS via sincronização
- [x] Adicionar cronômetro de preparo no KDS
- [ ] Testar fluxos offline-first e sincronização## Fase 2: Dashboard e Relatórios
- [x] Criar página /dashboard com layout responsivo
- [x] Implementar cards de KPIs (Receita, Pedidos, Ticket Médio)
- [x] Adicionar gráfico de vendas por período (Recharts)
- [x] Implementar Curva ABC de produtos
- [x] Criar análise de horários de pico
- [x] Adicionar comparativo de vendas (Dia/Semana/Mês)
- [x] Implementar APIs tRPC para analytics
- [x] Adicionar filtros de período
- [ ] Criar funcionalidade de exportação CSV

## Fase 3: Gestão de Estoque
- [x] Implementar baixa automática de ingredientes ao criar pedido
- [x] Criar função para calcular consumo baseado em ficha técnica
- [x] Adicionar registro de movimentações de estoque
- [x] Criar interface de gestão de ingredientes
- [x] Implementar alertas visuais de estoque mínimo
- [x] Adicionar histórico de movimentações
- [x] Criar relatório de consumo de ingredientes
- [x] Implementar testes para gestão de estoque

## Fase 4: Autenticação e RBAC
- [x] Configurar autenticação com Manus OAuth
- [x] Criar middleware de autorização por papel (adminProcedure)
- [x] Proteger rotas de analytics e relatórios (apenas Admin)
- [x] Proteger ações de exclusão e alteração de preços (apenas Admin)
- [x] Criar interface de gestão de usuários
- [x] Adicionar controle de acesso no frontend (ocultar botões por papel)
- [x] Criar testes para RBAC

## Fase 4: Integrações Externas (Futuro)
- [ ] Integração com API de NFC-e
- [ ] Integração com SAT
- [ ] Integração com WhatsApp Business API
- [ ] Modo de contingência fiscal offline
