# budget-calculator-js

A lightweight, zero-dependency Node.js library for personal budget calculations, expense categorization, and savings analysis.

## Project Structure

- `calculator.js` — Core budget calculation and currency formatting utilities.
- `calculator.test.js` — Unit test suite using the built-in Node.js test runner (`node:test`).
- `README.md` — Project overview, API reference, and usage instructions.

## Usage

```js
const {
  calculateNetBalance,
  groupExpensesByCategory,
  evaluateCategoryBudgets,
  projectSavingsGoal,
  formatCurrency,
} = require("./calculator");

const incomes = [
  { source: "Salary", amount: 4200 },
  { source: "Freelance", amount: 600 },
];

const expenses = [
  { category: "Rent", amount: 1450 },
  { category: "Groceries", amount: 420.5 },
  { category: "Utilities", amount: 185.25 },
];

const summary = calculateNetBalance(incomes, expenses);
console.log("Net Balance:", formatCurrency(summary.netBalance));
console.log("Savings Rate:", `${summary.savingsRate}% (${summary.status})`);
console.log("By Category:", groupExpensesByCategory(expenses));
console.log(
  "Budget Status:",
  evaluateCategoryBudgets(expenses, { rent: 1500, groceries: 400 })
);
console.log(
  "Savings Projection:",
  projectSavingsGoal(2500, 750, 10000)
);
```

## API Reference

- `calculateTotalIncome(incomes)` — Sums an array of `{ source, amount }` entries.
- `calculateTotalExpenses(expenses)` — Sums an array of `{ category, amount }` entries.
- `groupExpensesByCategory(expenses)` — Aggregates expense totals by normalized category name.
- `calculateNetBalance(incomes, expenses)` — Returns `{ totalIncome, totalExpenses, netBalance, savingsRate, status }`.
- `formatCurrency(amount, currency = "USD", locale = "en-US")` — Formats a numeric value as localized currency.
- `projectSavingsGoal(currentSavings, monthlyContribution, targetAmount)` — Estimates months needed to reach a savings target.
- `evaluateCategoryBudgets(expenses, categoryLimits)` — Compares grouped category spending against configured monthly limits.

## Running Tests

Requires Node.js 18 or later:

```bash
node --test calculator.test.js
```
