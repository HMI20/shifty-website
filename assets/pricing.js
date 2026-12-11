// The prices and the price maths, in one place. The page loads this file before app.js
// (the calculator), and the build reads the same file (src/plans.mjs) and checks it with
// tools/test-pricing.mjs, so the page and the printed numbers can't disagree.
(function (g) {
  // EUR per month, excluding VAT. Up to smallMax employees: one flat price (up to 2
  // locations). From smallMax + 1: a price per employee. Yearly: 30% off the first year.
  const P = { price: 4, small: 49.99, smallMax: 10, smallLocations: 2, discount: 0.3 };
  const cents = (n) => Math.round(n * 100) / 100;

  /**
   * What a company with `employees` people pays.
   * unit: the price per month of one unit (the flat price, or one employee), after the
   * yearly discount when `yearly`; units: 1 for the flat price, else the employees;
   * total: per month, or for the whole first year when `yearly` (unit × units × 12);
   * full: the same period without the discount.
   */
  g.rosterzoPrice = (employees, yearly) => {
    const small = employees <= P.smallMax;
    const base = small ? P.small : P.price;
    const unit = yearly ? cents(base * (1 - P.discount)) : base;
    const units = small ? 1 : employees;
    const months = yearly ? 12 : 1;
    return { small, unit, units, months, total: cents(unit * units * months), full: cents(base * units * months) };
  };
  g.rosterzoPrices = P;
})(globalThis);
