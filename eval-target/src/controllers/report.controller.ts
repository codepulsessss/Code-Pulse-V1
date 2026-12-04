import type { Handler } from '../http/types';
import { ok } from '../http/types';
import { InventoryService } from '../services/inventory.service';
import { ReportService } from '../services/report.service';
import { ValidationError } from '../utils/errors';

function parseDate(value: string | undefined, field: string): Date {
  const parsed = value ? new Date(value) : new Date(NaN);
  if (Number.isNaN(parsed.getTime())) {
    throw new ValidationError(`${field} must be a valid ISO date`);
  }
  return parsed;
}

export class ReportController {
  constructor(
    private readonly reports: ReportService,
    private readonly inventory: InventoryService,
  ) {}

  sales: Handler = async (request) => {
    const from = parseDate(request.query.from, 'from');
    const to = parseDate(request.query.to, 'to');
    return ok(await this.reports.salesSummary(from, to));
  };

  topProducts: Handler = async (request) => {
    const limit = Math.min(Number(request.query.limit ?? 10) || 10, 50);
    return ok(await this.reports.topProducts(limit));
  };

  lowStock: Handler = async () => {
    return ok(await this.inventory.lowStockReport());
  };
}
