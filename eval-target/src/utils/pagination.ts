import { DEFAULT_PAGE_SIZE, MAX_PAGE_SIZE } from '../config/constants';

export interface PageParams {
  page: number;
  pageSize: number;
}

export interface Paginated<T> {
  items: T[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

export function parsePagination(query: Record<string, string | undefined>): PageParams {
  const rawPage = Number(query.page ?? 1);
  const rawSize = Number(query.pageSize ?? DEFAULT_PAGE_SIZE);

  const isPositiveInt = (value: number) => Number.isInteger(value) && value >= 1;

  const page = isPositiveInt(rawPage) ? rawPage : 1;
  const pageSize = isPositiveInt(rawSize) ? Math.min(rawSize, MAX_PAGE_SIZE) : DEFAULT_PAGE_SIZE;

  return { page, pageSize };
}

export function toOffset({ page, pageSize }: PageParams): number {
  return (page - 1) * pageSize;
}

export function paginate<T>(items: T[], params: PageParams): Paginated<T> {
  const start = toOffset(params);
  const slice = items.slice(start, start + params.pageSize);

  return {
    items: slice,
    page: params.page,
    pageSize: params.pageSize,
    total: items.length,
    totalPages: Math.max(1, Math.ceil(items.length / params.pageSize)),
  };
}
