import './style.css';
import { renderCharts } from './charts.js';
import * as D from './data.js';

const app = document.getElementById('app');

// --- Helpers ---
function $(amount) {
  const neg = amount < 0;
  const abs = Math.abs(amount);
  const formatted = abs.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return (neg ? '-$' : '$') + formatted;
}

function pct(value) {
  const sign = value > 0 ? '+' : '';
  return sign + value.toFixed(1) + '%';
}

// --- Mobile card builders ---
function mobileCard(title, rows, accent = '') {
  const accentClass = accent === 'red' ? 'border-l-cunpollo-red' : accent === 'green' ? 'border-l-success' : 'border-l-gray-200';
  const items = rows.map(([label, value, cls = '']) =>
    `<div class="flex justify-between items-baseline gap-2">
      <span class="text-gray-500 text-xs">${label}</span>
      <span class="text-xs font-semibold tabular-nums ${cls}">${value}</span>
    </div>`
  ).join('');
  return `<div class="bg-white rounded-lg border border-gray-100 border-l-4 ${accentClass} p-3 shadow-sm">
    <p class="font-semibold text-sm mb-2">${title}</p>
    <div class="space-y-1">${items}</div>
  </div>`;
}

// --- Logo ---
const logo = `<img src="/logo.png" alt="CUNPOLLO" class="h-12 sm:h-16 w-auto" />`;
const logoLarge = `<img src="/logo.png" alt="CUNPOLLO" class="h-16 sm:h-20 w-auto mx-auto" />`;

// --- Auth ---
function isAuth() {
  return sessionStorage.getItem('cunpollo_auth') === '1';
}

function init() {
  if (isAuth()) {
    renderDashboard();
  } else {
    renderLogin();
  }
}

// =====================
// LOGIN
// =====================
function renderLogin() {
  app.innerHTML = `
  <div class="min-h-screen bg-cunpollo-black flex items-center justify-center p-4">
    <div class="w-full max-w-sm">
      <div class="bg-cunpollo-dark-gray rounded-2xl border border-cunpollo-yellow/30 shadow-2xl p-6 sm:p-8 fade-in">
        <div class="flex justify-center mb-6 sm:mb-8">${logoLarge}</div>
        <h2 class="text-white text-center text-lg font-semibold mb-6">Iniciar Sesion</h2>
        <form id="login-form" class="space-y-4">
          <div>
            <label class="block text-gray-400 text-sm mb-1.5">Usuario</label>
            <input id="login-user" type="text" autocomplete="username"
              class="w-full px-4 py-2.5 bg-cunpollo-black border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-cunpollo-yellow transition-colors"
              placeholder="Ingresa tu usuario" />
          </div>
          <div>
            <label class="block text-gray-400 text-sm mb-1.5">Contrasena</label>
            <input id="login-pass" type="password" autocomplete="current-password"
              class="w-full px-4 py-2.5 bg-cunpollo-black border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-cunpollo-yellow transition-colors"
              placeholder="Ingresa tu contrasena" />
          </div>
          <div id="login-error" class="text-red-500 text-sm hidden">Usuario o contrasena incorrectos.</div>
          <button type="submit"
            class="w-full py-3 bg-cunpollo-yellow text-cunpollo-black font-bold rounded-lg hover:bg-yellow-400 active:scale-[0.98] transition-all">
            Ingresar
          </button>
        </form>
      </div>
    </div>
  </div>`;

  document.getElementById('login-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const user = document.getElementById('login-user').value.trim();
    const pass = document.getElementById('login-pass').value;
    if (user === 'admin' && pass === 'cunpollo2026') {
      sessionStorage.setItem('cunpollo_auth', '1');
      renderDashboard();
    } else {
      document.getElementById('login-error').classList.remove('hidden');
    }
  });
}

// =====================
// DASHBOARD
// =====================
function renderDashboard() {
  // --- Table rows (desktop) ---
  const deptRows = D.resumenDepartamento.map((r) => {
    const total = r.efectivo + r.transferencia;
    const p = ((total / D.totalEgresos) * 100).toFixed(1);
    return `<tr>
      <td class="font-medium whitespace-nowrap">${r.concepto}</td>
      <td class="text-right tabular-nums">${$(r.efectivo)}</td>
      <td class="text-right tabular-nums">${$(r.transferencia)}</td>
      <td class="text-right font-semibold tabular-nums">${$(total)}</td>
      <td class="text-right tabular-nums">${p}%</td>
    </tr>`;
  }).join('');

  const desgloseRows = D.desgloseEgresos.map((r) => {
    const total = r.efectivo + r.transferencia;
    const p = ((total / D.totalEgresos) * 100).toFixed(1);
    return `<tr>
      <td class="font-medium whitespace-nowrap">${r.grupo}</td>
      <td class="text-right tabular-nums">${$(r.efectivo)}</td>
      <td class="text-right tabular-nums">${$(r.transferencia)}</td>
      <td class="text-right font-semibold tabular-nums">${$(total)}</td>
      <td class="text-right tabular-nums">${p}%</td>
    </tr>`;
  }).join('');

  const alimBarRows = D.alimentosVsBar.map((r) => `<tr>
    <td class="font-medium whitespace-nowrap">${r.concepto}</td>
    <td class="text-right tabular-nums">${r.pctVenta}%</td>
    <td class="text-right tabular-nums">${$(r.ventaEstimada)}</td>
    <td class="text-right tabular-nums">${$(r.gasto)}</td>
    <td class="text-right font-semibold tabular-nums">${r.pctGastoVsVenta}%</td>
  </tr>`).join('');

  const escenarioRows = D.escenariosIVA.map((r) => `<tr>
    <td class="font-medium whitespace-nowrap">${r.escenario}</td>
    <td class="text-right tabular-nums">${$(r.egresos)}</td>
    <td class="text-right font-semibold tabular-nums ${r.utilidad < 0 ? 'text-danger' : 'text-success'}">${$(r.utilidad)}</td>
    <td class="text-right tabular-nums ${r.pct < 0 ? 'text-danger' : 'text-success'}">${pct(r.pct)}</td>
  </tr>`).join('');

  // --- Mobile cards ---
  const deptCards = D.resumenDepartamento.map((r) => {
    const total = r.efectivo + r.transferencia;
    if (total === 0) return '';
    const p = ((total / D.totalEgresos) * 100).toFixed(1);
    return mobileCard(r.concepto, [
      ['Efectivo', $(r.efectivo)],
      ['Transferencia', $(r.transferencia)],
      ['Gran Total', $(total), 'font-bold'],
      ['%', p + '%'],
    ]);
  }).filter(Boolean).join('');

  const desgloseCards = D.desgloseEgresos.map((r) => {
    const total = r.efectivo + r.transferencia;
    if (total === 0) return '';
    const p = ((total / D.totalEgresos) * 100).toFixed(1);
    return mobileCard(r.grupo, [
      ['Efectivo', $(r.efectivo)],
      ['Transferencia', $(r.transferencia)],
      ['Gran Total', $(total), 'font-bold'],
      ['%', p + '%'],
    ]);
  }).filter(Boolean).join('');

  const alimBarCards = D.alimentosVsBar.map((r) => {
    const color = r.concepto === 'Alimentos' ? '' : '';
    return mobileCard(r.concepto, [
      ['% Venta Total', r.pctVenta + '%'],
      ['Venta Estimada', $(r.ventaEstimada)],
      ['Gasto', $(r.gasto)],
      ['% Gasto vs Venta', r.pctGastoVsVenta + '%', 'font-bold'],
    ]);
  }).join('');

  const escenarioCards = D.escenariosIVA.map((r) => {
    const accent = r.utilidad < 0 ? 'red' : 'green';
    return `<div class="bg-cunpollo-dark-gray rounded-lg border border-gray-700 border-l-4 ${r.utilidad < 0 ? 'border-l-cunpollo-red' : 'border-l-success'} p-3">
      <p class="font-semibold text-sm text-white mb-2">${r.escenario}</p>
      <div class="space-y-1">
        <div class="flex justify-between"><span class="text-gray-400 text-xs">Egresos</span><span class="text-white text-xs tabular-nums">${$(r.egresos)}</span></div>
        <div class="flex justify-between"><span class="text-gray-400 text-xs">Utilidad</span><span class="text-xs font-bold tabular-nums ${r.utilidad < 0 ? 'text-danger' : 'text-success'}">${$(r.utilidad)}</span></div>
        <div class="flex justify-between"><span class="text-gray-400 text-xs">%</span><span class="text-xs font-bold tabular-nums ${r.pct < 0 ? 'text-danger' : 'text-success'}">${pct(r.pct)}</span></div>
      </div>
    </div>`;
  }).join('');

  app.innerHTML = `
  <div class="min-h-screen bg-cunpollo-gray">
    <!-- Header -->
    <header class="bg-white border-b border-gray-200 sticky top-0 z-50 no-print">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 py-2 sm:py-3 flex items-center justify-between gap-4">
        <div class="flex items-center gap-3 shrink-0">${logo}</div>
        <nav class="flex items-center gap-2 sm:gap-3">
          <a href="/gastos.html" class="inline-flex items-center gap-1.5 px-3 sm:px-4 py-1.5 sm:py-2 bg-cunpollo-yellow text-cunpollo-black text-xs sm:text-sm font-bold rounded-lg hover:bg-yellow-400 active:scale-[0.97] transition-all shadow-sm whitespace-nowrap">
            <svg class="w-3.5 h-3.5 sm:w-4 sm:h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>
            Conceptos
          </a>
          <button id="btn-logout" class="inline-flex items-center gap-1.5 px-3 sm:px-4 py-1.5 sm:py-2 bg-gray-100 text-gray-600 text-xs sm:text-sm font-medium rounded-lg hover:bg-cunpollo-red hover:text-white active:scale-[0.97] transition-all whitespace-nowrap">
            <svg class="w-3.5 h-3.5 sm:w-4 sm:h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"/></svg>
            Salir
          </button>
        </nav>
      </div>
    </header>

    <main class="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6 sm:space-y-8">

      <!-- SECCION 1: Encabezado -->
      <section class="fade-in">
        <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4">
          <div class="min-w-0">
            <h1 class="text-xl sm:text-2xl lg:text-3xl font-bold text-cunpollo-black leading-tight">Reporte Ejecutivo &mdash; ${D.MONTH}</h1>
            <p class="text-gray-500 mt-1 text-sm sm:text-base">CUNPOLLO &mdash; Administracion &mdash; <span class="text-cunpollo-yellow font-semibold">Corte Quincenal</span></p>
          </div>
          <span class="inline-flex items-center self-start sm:self-auto px-3 sm:px-4 py-1.5 bg-cunpollo-gray rounded-full text-xs sm:text-sm font-semibold text-gray-600 border border-gray-200 whitespace-nowrap shrink-0">
            Comision Asignada: 0%
          </span>
        </div>
        <!-- Banner quincenal -->
        <div class="mt-4 flex flex-col sm:flex-row gap-3">
          <div class="flex-1 bg-cunpollo-dark-gray rounded-lg px-4 py-3 flex items-start gap-3 border border-gray-700">
            <span class="text-cunpollo-yellow text-lg leading-none mt-0.5 shrink-0">&#9200;</span>
            <div>
              <p class="text-white text-sm font-semibold">Corte Quincenal</p>
              <p class="text-gray-400 text-xs">Este es el reporte del corte quincenal. Las cifras definitivas se confirmaran al cierre de mes.</p>
            </div>
          </div>
          <div class="flex-1 bg-cunpollo-dark-gray rounded-lg px-4 py-3 flex items-start gap-3 border border-gray-700">
            <span class="text-cunpollo-yellow text-lg leading-none mt-0.5 shrink-0">&#128230;</span>
            <div>
              <p class="text-white text-sm font-semibold">Reporte de Inventario</p>
              <p class="text-gray-400 text-xs">Manana se enviara el reporte con los montos en inventario para complementar este corte.</p>
            </div>
          </div>
        </div>
      </section>

      <!-- SECCION 2: KPIs -->
      <section class="fade-in fade-in-delay-1">
        <div class="grid grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4">
          ${kpiCard('Venta Total', $(D.ventaTotal), 'border-t-4 border-cunpollo-yellow', 'text-cunpollo-yellow')}
          ${kpiCard('Total Egresos', `${$(D.totalEgresos)}`, 'border-t-4 border-cunpollo-red', 'text-cunpollo-red', '102.3%')}
          ${kpiCard('Utilidad Bruta', `${$(D.utilidadBrutaConIVA)}`, 'border-t-4 border-danger bg-red-50', 'text-danger', pct(D.utilidadBrutaConIVAPct), 'con IVA 100%')}
          ${kpiCard('Utilidad Ajustada', `${$(D.utilidadAjustadaSinIVA)}`, 'border-t-4 border-success', 'text-success', pct(D.utilidadAjustadaSinIVAPct), 'deduccion 50% IVA')}
          ${kpiCard('Avance vs Forecast', `${D.avanceForecast}%`, 'border-t-4 border-cunpollo-yellow col-span-2 lg:col-span-1', 'text-cunpollo-yellow', `de ${$(D.forecast)}`)}
        </div>
        <div class="mt-4 bg-yellow-50 border border-cunpollo-yellow/40 rounded-xl p-3 sm:p-4 text-xs sm:text-sm text-gray-700 leading-relaxed">
          <span class="font-semibold text-cunpollo-black">Nota sobre la Utilidad Bruta:</span>
          El resultado negativo de ${$(D.utilidadBrutaConIVA)} refleja el escenario conservador donde el IVA (${$(D.iva)}) se paga al 100%.
          Con una deduccion fiscal del 50% del IVA, la utilidad estimada es de
          <span class="font-bold text-success">${$(D.utilidadAjustadaSinIVA)} (${pct(D.utilidadAjustadaSinIVAPct)})</span>.
          Este reporte utiliza el escenario conservador (IVA al 100%) para reflejar el egreso maximo posible. El ejemplo de deduccion al 50% se muestra como referencia.
        </div>
      </section>

      <!-- SECCION 3: Resumen de Egresos por Departamento -->
      <section class="card fade-in fade-in-delay-2">
        <h2 class="text-base sm:text-lg font-bold mb-3 sm:mb-4">Resumen de Egresos por Departamento</h2>
        <!-- Mobile: cards -->
        <div class="md:hidden space-y-2">
          ${deptCards}
          <!-- Totals -->
          <div class="bg-gray-50 rounded-lg p-3 border border-gray-200 space-y-2 mt-3">
            <div class="flex justify-between"><span class="text-sm font-bold">Total Egresos</span><span class="text-sm font-bold tabular-nums">${$(D.totalEgresos)}</span></div>
            <div class="flex justify-between"><span class="text-sm font-bold text-danger">Utilidad Bruta (IVA 100%)</span><span class="text-sm font-bold text-danger tabular-nums">${$(D.utilidadBrutaConIVA)}</span></div>
            <div class="flex justify-between"><span class="text-sm font-bold text-success">Utilidad Ajustada (50% IVA)</span><span class="text-sm font-bold text-success tabular-nums">${$(D.utilidadAjustadaSinIVA)}</span></div>
          </div>
        </div>
        <!-- Desktop: table -->
        <div class="hidden md:block table-wrap">
          <table class="data-table">
            <thead><tr>
              <th>Concepto</th>
              <th class="text-right">Efectivo</th>
              <th class="text-right">Transferencia</th>
              <th class="text-right">Gran Total</th>
              <th class="text-right">%</th>
            </tr></thead>
            <tbody>${deptRows}</tbody>
            <tfoot class="font-bold text-xs sm:text-sm">
              <tr class="bg-gray-50">
                <td>Total Egresos</td><td colspan="2"></td>
                <td class="text-right tabular-nums">${$(D.totalEgresos)}</td>
                <td class="text-right">102.3%</td>
              </tr>
              <tr class="bg-red-50">
                <td class="text-danger">Utilidad Bruta (con IVA al 100%)</td><td colspan="2"></td>
                <td class="text-right text-danger tabular-nums">${$(D.utilidadBrutaConIVA)}</td>
                <td class="text-right text-danger">${pct(D.utilidadBrutaConIVAPct)}</td>
              </tr>
              <tr class="bg-green-50">
                <td class="text-success">Utilidad Ajustada (deduccion 50% IVA)</td><td colspan="2"></td>
                <td class="text-right text-success tabular-nums">${$(D.utilidadAjustadaSinIVA)}</td>
                <td class="text-right text-success">${pct(D.utilidadAjustadaSinIVAPct)}</td>
              </tr>
            </tfoot>
          </table>
        </div>
        <p class="text-xs text-gray-500 mt-3">
          La utilidad es negativa porque incluye IVA (${$(D.iva)}) al 100%. Con una deduccion del 50%, la operacion es positiva.
        </p>
        <div class="mt-3 sm:mt-4 bg-gray-100 border border-gray-300 rounded-lg p-3 sm:p-4 text-xs sm:text-sm text-gray-700">
          <span class="font-bold text-cunpollo-black">* Nota sobre Nomina:</span> El monto de $248,544.38 ya incluye finiquitos por <span class="font-bold text-cunpollo-black">${$(D.finiquitos)}</span>.
        </div>
      </section>

      <!-- SECCION 4: Flujo de Efectivo -->
      <section class="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6 fade-in fade-in-delay-3">
        <div class="card">
          <h3 class="text-sm sm:text-base font-bold mb-3">Efectivo a Entregar</h3>
          <!-- Mobile -->
          <div class="md:hidden space-y-2">
            <div class="flex justify-between py-1.5 border-b border-gray-100"><span class="text-xs text-gray-500">Ingreso</span><span class="text-xs font-semibold tabular-nums">${$(D.flujoEfectivo.ingreso)}</span></div>
            <div class="flex justify-between py-1.5 border-b border-gray-100"><span class="text-xs text-gray-500">Egreso</span><span class="text-xs font-semibold tabular-nums">${$(D.flujoEfectivo.egreso)}</span></div>
            <div class="flex justify-between py-1.5"><span class="text-sm font-bold">Total</span><span class="text-sm font-bold text-success tabular-nums">${$(D.flujoEfectivo.total)}</span></div>
          </div>
          <!-- Desktop -->
          <div class="hidden md:block overflow-x-auto">
            <table class="data-table !min-w-0 w-full">
              <thead><tr><th>Concepto</th><th class="text-right">Monto</th></tr></thead>
              <tbody>
                <tr><td>Ingreso</td><td class="text-right tabular-nums">${$(D.flujoEfectivo.ingreso)}</td></tr>
                <tr><td>Egreso</td><td class="text-right tabular-nums">${$(D.flujoEfectivo.egreso)}</td></tr>
              </tbody>
              <tfoot><tr class="font-bold"><td>Total</td><td class="text-right text-success tabular-nums">${$(D.flujoEfectivo.total)}</td></tr></tfoot>
            </table>
          </div>
        </div>
        <div class="card">
          <h3 class="text-sm sm:text-base font-bold mb-3">Gasto en Tarjeta</h3>
          <!-- Mobile -->
          <div class="md:hidden space-y-2">
            <div class="flex justify-between py-1.5 border-b border-gray-100"><span class="text-xs text-gray-500">Ingreso</span><span class="text-xs font-semibold tabular-nums">${$(D.flujoTarjeta.ingreso)}</span></div>
            <div class="flex justify-between py-1.5 border-b border-gray-100"><span class="text-xs text-gray-500">Egreso</span><span class="text-xs font-semibold tabular-nums">${$(D.flujoTarjeta.egreso)}</span></div>
            <div class="flex justify-between py-1.5"><span class="text-sm font-bold">Total</span><span class="text-sm font-bold text-success tabular-nums">${$(D.flujoTarjeta.total)}</span></div>
          </div>
          <!-- Desktop -->
          <div class="hidden md:block overflow-x-auto">
            <table class="data-table !min-w-0 w-full">
              <thead><tr><th>Concepto</th><th class="text-right">Monto</th></tr></thead>
              <tbody>
                <tr><td>Ingreso</td><td class="text-right tabular-nums">${$(D.flujoTarjeta.ingreso)}</td></tr>
                <tr><td>Egreso</td><td class="text-right tabular-nums">${$(D.flujoTarjeta.egreso)}</td></tr>
              </tbody>
              <tfoot><tr class="font-bold"><td>Total</td><td class="text-right text-success tabular-nums">${$(D.flujoTarjeta.total)}</td></tr></tfoot>
            </table>
          </div>
        </div>
      </section>

      <!-- SECCION 5: Forecast -->
      <section class="card fade-in fade-in-delay-4">
        <h2 class="text-base sm:text-lg font-bold mb-3 sm:mb-4">Forecast de Ventas</h2>
        <div class="grid grid-cols-3 gap-3 sm:gap-4 mb-4 sm:mb-5">
          <div class="min-w-0">
            <p class="text-[10px] sm:text-xs text-gray-500 uppercase tracking-wider">Forecast</p>
            <p class="text-base sm:text-xl font-bold tabular-nums truncate">${$(D.forecast)}</p>
          </div>
          <div class="min-w-0">
            <p class="text-[10px] sm:text-xs text-gray-500 uppercase tracking-wider">Venta Actual</p>
            <p class="text-base sm:text-xl font-bold tabular-nums truncate">${$(D.ventaTotal)}</p>
          </div>
          <div class="min-w-0">
            <p class="text-[10px] sm:text-xs text-gray-500 uppercase tracking-wider">Avance</p>
            <p class="text-base sm:text-xl font-bold text-cunpollo-yellow">${D.avanceForecast}%</p>
          </div>
        </div>
        <div class="w-full bg-gray-200 rounded-full h-7 sm:h-8 overflow-hidden relative">
          <div class="progress-fill h-full rounded-full flex items-center justify-center text-xs sm:text-sm font-bold text-white"
               style="width:${D.avanceForecast}%; background: linear-gradient(90deg, #BB1521, #F7BB1F);">
            ${D.avanceForecast}%
          </div>
        </div>
      </section>

      <!-- SECCION 6: Desglose Detallado -->
      <section class="card fade-in fade-in-delay-5">
        <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-3 sm:mb-4">
          <h2 class="text-base sm:text-lg font-bold">Desglose Detallado de Egresos por Grupo</h2>
          <a href="/gastos.html#gastos-diarios" class="inline-flex items-center gap-1.5 px-3 py-1.5 bg-cunpollo-yellow text-cunpollo-black text-xs sm:text-sm font-bold rounded-lg hover:bg-yellow-400 transition-colors whitespace-nowrap self-start">
            Ver conceptos de Gastos Diarios &rarr;
          </a>
        </div>
        <!-- Mobile: cards -->
        <div class="md:hidden space-y-2">
          ${desgloseCards}
          <div class="bg-green-50 rounded-lg p-3 border border-green-200 mt-3">
            <div class="flex justify-between"><span class="text-sm font-bold text-success">Utilidad Bruta (sin IVA)</span><span class="text-sm font-bold text-success tabular-nums">${$(D.utilidadBrutaDetallada)} (${D.utilidadBrutaDetalladaPct}%)</span></div>
          </div>
        </div>
        <!-- Desktop: table -->
        <div class="hidden md:block table-wrap">
          <table class="data-table">
            <thead><tr>
              <th>Grupo</th>
              <th class="text-right">Efectivo</th>
              <th class="text-right">Transferencia</th>
              <th class="text-right">Gran Total</th>
              <th class="text-right">%</th>
            </tr></thead>
            <tbody>${desgloseRows}</tbody>
            <tfoot>
              <tr class="font-bold bg-green-50">
                <td class="text-success">Utilidad Bruta (sin IVA)</td><td colspan="2"></td>
                <td class="text-right text-success tabular-nums">${$(D.utilidadBrutaDetallada)}</td>
                <td class="text-right text-success">${D.utilidadBrutaDetalladaPct}%</td>
              </tr>
            </tfoot>
          </table>
        </div>
        <div class="mt-3 sm:mt-4 bg-gray-100 border border-gray-300 rounded-lg p-3 sm:p-4 text-xs sm:text-sm text-gray-700">
          <span class="font-bold text-cunpollo-black">Importante sobre este desglose:</span> Esta tabla <span class="font-bold text-cunpollo-black">NO incluye el IVA</span> (${$(D.iva)}) como linea de gasto. A diferencia del concentrado general de arriba — donde el IVA si esta contemplado y genera la utilidad negativa de ${$(D.utilidadBrutaConIVA)} — aqui la utilidad de <span class="font-bold text-success">${$(D.utilidadBrutaDetallada)}</span> refleja unicamente <span class="font-bold text-cunpollo-black">ventas menos gastos operativos directos</span>.
        </div>
        <div class="mt-3 sm:mt-4 space-y-2 sm:space-y-3">
          <div class="bg-gray-100 border border-gray-300 rounded-lg p-3 sm:p-4 text-xs sm:text-sm text-gray-700">
            <span class="font-bold text-cunpollo-black">* Nota sobre Nomina:</span> El monto de $248,544.38 ya incluye finiquitos por <span class="font-bold text-cunpollo-black">${$(D.finiquitos)}</span>.
          </div>
          <div class="bg-amber-50 border border-cunpollo-yellow/40 rounded-lg p-3 sm:p-4 text-xs sm:text-sm text-gray-700">
            <span class="font-bold text-cunpollo-black">Nota sobre Gasto Diario:</span> El rubro de Gasto Diario ($141,711.22) incluye un saldo pendiente de <span class="font-bold text-cunpollo-black">$19,500.00</span> que la unidad <span class="font-bold text-cunpollo-black">CHIKCUN</span> adeuda a CUNPOLLO. Al cierre de mes, CHIKCUN regresara este monto, lo cual reducira el costo de gastos diarios y mejorara el porcentaje de este rubro.
          </div>
        </div>
      </section>

      <!-- SECCION 7: Alimentos/Bar vs Ventas -->
      <section class="card fade-in">
        <h2 class="text-base sm:text-lg font-bold mb-3 sm:mb-4">Alimentos / Bar vs Ventas</h2>
        <!-- Mobile: cards -->
        <div class="md:hidden space-y-2">${alimBarCards}</div>
        <!-- Desktop: table -->
        <div class="hidden md:block table-wrap">
          <table class="data-table">
            <thead><tr>
              <th>Concepto</th>
              <th class="text-right">% Venta Total</th>
              <th class="text-right">Venta Estimada</th>
              <th class="text-right">Gasto</th>
              <th class="text-right">% Gasto vs Venta</th>
            </tr></thead>
            <tbody>${alimBarRows}</tbody>
          </table>
        </div>
      </section>

      <!-- SECCION 7B: Estrategia Comercial Bebidas -->
      <section class="fade-in">
        <div class="bg-gradient-to-r from-cunpollo-black to-cunpollo-dark-gray rounded-xl border border-cunpollo-yellow/30 p-4 sm:p-6 relative overflow-hidden">
          <div class="absolute top-0 right-0 w-24 sm:w-32 h-24 sm:h-32 bg-cunpollo-yellow/5 rounded-full -translate-y-1/2 translate-x-1/2"></div>
          <div class="relative">
            <div class="flex items-center gap-2 mb-2 sm:mb-3">
              <span class="inline-flex items-center px-2.5 sm:px-3 py-1 bg-cunpollo-yellow/20 text-cunpollo-yellow text-[10px] sm:text-xs font-bold uppercase tracking-wider rounded-full">Estrategia Q1 2026</span>
            </div>
            <h2 class="text-base sm:text-xl font-bold text-white mb-2 sm:mb-3 leading-tight">Estrategia de Reduccion de Costo Bar: del 28.1% al 16-18%</h2>
            <p class="text-gray-300 text-xs sm:text-sm leading-relaxed mb-3 sm:mb-4">
              Actualmente el costo del Bar se encuentra en <span class="text-cunpollo-red font-bold">28.1%</span> sobre su venta, impulsado principalmente por el alto peso de <span class="text-white font-semibold">refrescos</span> en la mezcla de ventas (Refresco Bar: $41,202.50 del total de $44,656.30 en gastos de bar).
              La estrategia busca cambiar la composicion de ventas hacia productos de <span class="text-white font-semibold">mayor margen</span>:
              destilados, cerveza, aguas, mocteleria y mixologia, reduciendo la dependencia de refrescos.
              Al lograr esta transicion, el costo del bar bajara a un rango de <span class="text-cunpollo-yellow font-bold">16-18%</span>, mejorando significativamente la rentabilidad. El impacto se vera reflejado en el primer trimestre 2026.
            </p>
            <div class="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3">
              <div class="bg-white/5 rounded-lg p-2.5 sm:p-4 border border-cunpollo-red/30">
                <p class="text-[10px] sm:text-xs text-gray-400 uppercase tracking-wider leading-tight">Costo Bar Actual</p>
                <p class="text-lg sm:text-2xl font-bold text-cunpollo-red mt-1">28.1%</p>
                <p class="text-[10px] sm:text-xs text-gray-500 hidden sm:block">alto peso en refrescos</p>
              </div>
              <div class="bg-white/5 rounded-lg p-2.5 sm:p-4 border border-cunpollo-yellow/30">
                <p class="text-[10px] sm:text-xs text-gray-400 uppercase tracking-wider leading-tight">Costo Bar Objetivo</p>
                <p class="text-lg sm:text-2xl font-bold text-cunpollo-yellow mt-1">16-18%</p>
                <p class="text-[10px] sm:text-xs text-gray-500 hidden sm:block">con nueva mezcla</p>
              </div>
              <div class="bg-white/5 rounded-lg p-2.5 sm:p-4 border border-success/30">
                <p class="text-[10px] sm:text-xs text-gray-400 uppercase tracking-wider leading-tight">Reduccion Esperada</p>
                <p class="text-lg sm:text-2xl font-bold text-success mt-1">~10pp</p>
                <p class="text-[10px] sm:text-xs text-gray-500 hidden sm:block">en costo sobre venta</p>
              </div>
              <div class="bg-white/5 rounded-lg p-2.5 sm:p-4 border border-white/10">
                <p class="text-[10px] sm:text-xs text-gray-400 uppercase tracking-wider leading-tight">Participacion Objetivo</p>
                <p class="text-lg sm:text-2xl font-bold text-cunpollo-yellow mt-1">30%</p>
                <p class="text-[10px] sm:text-xs text-gray-500 hidden sm:block">de la venta total</p>
              </div>
            </div>
            <div class="mt-3 sm:mt-4 bg-white/5 border border-white/10 rounded-lg p-2.5 sm:p-3">
              <p class="text-[10px] sm:text-xs text-gray-400 uppercase tracking-wider font-bold mb-2">Nueva mezcla de ventas de bar</p>
              <div class="flex flex-wrap gap-1.5 sm:gap-2">
                <span class="px-2 py-1 bg-cunpollo-yellow/20 text-cunpollo-yellow text-[10px] sm:text-xs font-semibold rounded">Destilados</span>
                <span class="px-2 py-1 bg-cunpollo-yellow/20 text-cunpollo-yellow text-[10px] sm:text-xs font-semibold rounded">Cerveza</span>
                <span class="px-2 py-1 bg-cunpollo-yellow/20 text-cunpollo-yellow text-[10px] sm:text-xs font-semibold rounded">Aguas</span>
                <span class="px-2 py-1 bg-cunpollo-yellow/20 text-cunpollo-yellow text-[10px] sm:text-xs font-semibold rounded">Mocteleria</span>
                <span class="px-2 py-1 bg-cunpollo-yellow/20 text-cunpollo-yellow text-[10px] sm:text-xs font-semibold rounded">Mixologia</span>
                <span class="px-2 py-1 bg-white/5 text-gray-500 text-[10px] sm:text-xs rounded line-through">Refrescos (reducir)</span>
              </div>
            </div>
            <div class="mt-2 sm:mt-3 flex items-start gap-2 bg-cunpollo-yellow/10 rounded-lg p-2.5 sm:p-3">
              <span class="text-cunpollo-yellow text-base sm:text-lg leading-none mt-0.5 shrink-0">&#9432;</span>
              <p class="text-xs sm:text-sm text-gray-300">
                El refresco representa actualmente el 92% del gasto de bar. Al diversificar hacia destilados, cerveza, aguas y mixologia — productos con margenes superiores — se proyecta bajar el costo de bar al 16-18% e incrementar la participacion de bebidas al 30% de la venta total.
              </p>
            </div>
            <div class="mt-2 sm:mt-3 flex items-start gap-2 bg-white/5 border border-white/10 rounded-lg p-2.5 sm:p-3">
              <span class="text-white text-base sm:text-lg leading-none mt-0.5 shrink-0">&#9889;</span>
              <p class="text-xs sm:text-sm text-gray-300">
                <span class="text-white font-semibold">Importante:</span> Buscar un mayor porcentaje de venta en bebidas <span class="text-white font-semibold">no significa que el cliente coma menos o compre menos comida.</span> La estrategia se enfoca en vender minimo 2 bebidas por persona en lugar de 1, combinado con el push de productos de mayor margen. El resultado es <span class="text-cunpollo-yellow font-semibold">mas ingreso por ticket</span> y <span class="text-success font-semibold">mayor rentabilidad</span>, sin afectar la venta de alimentos.
              </p>
            </div>
          </div>
        </div>
      </section>

      <!-- SECCION 8: Graficos -->
      <section class="fade-in">
        <h2 class="text-base sm:text-lg font-bold mb-3 sm:mb-4">Graficos</h2>
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
          <div class="card">
            <h3 class="text-sm sm:text-base font-semibold mb-3">Distribucion de Egresos por Departamento</h3>
            <div class="relative h-[280px] sm:h-[320px]"><canvas id="chart-dona"></canvas></div>
          </div>
          <div class="card">
            <h3 class="text-sm sm:text-base font-semibold mb-3">Top 5 Gastos por Grupo</h3>
            <div class="relative h-[280px] sm:h-[320px]"><canvas id="chart-top-gastos"></canvas></div>
          </div>
          <div class="card lg:col-span-2">
            <h3 class="text-sm sm:text-base font-semibold mb-3">Alimentos vs Bar &mdash; % Costo sobre Venta</h3>
            <div class="relative h-[220px] sm:h-[260px] max-w-lg"><canvas id="chart-alimentos-bar"></canvas></div>
          </div>
        </div>
      </section>

      <!-- SECCION 9: Nota Fiscal -->
      <section class="fade-in">
        <div class="bg-cunpollo-black rounded-xl border-l-4 border-cunpollo-yellow p-4 sm:p-6">
          <h2 class="text-base sm:text-lg font-bold text-white mb-2 sm:mb-3">Nota Fiscal sobre el IVA</h2>
          <p class="text-gray-300 text-xs sm:text-sm mb-3 sm:mb-4">
            El IVA de ${$(D.iva)} se incluye como egreso en este reporte para reflejar el escenario conservador donde se paga el 100%.
          </p>
          <!-- Mobile: cards -->
          <div class="md:hidden space-y-2">${escenarioCards}</div>
          <!-- Desktop: table -->
          <div class="hidden md:block overflow-x-auto">
            <table class="w-full text-xs sm:text-sm">
              <thead>
                <tr class="text-gray-400 text-[10px] sm:text-xs uppercase tracking-wider">
                  <th class="text-left px-2 sm:px-3 py-2">Escenario</th>
                  <th class="text-right px-2 sm:px-3 py-2">Egresos</th>
                  <th class="text-right px-2 sm:px-3 py-2">Utilidad</th>
                  <th class="text-right px-2 sm:px-3 py-2">%</th>
                </tr>
              </thead>
              <tbody class="text-white">${escenarioRows}</tbody>
            </table>
          </div>
          <p class="text-gray-400 text-xs sm:text-sm mt-3 sm:mt-4">
            Con el ejercicio de deducciones fiscales (ejemplo al 50%), la operacion es <span class="text-success font-bold">POSITIVA</span>. El porcentaje real de deduccion dependera del correcto ejercicio fiscal.
          </p>
        </div>
      </section>

      <!-- Nota Software Administrativo -->
      <section class="fade-in">
        <div class="bg-white rounded-xl border border-gray-200 p-4 sm:p-6 flex items-start gap-3 sm:gap-4">
          <span class="text-cunpollo-yellow text-xl sm:text-2xl leading-none mt-0.5 shrink-0">&#128187;</span>
          <div>
            <p class="text-sm sm:text-base font-bold text-cunpollo-black mb-1">Sistema Administrativo Interno</p>
            <p class="text-xs sm:text-sm text-gray-600 leading-relaxed">
              Para la gestion interna de Administracion se ha desarrollado un <span class="font-bold text-cunpollo-black">software en Visual Basic</span> en el cual <span class="font-bold text-cunpollo-black">todas las operaciones estan siendo registradas</span> y se almacena el concentrado de todos los periodos. Este sistema permite eficientar al maximo el manejo administrativo, garantizando trazabilidad y control total de la informacion financiera.
            </p>
          </div>
        </div>
      </section>

      <!-- Footer -->
      <footer class="text-center text-xs text-gray-400 py-6 sm:py-8 border-t border-gray-200">
        CUNPOLLO &copy; 2026 &mdash; Reporte generado por Administracion
      </footer>

    </main>
  </div>`;

  // Logout
  document.getElementById('btn-logout').addEventListener('click', () => {
    sessionStorage.removeItem('cunpollo_auth');
    renderLogin();
  });

  // Render charts
  requestAnimationFrame(() => {
    renderCharts();
  });
}

// --- KPI Card helper ---
function kpiCard(label, value, borderClass, textClass, subtitle = '', tag = '') {
  return `
  <div class="kpi-card ${borderClass}">
    <p class="text-[10px] sm:text-xs text-gray-500 font-medium uppercase tracking-wider leading-tight">${label}</p>
    ${tag ? `<p class="text-[10px] text-gray-400">${tag}</p>` : ''}
    <p class="text-lg sm:text-xl font-bold ${textClass} mt-1 tabular-nums truncate">${value}</p>
    ${subtitle ? `<p class="text-[10px] sm:text-xs text-gray-400 tabular-nums truncate">${subtitle}</p>` : ''}
  </div>`;
}

// --- Init ---
init();
