import './style.css';
import { gastosEfectivo, gastosTransferencia, MONTH } from './gastos-data.js';

const app = document.getElementById('app');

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

// --- Build structure: Departamento > Grupo > Conceptos ---
function buildStructure(gastos) {
  const map = {};
  for (const g of gastos) {
    if (!map[g.departamento]) map[g.departamento] = {};
    if (!map[g.departamento][g.grupo]) map[g.departamento][g.grupo] = new Set();
    map[g.departamento][g.grupo].add(g.concepto);
  }
  const order = ['Gastos Diarios', 'Nomina', 'Alimentos', 'Bar'];
  const result = {};
  for (const dept of order.filter(d => map[d])) {
    result[dept] = {};
    for (const grupo of Object.keys(map[dept]).sort()) {
      result[dept][grupo] = [...map[dept][grupo]].sort();
    }
  }
  return result;
}

// --- Colors per department ---
function deptStyle(dept) {
  const map = {
    'Alimentos': { bg: 'bg-cunpollo-red', text: 'text-white', tag: 'bg-cunpollo-red/10 text-cunpollo-red border-cunpollo-red/20', row: 'border-l-cunpollo-red' },
    'Bar': { bg: 'bg-cunpollo-yellow', text: 'text-cunpollo-black', tag: 'bg-cunpollo-yellow/10 text-cunpollo-yellow border-cunpollo-yellow/20', row: 'border-l-cunpollo-yellow' },
    'Gastos Diarios': { bg: 'bg-gray-700', text: 'text-white', tag: 'bg-gray-100 text-gray-600 border-gray-200', row: 'border-l-gray-400' },
    'Nomina': { bg: 'bg-cunpollo-black', text: 'text-white', tag: 'bg-gray-100 text-cunpollo-black border-gray-300', row: 'border-l-cunpollo-black' },
  };
  return map[dept] || { bg: 'bg-gray-500', text: 'text-white', tag: 'bg-gray-100 text-gray-500 border-gray-200', row: 'border-l-gray-300' };
}

const showConceptos = new Set(['Gastos Diarios', 'Nomina']);

// --- Logo ---
const logo = `<img src="/logo.png" alt="CUNPOLLO" class="h-12 sm:h-16 w-auto" />`;

// =====================
// RENDER PAGE
// =====================
function renderPage() {
  const allGastos = [...gastosEfectivo, ...gastosTransferencia];
  const structure = buildStructure(allGastos);
  const depts = Object.keys(structure);

  const totalGrupos = depts.reduce((s, d) => s + Object.keys(structure[d]).length, 0);

  const sections = depts.map((dept, i) => {
    const colors = deptStyle(dept);
    const grupos = Object.entries(structure[dept]);
    const withConceptos = showConceptos.has(dept);

    // --- Mobile/Tablet: cards ---
    const cards = grupos.map(([grupo, conceptos]) => {
      const conceptoTags = withConceptos
        ? `<div class="flex flex-wrap gap-1.5 mt-2">
            ${conceptos.map(c => `<span class="inline-block px-2 py-1 border rounded-lg text-[10px] font-medium ${colors.tag}">${c}</span>`).join('')}
           </div>`
        : '';
      return `
        <div class="bg-white rounded-lg border border-gray-100 border-l-4 ${colors.row} p-3 shadow-sm">
          <div class="flex items-center justify-between">
            <p class="text-sm font-semibold text-cunpollo-black">${grupo}</p>
            ${withConceptos ? `<span class="text-[10px] text-gray-400">${conceptos.length} conceptos</span>` : ''}
          </div>
          ${conceptoTags}
        </div>`;
    }).join('');

    // --- Desktop: table ---
    const tableRows = grupos.map(([grupo, conceptos]) => {
      const conceptoCell = withConceptos
        ? `<td class="text-xs text-gray-500">${conceptos.join(', ')}</td>`
        : '';
      return `<tr>
        <td class="font-medium whitespace-nowrap">${grupo}</td>
        ${withConceptos ? conceptoCell : ''}
        ${withConceptos ? `<td class="text-right tabular-nums">${conceptos.length}</td>` : ''}
      </tr>`;
    }).join('');

    const tableHead = withConceptos
      ? `<th>Grupo</th><th>Conceptos</th><th class="text-right">Cant.</th>`
      : `<th>Grupo</th>`;

    const sectionId = dept.toLowerCase().replace(/\s+/g, '-');
    return `
      <section id="${sectionId}" class="card fade-in ${i > 0 ? 'fade-in-delay-' + Math.min(i, 5) : ''} scroll-mt-16">
        <div class="flex items-center gap-3 mb-3 sm:mb-4">
          <span class="inline-flex items-center px-3 sm:px-4 py-1.5 sm:py-2 ${colors.bg} ${colors.text} text-xs sm:text-sm font-bold rounded-lg shadow-sm">${dept}</span>
          <span class="text-xs sm:text-sm text-gray-400">${grupos.length} grupo${grupos.length > 1 ? 's' : ''}</span>
        </div>
        <!-- Mobile/Tablet: cards -->
        <div class="lg:hidden space-y-2">
          ${cards}
        </div>
        <!-- Desktop: table -->
        <div class="hidden lg:block table-wrap">
          <table class="data-table">
            <thead><tr>${tableHead}</tr></thead>
            <tbody>${tableRows}</tbody>
          </table>
        </div>
      </section>
    `;
  }).join('');

  app.innerHTML = `
  <div class="min-h-screen bg-cunpollo-gray">
    <!-- Header -->
    <header class="bg-white border-b border-gray-200 sticky top-0 z-50 no-print">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 py-2 sm:py-3 flex items-center justify-between gap-4">
        <div class="flex items-center gap-3 shrink-0">${logo}</div>
        <nav class="flex items-center gap-2 sm:gap-3">
          <a href="/" class="inline-flex items-center gap-1.5 px-3 sm:px-4 py-1.5 sm:py-2 bg-cunpollo-yellow text-cunpollo-black text-xs sm:text-sm font-bold rounded-lg hover:bg-yellow-400 active:scale-[0.97] transition-all shadow-sm whitespace-nowrap">
            <svg class="w-3.5 h-3.5 sm:w-4 sm:h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M11 17l-5-5m0 0l5-5m-5 5h12"/></svg>
            Reporte
          </a>
          <button id="btn-logout" class="inline-flex items-center gap-1.5 px-3 sm:px-4 py-1.5 sm:py-2 bg-gray-100 text-gray-600 text-xs sm:text-sm font-medium rounded-lg hover:bg-cunpollo-red hover:text-white active:scale-[0.97] transition-all whitespace-nowrap">
            <svg class="w-3.5 h-3.5 sm:w-4 sm:h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"/></svg>
            Salir
          </button>
        </nav>
      </div>
    </header>

    <main class="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6 sm:space-y-8">

      <!-- Title -->
      <section class="fade-in">
        <h1 class="text-xl sm:text-2xl lg:text-3xl font-bold text-cunpollo-black leading-tight">Conceptos de Gasto &mdash; ${MONTH}</h1>
        <p class="text-gray-500 mt-1 text-sm sm:text-base">CUNPOLLO &mdash; Que comprende cada departamento y grupo</p>
        <div class="flex flex-wrap gap-2 sm:gap-3 mt-3">
          <div class="inline-flex items-center gap-2 px-3 py-1.5 bg-white border border-gray-200 rounded-full text-xs sm:text-sm font-semibold shadow-sm">
            <span class="w-2 h-2 rounded-full bg-cunpollo-black"></span>
            ${depts.length} Departamentos
          </div>
          <div class="inline-flex items-center gap-2 px-3 py-1.5 bg-white border border-gray-200 rounded-full text-xs sm:text-sm font-semibold shadow-sm">
            <span class="w-2 h-2 rounded-full bg-cunpollo-red"></span>
            ${totalGrupos} Grupos
          </div>
        </div>
      </section>

      ${sections}

      <!-- Footer -->
      <footer class="text-center text-xs text-gray-400 py-6 sm:py-8 border-t border-gray-200">
        CUNPOLLO &copy; 2026 &mdash; Reporte generado por Administracion
      </footer>

    </main>
  </div>`;

  // --- Logout ---
  document.getElementById('btn-logout').addEventListener('click', () => {
    sessionStorage.removeItem('cunpollo_auth');
    window.location.href = '/';
  });
}

// --- Init ---
init();
