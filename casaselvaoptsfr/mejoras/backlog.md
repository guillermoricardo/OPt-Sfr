# Backlog de mejoras

<!-- Ideas de mejora que no entran en el sprint actual pero que no queremos perder.
     No es un compromiso, es un repositorio de ideas.
     Añadir una entrada cada vez que surja una idea durante el desarrollo. -->

---

## Formato de entrada

```
### [MEJORA-XX] Título de la idea
**Área:** Frontend / Backend / UX / Infraestructura / Negocio
**Prioridad estimada:** Alta / Media / Baja
**Origen:** De dónde salió la idea (conversación, feedback de usuario, etc.)

Descripción breve de la mejora y por qué aportaría valor.
```

---

<!-- Ejemplo (borrar cuando haya entradas reales):

### [MEJORA-01] Modo oscuro
**Área:** Frontend
**Prioridad estimada:** Media
**Origen:** Petición recurrente durante beta

Implementar dark mode usando las variables CSS del design system.
Ya está parcialmente preparado con las variables de color semánticas.

-->

## Agente de reservas: criterios por definir
- **Nombre:** el sitio dice "Selva" y el prompt dice "Chacha". Unificar.
- **Confirmación de reservas:** el prompt de Chacha crea el evento, registra en Sheets y envía el email de confirmación directamente; la base de conocimiento (sección 7) dice que el equipo valida la disponibilidad antes de confirmar. Definir cuál aplica. Prioridad: alta.
- **Límite de uso por IP:** el actual es en memoria; si hay abuso, pasar a un límite persistente (p. ej. Vercel KV o Upstash). Prioridad: baja.
- **Historial del chat:** hoy se pierde al recargar la página. Prioridad: baja.

## Decisiones tomadas (2026-12-10)
- **Nombre del agente:** Chacha (sitio y prompt unificados).
- **Confirmación:** Chacha confirma la reserva sola tras verificar disponibilidad en Google Calendar. Base de conocimiento (sección 7) actualizada.
- **Estado:** en prueba para revisión del cliente. Cuando la acepte, se conectará a Zavia (por definir alcance de la integración).
