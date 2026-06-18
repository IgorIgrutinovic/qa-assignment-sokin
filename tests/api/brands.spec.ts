import { test, expect } from '../../src/api/fixtures.js';

interface Brand {
  id: number;
  brand: string;
}

// Validates that brands list is returned and contains expected data structure.
test.describe('Brands API', () => {
  test('GET /brandsList returns a populated brand list', async ({ api }) => {
    const res = await api.getAllBrands<{ brands: Brand[] }>();

    expect(res.responseCode).toBe(200);
    expect(res.body.brands.length).toBeGreaterThan(0);
    expect(res.body.brands[0]).toMatchObject({
      id: expect.any(Number),
      brand: expect.any(String),
    });
    // Well-known brand should be present — a content-level sanity check.
    const names = res.body.brands.map((b) => b.brand.toLowerCase());
    expect(names).toContain('polo');
  });

  // Verifies that PUT operation on brands endpoint is not allowed (contract validation).
  test('PUT /brandsList is rejected as method-not-allowed (405)', async ({ api }) => {
    const res = await api.putAllBrands();

    expect(res.responseCode).toBe(405);
    expect(res.message).toMatch(/not supported/i);
  });
});
