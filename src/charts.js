import { Chart, registerables } from 'chart.js';
import { donaData, topGastosData, alimentosBarChartData } from './data.js';

Chart.register(...registerables);

function fmt(v) {
  return '$' + v.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 });
}

export function renderCharts() {
  renderDonaChart();
  renderTopGastosChart();
  renderAlimentosBarChart();
}

function renderDonaChart() {
  const ctx = document.getElementById('chart-dona');
  if (!ctx) return;
  new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: donaData.labels,
      datasets: [{
        data: donaData.values,
        backgroundColor: donaData.colors,
        borderWidth: 2,
        borderColor: '#FFFFFF',
      }],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'bottom',
          labels: {
            padding: 16,
            usePointStyle: true,
            pointStyleWidth: 12,
            font: { size: 12 },
          },
        },
        tooltip: {
          callbacks: {
            label: (c) => ` ${c.label}: ${c.parsed}%`,
          },
        },
      },
    },
  });
}

function renderTopGastosChart() {
  const ctx = document.getElementById('chart-top-gastos');
  if (!ctx) return;
  new Chart(ctx, {
    type: 'bar',
    data: {
      labels: topGastosData.labels,
      datasets: [{
        data: topGastosData.values,
        backgroundColor: ['#0D0D0D', '#1A1A1A', '#BB1521', '#F7BB1F', '#6B7280'],
        borderRadius: 4,
      }],
    },
    options: {
      indexAxis: 'y',
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: (c) => ` ${fmt(c.parsed.x)}`,
          },
        },
      },
      scales: {
        x: {
          ticks: {
            callback: (v) => fmt(v),
          },
          grid: { color: '#E5E7EB' },
        },
        y: {
          grid: { display: false },
        },
      },
    },
  });
}

function renderAlimentosBarChart() {
  const ctx = document.getElementById('chart-alimentos-bar');
  if (!ctx) return;
  new Chart(ctx, {
    type: 'bar',
    data: {
      labels: alimentosBarChartData.labels,
      datasets: [{
        label: '% Costo sobre Venta',
        data: alimentosBarChartData.values,
        backgroundColor: ['#BB1521', '#F7BB1F'],
        borderRadius: 4,
        barPercentage: 0.5,
      }],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: (c) => ` ${c.parsed.y}%`,
          },
        },
      },
      scales: {
        y: {
          beginAtZero: true,
          max: 40,
          ticks: { callback: (v) => v + '%' },
          grid: { color: '#E5E7EB' },
        },
        x: {
          grid: { display: false },
        },
      },
    },
  });
}
