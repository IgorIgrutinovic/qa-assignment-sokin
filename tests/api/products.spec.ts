import { test, expect } from '../../src/api/fixtures.js';

interface Product {
  id: number;
  name: string;
  price: string;
  brand: string;
  category: { usertype: { usertype: string }; category: string };
}

// Validates that products list is returned with correct structure and valid data types.
test.describe('Products API', () => {
  test('GET /productsList returns a populated, well-formed product list', async ({ api }) => {
    const res = await api.getAllProducts<{ products: Product[] }>();

    expect(res.responseCode).toBe(200);
    expect(Array.isArray(res.body.products)).toBe(true);
    expect(res.body.products.length).toBeGreaterThan(0);

    // Validate the contract/shape of a representative item rather than just "200 OK".
    const first = res.body.products[0];
    expect(first).toMatchObject({
      id: expect.any(Number),
      name: expect.any(String),
      price: expect.stringMatching(/^Rs\. /),
      brand: expect.any(String),
    });
    expect(first.category.category).toEqual(expect.any(String));
  });

  // Verifies that POST operation on products endpoint is not allowed (API contract enforcement).
  test('POST /productsList is rejected as method-not-allowed (405)', async ({ api }) => {
    const res = await api.postAllProducts();

    expect(res.responseCode).toBe(405);
    expect(res.message).toMatch(/not supported/i);
  });
});
