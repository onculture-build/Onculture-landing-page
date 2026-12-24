const assert = require("node:assert/strict");
const { test } = require("node:test");
const path = require("node:path");
const { buildSync } = require("esbuild");

require.extensions[".css"] = () => {};
const values = new Map();
global.sessionStorage = {
  getItem: (key) => values.get(key) ?? null,
  setItem: (key, value) => values.set(key, value),
  removeItem: (key) => values.delete(key),
};
const bundle = buildSync({
  stdin: {
    contents: `
      import React from 'react';
      import { renderToStaticMarkup } from 'react-dom/server';
      import { ChakraProvider } from '@chakra-ui/react';
      import { MemoryRouter } from 'react-router-dom';
      import { Provider } from 'react-redux';
      import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
      import { store } from './src/services/store';
      import CompanyOnboarding from './src/pages/auth/company';
      export const render = (enabled = true, entry = '/register/company?orderId=returned-payment') => {
        const client = new QueryClient();
        client.setQueryData(['billingRollout'], { enabled, mode: enabled ? 'sandbox' : 'disabled' });
        return renderToStaticMarkup(
        <QueryClientProvider client={client}>
          <Provider store={store}><ChakraProvider>
            <MemoryRouter initialEntries={[entry]}>
              <CompanyOnboarding />
            </MemoryRouter>
          </ChakraProvider></Provider>
        </QueryClientProvider>
      ); };`,
    resolveDir: path.resolve(__dirname, ".."),
    loader: "tsx",
  },
  bundle: true,
  platform: "node",
  format: "cjs",
  packages: "external",
  jsx: "automatic",
  loader: { ".css": "empty" },
  define: { "import.meta.env": "{}" },
  write: false,
});
const compiled = { exports: {} };
new Function("require", "module", "exports", bundle.outputFiles[0].text)(
  require,
  compiled,
  compiled.exports,
);

test("a payment return without its original token offers recovery instead of a new registration or payment", () => {
  values.clear();
  const html = compiled.exports.render();
  assert.match(html, /Resume your registration/);
  assert.match(html, /same browser/);
  assert.match(html, /role="alert"/);
  assert.doesNotMatch(html, /Company name|Pay now|Continue to payment/);
});

test("an existing checkout token resumes checkout instead of showing the missing-session warning", () => {
  values.set("signup-checkout-token", "synthetic-checkout-session");
  const html = compiled.exports.render();
  assert.doesNotMatch(
    html,
    /Resume your registration|couldn’t restore this payment session/,
  );
  values.clear();
});

test("disabled billing retains existing payment sessions and hides checkout", () => {
  values.set("signup-checkout-token", "synthetic-retained-token");
  const html = compiled.exports.render(false);
  assert.match(html, /saved registration has been retained/);
  assert.doesNotMatch(
    html,
    /How would you like to pay|Pay online|Choose your plan/,
  );
  assert.equal(values.get("signup-checkout-token"), "synthetic-retained-token");
  values.clear();
});
test("disabled billing offers company registration without subscription or payment steps", () => {
  values.clear();
  const html = compiled.exports.render(false, "/register/company");
  assert.match(html, /Submit registration/);
  assert.doesNotMatch(
    html,
    /Choose your plan|How would you like to pay|>Subscription<|>Payment</,
  );
});
