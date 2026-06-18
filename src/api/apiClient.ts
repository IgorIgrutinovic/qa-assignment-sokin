import { APIRequestContext, APIResponse } from '@playwright/test';

/**
 * automationexercise.com API quirk:
 *  - The HTTP status is ALWAYS 200 (even for errors).
 *  - The meaningful status lives in the JSON body as `responseCode`.
 *  - Content-Type is `text/html`, so the body must be parsed manually.
 *
 * This client centralises that quirk so individual tests stay clean and assert
 * on intent (responseCode / message) rather than re-implementing parsing.
 */
export interface ApiResult<T = Record<string, unknown>> {
  /** Transport-level HTTP status (almost always 200 on this API). */
  httpStatus: number;
  /** The application-level status code from the JSON body. */
  responseCode: number;
  /** Optional human message from the body. */
  message?: string;
  /** Full parsed JSON body. */
  body: T & { responseCode: number; message?: string };
}

export interface UserPayload {
  name: string;
  email: string;
  password: string;
  title?: 'Mr' | 'Mrs' | 'Miss';
  birth_date?: string;
  birth_month?: string;
  birth_year?: string;
  firstname?: string;
  lastname?: string;
  company?: string;
  address1?: string;
  address2?: string;
  country?: string;
  zipcode?: string;
  state?: string;
  city?: string;
  mobile_number?: string;
}

export class ApiClient {
  constructor(private readonly request: APIRequestContext) {}

  private async parse<T>(response: APIResponse): Promise<ApiResult<T>> {
    const text = await response.text();
    let body: ApiResult<T>['body'];
    try {
      body = JSON.parse(text);
    } catch {
      throw new Error(
        `Expected JSON from API but got non-JSON (HTTP ${response.status()}): ${text.slice(0, 200)}`,
      );
    }
    return {
      httpStatus: response.status(),
      responseCode: body.responseCode,
      message: body.message,
      body,
    };
  }

  // --- Products ------------------------------------------------------------
  getAllProducts<T = { products: unknown[] }>() {
    return this.request.get('/api/productsList').then((r) => this.parse<T>(r));
  }
  postAllProducts() {
    return this.request.post('/api/productsList').then((r) => this.parse(r));
  }
  searchProduct<T = { products: unknown[] }>(searchProduct: string) {
    return this.request
      .post('/api/searchProduct', { form: { search_product: searchProduct } })
      .then((r) => this.parse<T>(r));
  }
  searchProductWithoutParam() {
    return this.request.post('/api/searchProduct').then((r) => this.parse(r));
  }

  // --- Brands --------------------------------------------------------------
  getAllBrands<T = { brands: unknown[] }>() {
    return this.request.get('/api/brandsList').then((r) => this.parse<T>(r));
  }
  putAllBrands() {
    return this.request.put('/api/brandsList').then((r) => this.parse(r));
  }

  // --- Auth / verifyLogin --------------------------------------------------
  verifyLogin(email: string, password: string) {
    return this.request
      .post('/api/verifyLogin', { form: { email, password } })
      .then((r) => this.parse(r));
  }
  verifyLoginMissingEmail(password: string) {
    return this.request
      .post('/api/verifyLogin', { form: { password } })
      .then((r) => this.parse(r));
  }
  deleteVerifyLogin() {
    return this.request.delete('/api/verifyLogin').then((r) => this.parse(r));
  }

  // --- Account lifecycle ---------------------------------------------------
  createAccount(user: UserPayload) {
    return this.request
      .post('/api/createAccount', { form: user as unknown as Record<string, string> })
      .then((r) => this.parse(r));
  }
  updateAccount(user: UserPayload) {
    return this.request
      .put('/api/updateAccount', { form: user as unknown as Record<string, string> })
      .then((r) => this.parse(r));
  }
  getUserByEmail<T = { user: Record<string, unknown> }>(email: string) {
    return this.request
      .get(`/api/getUserDetailByEmail?email=${encodeURIComponent(email)}`)
      .then((r) => this.parse<T>(r));
  }
  deleteAccount(email: string, password: string) {
    return this.request
      .delete('/api/deleteAccount', { form: { email, password } })
      .then((r) => this.parse(r));
  }
}
