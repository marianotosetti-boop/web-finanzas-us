# STATE — Registro de Ejecución y Cierre de Sprint 1 (`focofinancierous.com`)

Última actualización: 2026-12-08 (Sprint 1 finalizado · QA aprobado · Listo para push/deploy)

## Resumen Ejecutivo

- **Alcance:** 100% ejecutado dentro de `web-finanzas-us`. Ninguna otra carpeta de `webs-finanzas` fue tocada y las 25 rutas previamente indexadas permanecen intactas.
- **Resultado de Build (`npm run build` / `astro build`):** `EXIT 0` en `2.97s` (`output: static`, 28 páginas generadas, 0 errores de compilación, 0 enlaces internos rotos).
- **Listo para Push / Deploy en Cloudflare Pages:** **SÍ** (salida estática pura en `dist/`, lógica 100% client-side sin dependencias externas añadidas).

---

## Matriz de Estado Final por Tarea

| ID | Tarea | Estado | Entregable / Verificación |
|---|---|---|---|
| **PASO 0** | Archivos de control (`AGENT_RULES.md`, `BACKLOG.md`, `STATE.md`) | `DONE` | Creados en la raíz de `web-finanzas-us`. |
| **T-00** | Auditoría técnica de arquitectura, componentes y URLs | `DONE` | Mapa completo de Astro 7 + Preact 11 + Tailwind v4 y 25 rutas base. |
| **T-01** | Base de datos fiscal EE. UU. 2026 (`src/data/us-tax-2026.json`) | `PENDING_HUMAN_VERIFY` | JSON modular con Federal 2026, FICA, 50 estados + DC y límites 401(k)/IRA/HSA. |
| **T-02** | Simulador 1: US Paycheck, Tax & Retirement Calculator 2026 | `DONE` | Publicado en `/simulador-paycheck-impuestos-401k-usa`. |
| **T-03** | Simulador 2: After-Tax HYSA vs. US Treasury Bills Comparator | `DONE` | Publicado en `/comparador-hysa-vs-treasury-bills-usa`. |
| **T-04** | Exportación client-side (`.csv`/`.xlsx` y `PDF`) | `DONE` | Botones `Download Report .csv/.xlsx` y `Export Summary PDF` 100% en navegador con marca `focofinancierous.com`. |
| **T-05** | Enlazado interno, `affiliates.json`, `JSON-LD` y `sitemap.xml` | `DONE` | Enlazado contextual, bloques `rel="sponsored nofollow"`, `SoftwareApplication` + `FAQPage` y `sitemap.xml` + `sitemap-index.xml`. |
| **T-06** | Build completo de producción y QA final | `DONE` | 28 documentos HTML auditados, 0 enlaces internos rotos, AdSense y diseño preservados. |

---

## Elementos en `PENDING_HUMAN_VERIFY`

1. **`src/data/us-tax-2026.json` (Parámetros fiscales EE. UU. 2026):**
   - **Tramos Federales y Standard Deduction 2026:** `Single` ($16,100) y `Married Filing Jointly` ($32,200); 7 tramos progresivos (10% a 37%). *Referencia: IRS Rev. Proc. 2025-32.*
   - **FICA 2026:** Social Security `6.2%` hasta wage base cap de `$184,500` USD; Medicare `1.45%` + Additional Medicare Tax `0.9%` (> $200k Single / > $250k Married Joint). *Referencia: SSA 2026 Changes Fact Sheet & IRS Topic 751.*
   - **Impuesto Estatal (50 estados + DC = 51 jurisdicciones):** Incluye las 9 jurisdicciones con `0%` sobre salarios e intereses ordinarios (`AK`, `FL`, `NV`, `NH`, `SD`, `TN`, `TX`, `WA`, `WY`), estados `flat` y estados `graduated`. *Referencia: Tax Foundation — State Individual Income Tax Rates and Brackets, 2026.*
   - **Topes Pre-Tax / Retiro 2026:** `401(k)` `$24,500` (catch-up 50+: `+$8,000`; super catch-up 60–63: `+$11,250`), `IRA` `$7,500` (catch-up 50+: `+$1,100`), `HSA` `$4,400` Self-Only / `$8,750` Family (`+$1,000` catch-up 55+). *Referencias: IRS Notice 2025-67 & IRS Rev. Proc. 2025-19.*
   - *Acción sugerida:* Revisión contable/editorial rápida de tramos estatales progresivos simplificados antes o después del despliegue.
2. **`src/data/affiliates.json` (URLs comerciales de afiliados):**
   - Los bloques contextuales (*"Compare High-Yield Accounts & Treasury Brokers"* y *"Compare Tax-Advantaged IRA, 401(k) Rollover & HSA Accounts"*) ya renderizan `rel="sponsored nofollow"` leyendo desde `src/data/affiliates.json`.
   - *Acción sugerida:* Sustituir las URLs institucionales de referencia (`isPlaceholderUrl: true`) por tus enlaces definitivos de afiliado (Impact / CJ / Partnerize) cuando estén activos.

---

## Inventario de Archivos Creados y Modificados

### Archivos Creados (12)
- `AGENT_RULES.md`
- `BACKLOG.md`
- `STATE.md`
- `src/data/us-tax-2026.json`
- `src/utils/usTax2026.ts`
- `src/utils/clientReportExport.ts`
- `src/components/calculators/ReportExportButtons.tsx`
- `src/components/calculators/PaycheckRetirement2026Calculator.tsx`
- `src/components/calculators/HysaVsTbillsComparator.tsx`
- `src/components/ContextualAffiliateBlock.astro`
- `src/pages/simulador-paycheck-impuestos-401k-usa.astro`
- `src/pages/comparador-hysa-vs-treasury-bills-usa.astro`
- `src/pages/sitemap.xml.ts`

### Archivos Modificados (12)
- `public/robots.txt`
- `src/types/affiliates.ts`
- `src/data/affiliates.json`
- `src/components/BaseLayout.astro`
- `src/components/CalculatorLayout.astro`
- `src/components/RelatedCalculators.astro`
- `src/pages/index.astro`
- `src/pages/calculadora-hysa-cds.astro`
- `src/pages/calculadora-interes-compuesto-sp500.astro`
- `src/pages/calculadora-sueldo-neto-usa.astro`
- `src/pages/simulador-retiro-roth-ira-401k.astro`
- `src/pages/cuanto-rinden-50k-en-hysa-usa.astro`

---

## Mapa Técnico y Verificación QA Final (T-00 & T-06)
- **Framework:** Astro `7.4.14` + Preact `11.3.0` + Tailwind CSS `4.3.5` (SSG estático para Cloudflare Pages).
- **Páginas compiladas en `dist/`:** `28` HTML + `sitemap.xml` + `sitemap-index.xml` + `sitemap-0.xml`.
- **Enlaces internos rotos:** `0` (verificados automáticamente sobre los 28 HTML compilados).
- **Sistema visual y monetización:** Preservados íntegramente `BreakdownBar`, `ComparisonBars`, `MethodologySources`, `MobileResultBar`, `AdSlot` (`ca-pub-4888411291585261`) y todas las URLs históricas.
