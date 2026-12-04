import { paginate, parsePagination, toOffset } from '../src/utils/pagination';

describe('pagination', () => {
  it('uses defaults for missing params', () => {
    expect(parsePagination({})).toEqual({ page: 1, pageSize: 20 });
  });

  it('clamps page size to the maximum', () => {
    expect(parsePagination({ pageSize: '5000' }).pageSize).toBe(100);
  });

  it('computes offsets from one-based pages', () => {
    expect(toOffset({ page: 3, pageSize: 10 })).toBe(20);
  });

  it('slices items for the requested page', () => {
    const result = paginate([1, 2, 3, 4, 5], { page: 2, pageSize: 2 });
    expect(result.items).toEqual([3, 4]);
    expect(result.totalPages).toBe(3);
  });
});
