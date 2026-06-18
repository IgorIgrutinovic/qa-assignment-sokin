import { test, expect } from '../../src/api/fixtures.js';

interface Product {
  id: number;
  name: string;
  category: { category: string };
}

// Validates product search API using multiple representative search terms.
// Ensures results are returned and relevant to the query.
test.describe('Search Product API', () => {
  // Ensures search returns relevant products when valid keywords are provided.
  for (const term of ['top', 'tshirt', 'jean']) {
    test(`POST /searchProduct returns relevant results for "${term}"`, async ({ api }) => {
      const res = await api.searchProduct<{ products: Product[] }>(term);

      expect(res.responseCode).toBe(200);
      expect(res.body.products.length).toBeGreaterThan(0);

      // Relevance check: at least one result should mention the term in its
      // name or category (the API matches on more than just the name).
      const haystack = res.body.products
        .map((p) => `${p.name} ${p.category.category}`.toLowerCase())
        .join(' | ');
      expect(haystack).toContain(term.toLowerCase());
    });
  }

  // Ensures search returns empty result set for non-matching keywords.
  test('searching a nonsense term returns 200 with an empty result set', async ({ api }) => {
    const res = await api.searchProduct<{ products: Product[] }>('zzzznotarealproduct123');

    expect(res.responseCode).toBe(200);
    expect(res.body.products).toEqual([]);
  });

  // Ensures proper error handling when required parameter is missing.
  test('POST /searchProduct without the search_product param returns 400', async ({ api }) => {
    const res = await api.searchProductWithoutParam();

    expect(res.responseCode).toBe(400);
    expect(res.message).toMatch(/search_product parameter is missing/i);
  });
});
