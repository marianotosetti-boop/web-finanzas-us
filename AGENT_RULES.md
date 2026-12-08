# AGENT_RULES — Reglas Operativas (`web-finanzas-us` / `focofinancierous.com`)

1. **Alcance Estricto:** Trabajar exclusivamente dentro de la carpeta `web-finanzas-us`. No modificar ningún archivo fuera de este directorio.
2. **Ejecución Autónoma Continua:** Ejecutar las tareas del backlog secuencialmente de principio a fin sin solicitar confirmación intermedia. Frenar únicamente si se requiere una credencial externa o si un bloqueo general impide continuar.
3. **Preservación del Sistema Visual y SEO:**
   - Preservar estrictamente el sistema visual existente: tipografía, paleta de colores, barras de desglose (`breakdown bar`), bloques de metodología (`methodology block`), barra móvil de resultados (`mobile result bar`) y contenedores de Google AdSense.
   - No romper ni alterar ninguna URL actualmente indexada.
4. **Límite Anti-Bucle (Máximo 2 Intentos):**
   - Ante cualquier error de build o de código, realizar como máximo **2 intentos** de corrección.
   - Si el error persiste tras el segundo intento, revertir ese cambio puntual, marcar la tarea como `BLOCKED` en `STATE.md` documentando el error exacto y continuar inmediatamente con la siguiente tarea.
5. **Arquitectura Estática y Liviana:**
   - Priorizar lógica client-side liviana (vanilla JS / módulos estáticos sin dependencias pesadas innecesarias) 100% compatible con despliegue estático en **Cloudflare Pages**.
