# Agente de reservas migrado de Relevance AI a Claude

**Fecha:** 2026-11-05 10:55
**Tipo:** Feature / Migración

## Qué se hizo
- El chat del sitio ya no es un placeholder: ahora conversa con Claude a través de un endpoint propio (`/api/chat`) con respuesta en streaming.
- El prompt de Chacha (con el nuevo paso 5: registro en la hoja de Google Sheets "registro de estancias CSS", columnas A:O, sin tocar P y Q) y la base de conocimiento viven en `assets/agent/` y se pueden editar como texto.
- Las herramientas (Google Calendar, Sheets, Gmail, Stripe) se conectan por el servidor MCP de Composio mediante el conector MCP de la API de Claude.
- Se añaden protecciones básicas al endpoint: límite de mensajes, longitud y peticiones por IP.

## Qué se modificó
- `assets/agent/Chacha_prompt.md` (nuevo)
- `src/lib/agent.ts` (nuevo)
- `src/app/api/chat/route.ts` (nuevo)
- `src/components/ChatWidget.tsx` (nuevo; reemplaza a `ChatWidgetPlaceholder.tsx`, que queda sin uso)
- `src/app/[locale]/layout.tsx`, `src/messages/es.json`, `src/messages/en.json`
- `next.config.ts` (incluye `assets/agent/` en el despliegue de `/api/chat`)
- `.env.example` (nuevo), `docs/architecture.md`

## Por qué
Se deja Relevance AI para tener el agente dentro del propio proyecto: el prompt y la base de conocimiento quedan versionados en el repositorio y el costo pasa a ser el uso de la API de Claude.

## Pendiente
- Configurar en Vercel `ANTHROPIC_API_KEY` y `COMPOSIO_MCP_URL` (ver `.env.example`).
- Probar una reserva completa de punta a punta (Calendar, Sheets, Gmail) antes de publicar.
- Decidir nombre del agente (Selva en el sitio, Chacha en el prompt) y si el equipo valida cada reserva (ver `mejoras/backlog.md`).
