import './style.css';
import { gastosEfectivo, gastosTransferencia, MONTH } from './gastos-data.js';

const app = document.getElementById('app');

// --- Helpers ---
function $(amount) {
  const neg = amount < 0;
  const abs = Math.abs(amount);
  const formatted = abs.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return (neg ? '-$' : '$') + formatted;
}

function parseDate(str) {
  const [d, m, y] = str.split('/');
  return new Date(+y, +m - 1, +d);
}

function formatDate(str) {
  const [d, m] = str.split('/');
  const meses = ['', 'Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
  return `${parseInt(d)} ${meses[parseInt(m)]}`;
}

// --- Auth ---
function isAuth() {
  return sessionStorage.getItem('cunpollo_auth') === '1';
}

function init() {
  if (isAuth()) {
    renderPage();
  } else {
    window.location.href = '/';
  }
}

// --- Get unique groups ---
function getGroups(gastos) {
  const groups = [...new Set(gastos.map(g => g.grupo))];
  return groups.sort();
}

// --- Sort by date ---
function sortByDate(gastos) {
  return [...gastos].sort((a, b) => parseDate(a.fecha) - parseDate(b.fecha));
}

// --- Color for department ---
function deptColor(dept) {
  const map = {
    'Alimentos': 'bg-cunpollo-red/10 text-cunpollo-red border-cunpollo-red',
    'Bar': 'bg-cunpollo-yellow/10 text-cunpollo-yellow border-cunpollo-yellow',
    'Gastos Diarios': 'bg-gray-100 text-gray-600 border-gray-400',
    'Nomina': 'bg-cunpollo-black/5 text-cunpollo-black border-cunpollo-black',
  };
  return map[dept] || 'bg-gray-100 text-gray-500 border-gray-300';
}

function deptAccent(dept) {
  const map = {
    'Alimentos': 'border-l-cunpollo-red',
    'Bar': 'border-l-cunpollo-yellow',
    'Gastos Diarios': 'border-l-gray-400',
    'Nomina': 'border-l-cunpollo-black',
  };
  return map[dept] || 'border-l-gray-200';
}

// --- Logo ---
const logo = `<img src="/logo.png" alt="CUNPOLLO" class="h-12 sm:h-16 w-auto" />`;

// =====================
// RENDER PAGE
// =====================
function renderPage() {
  const efectivoSorted = sortByDate(gastosEfectivo);
  const transferenciaSorted = sortByDate(gastosTransferencia);

  const efectivoGroups = getGroups(gastosEfectivo);
  const transferenciaGroups = getGroups(gastosTransferencia);

  const totalEfectivo = gastosEfectivo.reduce((s, g) => s + g.monto, 0);
  const totalTransferencia = gastosTransferencia.reduce((s, g) => s + g.monto, 0);

  app.innerHTML = `
  <div class="min-h-screen bg-cunpollo-gray">
    <!-- Header -->
    <header class="bg-white border-b border-gray-200 sticky top-0 z-50 no-print">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 py-2 sm:py-3 flex items-center justify-between gap-4">
        <div class="flex items-center gap-3 shrink-0">${logo}</div>
        <nav class="flex items-center gap-2 sm:gap-4">
          <a href="/" class="text-sm text-gray-500 hover:text-cunpollo-red transition-colors font-medium whitespace-nowrap">
            &larr; Reporte
          </a>
          <button id="btn-logout" class="text-sm text-gray-500 hover:text-cunpollo-red transition-colors font-medium whitespace-nowrap">
            Cerrar Sesion
          </button>
        </nav>
      </div>
    </header>

    <main class="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6 sm:space-y-8">

      <!-- Title -->
      <section class="fade-in">
        <h1 class="text-xl sm:text-2xl lg:text-3xl font-bold text-cunpollo-black leading-tight">Desglose de Gastos &mdash; ${MONTH}</h1>
        <p class="text-gray-500 mt-1 text-sm sm:text-base">CUNPOLLO &mdash; Detalle por concepto y grupo &mdash; <span class="text-cunpollo-yellow font-semibold">Corte Quincenal</span></p>
        <div class="flex flex-wrap gap-3 mt-3">
          <div class="inline-flex items-center gap-2 px-3 py-1.5 bg-white border border-gray-200 rounded-full text-xs sm:text-sm font-semibold">
            <span class="w-2 h-2 rounded-full bg-success"></span>
            Efectivo: ${$(totalEfectivo)} <span class="text-gray-400">(${gastosEfectivo.length} gastos)</span>
          </div>
          <div class="inline-flex items-center gap-2 px-3 py-1.5 bg-white border border-gray-200 rounded-full text-xs sm:text-sm font-semibold">
            <span class="w-2 h-2 rounded-full bg-cunpollo-yellow"></span>
            Transferencia: ${$(totalTransferencia)} <span class="text-gray-400">(${gastosTransferencia.length} gastos)</span>
          </div>
          <div class="inline-flex items-center gap-2 px-3 py-1.5 bg-cunpollo-black text-white rounded-full text-xs sm:text-sm font-bold">
            Total: ${$(totalEfectivo + totalTransferencia)}
          </div>
        </div>
      </section>

      <!-- EFECTIVO -->
      <section class="card fade-in fade-in-delay-1">
        <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
          <div>
            <h2 class="text-base sm:text-lg font-bold flex items-center gap-2">
              <span class="w-3 h-3 rounded-full bg-success shrink-0"></span>
              Gastos en Efectivo
            </h2>
            <p class="text-xs text-gray-500 mt-0.5">${gastosEfectivo.length} registros &mdash; Total: <span class="font-bold">${$(totalEfectivo)}</span></p>
          </div>
          <div class="flex flex-wrap gap-2">
            <select id="filter-ef-grupo" class="text-xs sm:text-sm border border-gray-200 rounded-lg px-3 py-1.5 bg-white focus:outline-none focus:border-cunpollo-yellow">
              <option value="">Todos los grupos</option>
              ${efectivoGroups.map(g => `<option value="${g}">${g}</option>`).join('')}
            </select>
            <select id="filter-ef-dept" class="text-xs sm:text-sm border border-gray-200 rounded-lg px-3 py-1.5 bg-white focus:outline-none focus:border-cunpollo-yellow">
              <option value="">Todos los departamentos</option>
              <option value="Alimentos">Alimentos</option>
              <option value="Bar">Bar</option>
              <option value="Gastos Diarios">Gastos Diarios</option>
              <option value="Nomina">Nomina</option>
            </select>
          </div>
        </div>
        <div id="ef-count" class="text-xs text-gray-400 mb-2"></div>
        <!-- Desktop table -->
        <div id="ef-table" class="hidden md:block table-wrap">
          <table class="data-table">
            <thead><tr>
              <th>Fecha</th>
              <th>Departamento</th>
              <th>Grupo</th>
              <th>Concepto</th>
              <th class="text-right">Monto</th>
              <th>Codigo</th>
            </tr></thead>
            <tbody id="ef-tbody"></tbody>
            <tfoot id="ef-tfoot"></tfoot>
          </table>
        </div>
        <!-- Mobile cards -->
        <div id="ef-cards" class="md:hidden space-y-2"></div>
      </section>

      <!-- TRANSFERENCIA -->
      <section class="card fade-in fade-in-delay-2">
        <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
          <div>
            <h2 class="text-base sm:text-lg font-bold flex items-center gap-2">
              <span class="w-3 h-3 rounded-full bg-cunpollo-yellow shrink-0"></span>
              Gastos por Transferencia
            </h2>
            <p class="text-xs text-gray-500 mt-0.5">${gastosTransferencia.length} registros &mdash; Total: <span class="font-bold">${$(totalTransferencia)}</span></p>
          </div>
          <div class="flex flex-wrap gap-2">
            <select id="filter-tr-grupo" class="text-xs sm:text-sm border border-gray-200 rounded-lg px-3 py-1.5 bg-white focus:outline-none focus:border-cunpollo-yellow">
              <option value="">Todos los grupos</option>
              ${transferenciaGroups.map(g => `<option value="${g}">${g}</option>`).join('')}
            </select>
            <select id="filter-tr-dept" class="text-xs sm:text-sm border border-gray-200 rounded-lg px-3 py-1.5 bg-white focus:outline-none focus:border-cunpollo-yellow">
              <option value="">Todos los departamentos</option>
              <option value="Alimentos">Alimentos</option>
              <option value="Bar">Bar</option>
              <option value="Gastos Diarios">Gastos Diarios</option>
              <option value="Nomina">Nomina</option>
            </select>
          </div>
        </div>
        <div id="tr-count" class="text-xs text-gray-400 mb-2"></div>
        <!-- Desktop table -->
        <div id="tr-table" class="hidden md:block table-wrap">
          <table class="data-table">
            <thead><tr>
              <th>Fecha</th>
              <th>Departamento</th>
              <th>Grupo</th>
              <th>Concepto</th>
              <th class="text-right">Monto</th>
              <th>Codigo</th>
            </tr></thead>
            <tbody id="tr-tbody"></tbody>
            <tfoot id="tr-tfoot"></tfoot>
          </table>
        </div>
        <!-- Mobile cards -->
        <div id="tr-cards" class="md:hidden space-y-2"></div>
      </section>

      <!-- Footer -->
      <footer class="text-center text-xs text-gray-400 py-6 sm:py-8 border-t border-gray-200">
        CUNPOLLO &copy; 2026 &mdash; Reporte generado por Administracion
      </footer>

    </main>
  </div>`;

  // --- Event listeners ---
  document.getElementById('btn-logout').addEventListener('click', () => {
    sessionStorage.removeItem('cunpollo_auth');
    window.location.href = '/';
  });

  // Efectivo filters
  const efGrupo = document.getElementById('filter-ef-grupo');
  const efDept = document.getElementById('filter-ef-dept');
  const renderEf = () => renderTable(efectivoSorted, efGrupo.value, efDept.value, 'ef');
  efGrupo.addEventListener('change', renderEf);
  efDept.addEventListener('change', renderEf);

  // Transferencia filters
  const trGrupo = document.getElementById('filter-tr-grupo');
  const trDept = document.getElementById('filter-tr-dept');
  const renderTr = () => renderTable(transferenciaSorted, trGrupo.value, trDept.value, 'tr');
  trGrupo.addEventListener('change', renderTr);
  trDept.addEventListener('change', renderTr);

  // Initial render
  renderEf();
  renderTr();
}

// =====================
// RENDER TABLE + CARDS
// =====================
function renderTable(data, filterGrupo, filterDept, prefix) {
  let filtered = data;
  if (filterGrupo) filtered = filtered.filter(g => g.grupo === filterGrupo);
  if (filterDept) filtered = filtered.filter(g => g.departamento === filterDept);

  const total = filtered.reduce((s, g) => s + g.monto, 0);
  const countEl = document.getElementById(`${prefix}-count`);
  countEl.textContent = filtered.length === data.length
    ? ''
    : `Mostrando ${filtered.length} de ${data.length} registros — Subtotal: ${$(total)}`;

  // Desktop table rows
  const tbody = document.getElementById(`${prefix}-tbody`);
  tbody.innerHTML = filtered.map(g => `<tr>
    <td class="whitespace-nowrap tabular-nums">${formatDate(g.fecha)}</td>
    <td><span class="inline-block px-1.5 py-0.5 rounded text-[10px] sm:text-xs font-medium ${deptColor(g.departamento)}">${g.departamento}</span></td>
    <td class="text-xs text-gray-600">${g.grupo}</td>
    <td class="text-xs">${g.concepto}</td>
    <td class="text-right font-semibold tabular-nums">${$(g.monto)}</td>
    <td class="text-xs text-gray-400 tabular-nums">${g.codigo}</td>
  </tr>`).join('');

  // Desktop footer
  const tfoot = document.getElementById(`${prefix}-tfoot`);
  tfoot.innerHTML = `<tr class="font-bold bg-gray-50">
    <td colspan="4">${filtered.length === data.length ? 'Total' : `Subtotal (${filtered.length} registros)`}</td>
    <td class="text-right tabular-nums">${$(total)}</td>
    <td></td>
  </tr>`;

  // Mobile cards
  const cards = document.getElementById(`${prefix}-cards`);
  if (filtered.length === 0) {
    cards.innerHTML = `<div class="text-center text-gray-400 text-sm py-8">No hay gastos con este filtro.</div>`;
    tbody.innerHTML = `<tr><td colspan="6" class="text-center text-gray-400 py-8">No hay gastos con este filtro.</td></tr>`;
    tfoot.innerHTML = '';
    return;
  }

  cards.innerHTML = filtered.map(g => `
    <div class="bg-white rounded-lg border border-gray-100 border-l-4 ${deptAccent(g.departamento)} p-3 shadow-sm">
      <div class="flex items-start justify-between gap-2 mb-1.5">
        <div class="min-w-0">
          <p class="font-semibold text-sm truncate">${g.concepto}</p>
          <div class="flex items-center gap-1.5 mt-0.5">
            <span class="inline-block px-1.5 py-0.5 rounded text-[10px] font-medium ${deptColor(g.departamento)}">${g.departamento}</span>
            <span class="text-[10px] text-gray-400">${g.grupo}</span>
          </div>
        </div>
        <p class="text-sm font-bold tabular-nums shrink-0">${$(g.monto)}</p>
      </div>
      <div class="flex items-center justify-between mt-1">
        <span class="text-[10px] text-gray-400 tabular-nums">${formatDate(g.fecha)}</span>
        ${g.codigo ? `<span class="text-[10px] text-gray-300 tabular-nums">${g.codigo}</span>` : ''}
      </div>
    </div>
  `).join('') + `
    <div class="bg-gray-50 rounded-lg p-3 border border-gray-200 mt-1">
      <div class="flex justify-between">
        <span class="text-sm font-bold">${filtered.length === data.length ? 'Total' : `Subtotal (${filtered.length})`}</span>
        <span class="text-sm font-bold tabular-nums">${$(total)}</span>
      </div>
    </div>`;
}

// --- Init ---
init();
