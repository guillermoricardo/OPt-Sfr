# Conectar el agente de reservas Selva (Relevance AI)

**Fecha:** 2026-09-10 19:16
**Tipo:** Feature

## Qué se hizo
Se reemplazó la burbuja de chat placeholder ("Selva, aquí se conectará...") por el embed real del agente de Relevance AI, cargado como script en el layout con `next/script` (`strategy="lazyOnload"`).

## Qué se modificó
- `src/app/[locale]/layout.tsx` — se agrega el `<Script>` del chat-bubble de Relevance AI y se quita el `<ChatWidgetPlaceholder />`
- `src/components/ChatWidgetPlaceholder.tsx` — eliminado (ya no se usa)
- `src/messages/es.json` / `src/messages/en.json` — se elimina el namespace `chat` (nombre/placeholder), que solo usaba el componente eliminado
- `docs/roadmap.md` — se marca como hecho "Conectar el widget real del agente 'Selva' (script de Relevance AI)"

## Por qué
El propietario compartió el script de embed de su agente en Relevance AI para reemplazar el placeholder de la Fase 1 y tener el asistente de reservas funcionando en el sitio.
