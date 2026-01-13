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
- [ ] Criar dashboard gerencial
- [ ] Implementar KPIs (Ticket Médio, Curva ABC)
- [ ] Adicionar gráficos de horários de pico
- [ ] Criar comparativo de vendas (Dia/Semana/Mês)
- [ ] Implementar gestão de estoque por ficha técnica
- [ ] Adicionar alertas de estoque mínimo

## Fase 3: Autenticação e RBAC
- [ ] Implementar autenticação de usuários
- [ ] Criar papéis (Admin, Operador, Garçom)
- [ ] Adicionar controle de permissões por papel
- [ ] Proteger rotas sensíveis

## Fase 4: Integrações Externas (Futuro)
- [ ] Integração com API de NFC-e
- [ ] Integração com SAT
- [ ] Integração com WhatsApp Business API
- [ ] Modo de contingência fiscal offline
