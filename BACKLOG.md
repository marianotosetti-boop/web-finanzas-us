# BACKLOG — Sprint 1 (`focofinancierous.com`)

## T-00: Auditoría Técnica Inicial
- Inspeccionar estructura del proyecto, framework, configuración de build, componentes existentes (breakdown bar, methodology block, mobile result bar, contenedores de AdSense) y rutas actuales indexadas.
- Registrar el mapa técnico completo en `STATE.md`.

## T-01: Base de Datos Fiscal EE. UU. 2026
- Crear archivo JSON modular en `src/data/us-tax-2026.json` con:
  1. Tramos federales (`Federal Income Tax brackets 2026`) para `Single` y `Married Filing Jointly` + `Standard Deduction`.
  2. Reglas FICA (`Social Security wage base cap`, `Medicare` y `Additional Medicare Tax`).
  3. Impuesto estatal a la renta para los 50 estados + DC (incluyendo estados con 0% como TX, FL, WA, NV, etc.).
  4. Topes de contribución 2026 para `401(k)`, `Roth/Traditional IRA` y `HSA`.
- Marcar el entregable como `PENDING_HUMAN_VERIFY` en `STATE.md` detallando las fuentes de referencia oficiales utilizadas.

## T-02: Simulador 1 — US Paycheck, Tax & Retirement Impact Calculator 2026
- Crear calculadora interactiva profunda que estime sueldo neto real por estado y frecuencia de pago, mostrando en tiempo real el impacto en impuesto efectivo e ingreso neto al ajustar aportes pre-tax (`401(k)`, `IRA`, `HSA`).
- Requisitos funcionales y visuales:
  - Selector de Estado (50 estados + DC), Filing Status, frecuencia de pago y salario bruto anual.
  - Sliders interactivos para `% de 401(k)`, aporte `HSA` y otras deducciones pre-tax (`Traditional IRA` / beneficios).
  - Barra de desglose visual (`Net Pay` vs. `Federal Tax` vs. `State Tax` vs. `FICA` vs. `Retirement/Pre-Tax Savings`) respetando el sistema de diseño del sitio.
  - Tabla comparativa automática: *"Your same salary in 3 no-income-tax states (TX, FL, WA)"* (o en el idioma del sitio según auditoría).
  - Bloque de metodología, FAQs específicas, contenedores AdSense y barra móvil de resultados.

## T-03: Simulador 2 — After-Tax HYSA vs. US Treasury Bills Comparator
- Crear calculadora que demuestre la ventaja fiscal real de los US Treasury Bills (exentos de impuestos estatales y locales) frente a High-Yield Savings Accounts (HYSA) / CDs según estado de residencia e ingresos/tramo federal.
- Requisitos funcionales y visuales:
  - Inputs: monto a invertir, plazo (3, 6, 12 meses), APY de HYSA, yield de T-Bill, Estado, Filing Status e ingreso/tramo federal.
  - Cálculo de rendimiento bruto, impuestos federales, impuestos estatales ahorrados y `Tax-Equivalent Yield`.
  - Comparación visual lado a lado, barra de desglose, metodología, FAQs, barra móvil y veredicto dinámico con la diferencia neta en dólares.

## T-04: Exportación del Lado del Cliente (CSV/XLSX & PDF)
- Agregar botones de descarga directa (`Download Report .csv/.xlsx` y `Export Summary PDF`) en ambos simuladores nuevos (`T-02` y `T-03`).
- Ejecución 100% client-side en el navegador con desglose numérico completo, parámetros elegidos y marca de `focofinancierous.com`.

## T-05: Enlazado Interno, Afiliados y SEO Técnico
- Conectar las calculadoras existentes (ahorro, inflación, interés compuesto, etc.) mediante tarjetas o enlaces contextuales hacia los dos nuevos simuladores.
- Crear archivo centralizado `src/data/affiliates.json` e insertar bloques contextuales de recomendación listos para afiliados (ej. *"Compare High-Yield Accounts & Treasury Brokers"*) con `rel="sponsored nofollow"`.
- Incorporar datos estructurados `JSON-LD` (`SoftwareApplication` + `FAQPage`) en los nuevos simuladores y verificar/actualizar `sitemap.xml`.

## T-06: Build de Producción y QA Final
- Ejecutar build completo de producción (`npm run build`).
- Verificar integridad de rutas, enlaces internos, sitemap, ausencia de errores de compilación/consola y preservación de URLs previas.
- Cerrar `STATE.md` con el resumen ejecutivo final.
