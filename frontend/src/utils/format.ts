const copFormatter = new Intl.NumberFormat('es-CO', {
  style: 'currency',
  currency: 'COP',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2
});

const integerFormatter = new Intl.NumberFormat('es-CO', {
  maximumFractionDigits: 0
});

/**
 * Convierte un string decimal ("175000.50") a centavos exactos con BigInt
 * para evitar errores de precision de punto flotante al sumar costos.
 */
export function costStringToCents(cost: string): bigint {
  const cleaned = cost.trim();
  const match = /^(\d+)(?:\.(\d{1,2}))?$/.exec(cleaned);
  if (!match) {
    return 0n;
  }
  const integerPart = BigInt(match[1]);
  const decimalPart = BigInt((match[2] ?? '').padEnd(2, '0'));
  return integerPart * 100n + decimalPart;
}

export function centsToCostNumber(cents: bigint): number {
  return Number(cents) / 100;
}

export function formatCOP(value: string | number | bigint): string {
  if (typeof value === 'bigint') {
    const abs = value < 0n ? -value : value;
    const sign = value < 0n ? '-' : '';
    const integer = abs / 100n;
    const decimals = String(abs % 100n).padStart(2, '0');
    return `${sign}$ ${integer.toLocaleString('es-CO')},${decimals}`;
  }

  if (typeof value === 'string') {
    const match = /^(\d+)(?:\.(\d{1,2}))?$/.exec(value.trim());
    if (match) {
      return formatCOP(costStringToCents(value));
    }
    const parsed = Number(value);
    return Number.isFinite(parsed) ? copFormatter.format(parsed) : copFormatter.format(0);
  }

  return Number.isFinite(value) ? copFormatter.format(value) : copFormatter.format(0);
}

export function formatMileage(value: number): string {
  return `${integerFormatter.format(value)} km`;
}

export function formatDateCO(isoDate: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(isoDate);
  if (!match) {
    return isoDate;
  }
  return `${match[3]}/${match[2]}/${match[1]}`;
}

export function normalizeDecimalCost(raw: string): string {
  const cleaned = raw.trim().replace(',', '.');
  const match = /^(\d{1,12})(?:\.(\d{1,2}))?$/.exec(cleaned);
  if (!match) {
    return cleaned;
  }
  const intPart = match[1].replace(/^0+(?=\d)/, '');
  const decPart = (match[2] ?? '').padEnd(2, '0');
  return `${intPart}.${decPart}`;
}

export function getTodayISO(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

const MONTH_NAMES = [
  'Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun',
  'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'
];

export function formatMonthLabel(yearMonth: string): string {
  const match = /^(\d{4})-(\d{2})$/.exec(yearMonth);
  if (!match) {
    return yearMonth;
  }
  const monthIdx = Number(match[2]) - 1;
  const label = MONTH_NAMES[monthIdx] ?? match[2];
  return `${label} ${match[1]}`;
}
