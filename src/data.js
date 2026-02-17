// ============================================
// CUNPOLLO — Datos Financieros Febrero 2026
// ============================================

export const MONTH = 'Febrero 2026';
export const COMMISSION_RATE = 0;

// --- Ventas ---
export const ventaTotal = 665194.25;
export const forecast = 1500000.00;
export const avanceForecast = 44.3;

// --- IVA ---
export const iva = 91750.94;

// --- Egresos ---
export const totalEgresos = 680611.62;

// --- Utilidades ---
// Con IVA al 100%: ventaTotal - totalEgresos
export const utilidadBrutaConIVA = ventaTotal - totalEgresos; // -15,417.37
export const utilidadBrutaConIVAPct = ((utilidadBrutaConIVA / ventaTotal) * 100); // -2.3%

// Ajustada con deduccion del 50% del IVA: ventaTotal - (totalEgresos - IVA * 0.50)
export const deduccionIVAPct = 50;
export const ivaDeducido = iva * (deduccionIVAPct / 100); // 45,875.47
export const utilidadAjustadaSinIVA = ventaTotal - (totalEgresos - ivaDeducido); // +30,458.10
export const utilidadAjustadaSinIVAPct = ((utilidadAjustadaSinIVA / ventaTotal) * 100); // +4.6%

// --- Flujo de Efectivo ---
export const flujoEfectivo = {
  ingreso: 200929.25,
  egreso: 169308.21,
  get total() { return this.ingreso - this.egreso; }, // 31,621.04
};

export const flujoTarjeta = {
  ingreso: 464264.25,
  egreso: 455417.49,
  get total() { return this.ingreso - this.egreso; }, // 8,846.76
};

// --- Finiquitos (incluidos en Nomina) ---
export const finiquitos = 20294.18;

// --- Resumen de Ventas por Departamento ---
export const resumenDepartamento = [
  { concepto: 'Alimentos',         efectivo: 19100.51, transferencia: 72279.11  },
  { concepto: 'Bar',               efectivo: 14638.30, transferencia: 30018.00  },
  { concepto: 'Nomina *',          efectivo: 17697.01, transferencia: 230847.37 },
  { concepto: 'Gastos Diarios',    efectivo: 82007.37, transferencia: 114158.85 },
  { concepto: 'Comision Gerente',  efectivo: 0.00,     transferencia: 0.00      },
  { concepto: 'Comision Uber',     efectivo: 0.00,     transferencia: 0.00      },
  { concepto: 'Comision Bancaria', efectivo: 0.00,     transferencia: 8114.16   },
  { concepto: 'IVA',               efectivo: 91750.94, transferencia: 0.00      },
];

// --- Desglose Detallado de Egresos por Grupo ---
export const desgloseEgresos = [
  { grupo: 'Abarrotes',         efectivo: 10070.01, transferencia: 12761.27  },
  { grupo: 'Res',               efectivo: 0.00,     transferencia: 734.48    },
  { grupo: 'Embutidos',         efectivo: 0.00,     transferencia: 0.00      },
  { grupo: 'Verduras',          efectivo: 2891.90,  transferencia: 0.00      },
  { grupo: 'Aves',              efectivo: 0.00,     transferencia: 27976.86  },
  { grupo: 'Lacteos',           efectivo: 1143.60,  transferencia: 0.00      },
  { grupo: 'Suministros',       efectivo: 0.00,     transferencia: 2415.00   },
  { grupo: 'Congelados',        efectivo: 0.00,     transferencia: 0.00      },
  { grupo: 'Nixtamal',          efectivo: 1995.00,  transferencia: 0.00      },
  { grupo: 'Servicios',         efectivo: 3000.00,  transferencia: 0.00      },
  { grupo: 'Helados',           efectivo: 0.00,     transferencia: 28391.50  },
  { grupo: 'Abarrotes Bar',     efectivo: 640.00,   transferencia: 0.00      },
  { grupo: 'Alcohol Bar',       efectivo: 0.00,     transferencia: 0.00      },
  { grupo: 'Cerveza Bar',       efectivo: 0.00,     transferencia: 0.00      },
  { grupo: 'Refresco Bar',      efectivo: 11184.50, transferencia: 30018.00  },
  { grupo: 'Cafe',              efectivo: 509.00,   transferencia: 0.00      },
  { grupo: 'Suministro Bar',    efectivo: 0.00,     transferencia: 0.00      },
  { grupo: 'Equipo',            efectivo: 2304.80,  transferencia: 0.00      },
  { grupo: 'Gasto Diario',      efectivo: 57552.37, transferencia: 84158.85  },
  { grupo: 'Deuda',             efectivo: 24455.00, transferencia: 30000.00  },
  { grupo: 'Nomina *',          efectivo: 17697.01, transferencia: 230847.37 },
  { grupo: 'Comision Bancaria', efectivo: 0.00,     transferencia: 8114.16   },
];

// Ventas ($665,194.25) - Egresos sin IVA ($588,860.68) = $76,333.57
export const utilidadBrutaDetallada = ventaTotal - (totalEgresos - iva); // 76,333.57
export const utilidadBrutaDetalladaPct = parseFloat(((utilidadBrutaDetallada / ventaTotal) * 100).toFixed(1)); // 11.5%

// --- Alimentos / Bar vs Ventas ---
export const alimentosVsBar = [
  {
    concepto: 'Alimentos',
    pctVenta: 76.3,
    ventaEstimada: 507457.82,
    gasto: 91379.62,
    pctGastoVsVenta: 18.0,
  },
  {
    concepto: 'Bar',
    pctVenta: 23.9,
    ventaEstimada: 159054.63,
    gasto: 44656.30,
    pctGastoVsVenta: 28.1,
  },
];

// --- Escenarios IVA ---
export const escenariosIVA = [
  {
    escenario: 'Conservador (IVA al 100%)',
    egresos: 680611.62,
    utilidad: -15417.37,
    pct: -2.3,
  },
  {
    escenario: 'Ajustado (deduccion 50% IVA)',
    egresos: totalEgresos - ivaDeducido,
    utilidad: utilidadAjustadaSinIVA,
    pct: parseFloat(utilidadAjustadaSinIVAPct.toFixed(1)),
  },
];

// --- Datos para Graficas ---
export const donaData = {
  labels: ['Alimentos', 'Bar', 'Nomina', 'Gastos Diarios', 'Comision Bancaria', 'IVA'],
  values: [13.4, 6.6, 36.5, 28.8, 1.2, 13.5],
  colors: ['#BB1521', '#F7BB1F', '#1A1A1A', '#6B7280', '#D1D5DB', '#EF4444'],
};

export const topGastosData = {
  labels: ['Nomina', 'Gasto Diario', 'Deuda', 'Refresco Bar', 'Helados'],
  values: [248544, 141711, 54455, 41202, 28392],
};

export const alimentosBarChartData = {
  labels: ['Alimentos', 'Bar'],
  values: [18.0, 28.1],
};
