"use strict";

/**
 * Rounds a number to two decimal places to avoid floating-point drift.
 *
 * @param {number} value
 * @returns {number}
 */
function roundCurrency(value) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

/**
 * Validates that an entry has a finite non-negative numeric amount.
 *
 * @param {{ amount: number }} entry
 * @param {string} label
 */
function validateEntryAmount(entry, label) {
  if (!entry || typeof entry !== "object") {
    throw new TypeError(`${label} entry must be an object`);
  }
  if (typeof entry.amount !== "number" || !Number.isFinite(entry.amount)) {
    throw new TypeError(`${label} amount must be a finite number`);
  }
  if (entry.amount < 0) {
    throw new RangeError(`${label} amount cannot be negative`);
  }
}

/**
 * Calculates total income from a list of income items.
 *
 * @param {Array<{ source: string, amount: number }>} incomes
 * @returns {number}
 */
function calculateTotalIncome(incomes) {
  if (!Array.isArray(incomes)) {
    throw new TypeError("incomes must be an array");
  }

  let total = 0;
  for (const item of incomes) {
    validateEntryAmount(item, "Income");
    total += item.amount;
  }
  return roundCurrency(total);
}

/**
 * Calculates total expenses from a list of expense items.
 *
 * @param {Array<{ category: string, amount: number }>} expenses
 * @returns {number}
 */
function calculateTotalExpenses(expenses) {
  if (!Array.isArray(expenses)) {
    throw new TypeError("expenses must be an array");
  }

  let total = 0;
  for (const item of expenses) {
    validateEntryAmount(item, "Expense");
    total += item.amount;
  }
  return roundCurrency(total);
}

/**
 * Groups expenses by normalized category name and sums each category's total.
 *
 * @param {Array<{ category: string, amount: number }>} expenses
 * @returns {Record<string, number>}
 */
function groupExpensesByCategory(expenses) {
  if (!Array.isArray(expenses)) {
    throw new TypeError("expenses must be an array");
  }

  const totals = {};
  for (const item of expenses) {
    validateEntryAmount(item, "Expense");
    const category =
      typeof item.category === "string" && item.category.trim().length > 0
        ? item.category.trim().toLowerCase()
        : "uncategorized";
    totals[category] = roundCurrency((totals[category] || 0) + item.amount);
  }
  return totals;
}

/**
 * Computes net balance, savings rate, and overall budget status.
 *
 * @param {Array<{ source: string, amount: number }>} incomes
 * @param {Array<{ category: string, amount: number }>} expenses
 * @returns {{
 *   totalIncome: number,
 *   totalExpenses: number,
 *   netBalance: number,
 *   savingsRate: number,
 *   status: "surplus" | "balanced" | "deficit"
 * }}
 */
function calculateNetBalance(incomes, expenses) {
  const totalIncome = calculateTotalIncome(incomes);
  const totalExpenses = calculateTotalExpenses(expenses);
  const netBalance = roundCurrency(totalIncome - totalExpenses);

  const savingsRate =
    totalIncome > 0 ? roundCurrency((netBalance / totalIncome) * 100) : 0;

  let status = "balanced";
  if (netBalance > 0) {
    status = "surplus";
  } else if (netBalance < 0) {
    status = "deficit";
  }

  return {
    totalIncome,
    totalExpenses,
    netBalance,
    savingsRate,
    status,
  };
}

/**
 * Formats a numeric amount as a localized currency string.
 *
 * @param {number} amount
 * @param {string} [currency="USD"]
 * @param {string} [locale="en-US"]
 * @returns {string}
 */
function formatCurrency(amount, currency = "USD", locale = "en-US") {
  if (typeof amount !== "number" || !Number.isFinite(amount)) {
    throw new TypeError("amount must be a finite number");
  }
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
  }).format(amount);
}

/**
 * Projects how many months are required to reach a savings target.
 *
 * @param {number} currentSavings
 * @param {number} monthlyContribution
 * @param {number} targetAmount
 * @returns {{
 *   monthsNeeded: number,
 *   targetReached: boolean,
 *   finalProjectedAmount: number
 * }}
 */
function projectSavingsGoal(currentSavings, monthlyContribution, targetAmount) {
  if (
    typeof currentSavings !== "number" ||
    !Number.isFinite(currentSavings) ||
    typeof monthlyContribution !== "number" ||
    !Number.isFinite(monthlyContribution) ||
    typeof targetAmount !== "number" ||
    !Number.isFinite(targetAmount)
  ) {
    throw new TypeError("Savings parameters must be finite numbers");
  }
  if (currentSavings < 0 || targetAmount < 0) {
    throw new RangeError("Savings amounts cannot be negative");
  }

  if (currentSavings >= targetAmount) {
    return {
      monthsNeeded: 0,
      targetReached: true,
      finalProjectedAmount: roundCurrency(currentSavings),
    };
  }

  if (monthlyContribution <= 0) {
    return {
      monthsNeeded: Infinity,
      targetReached: false,
      finalProjectedAmount: roundCurrency(currentSavings),
    };
  }

  const remaining = targetAmount - currentSavings;
  const monthsNeeded = Math.ceil(remaining / monthlyContribution);
  const finalProjectedAmount = roundCurrency(
    currentSavings + monthsNeeded * monthlyContribution
  );

  return {
    monthsNeeded,
    targetReached: true,
    finalProjectedAmount,
  };
}

/**
 * Evaluates actual category spending against configured monthly budget limits.
 *
 * @param {Array<{ category: string, amount: number }>} expenses
 * @param {Record<string, number>} categoryLimits
 * @returns {Array<{
 *   category: string,
 *   spent: number,
 *   limit: number,
 *   remaining: number,
 *   overBudget: boolean
 * }>}
 */
function evaluateCategoryBudgets(expenses, categoryLimits) {
  if (!categoryLimits || typeof categoryLimits !== "object" || Array.isArray(categoryLimits)) {
    throw new TypeError("categoryLimits must be a plain object");
  }

  const grouped = groupExpensesByCategory(expenses);
  const results = [];

  for (const [rawCategory, limit] of Object.entries(categoryLimits)) {
    if (typeof limit !== "number" || !Number.isFinite(limit) || limit < 0) {
      throw new RangeError(`Budget limit for "${rawCategory}" must be a non-negative finite number`);
    }
    const category = rawCategory.trim().toLowerCase();
    const spent = grouped[category] || 0;
    const remaining = roundCurrency(limit - spent);

    results.push({
      category,
      spent,
      limit: roundCurrency(limit),
      remaining,
      overBudget: spent > limit,
    });
  }

  return results;
}

module.exports = {
  roundCurrency,
  calculateTotalIncome,
  calculateTotalExpenses,
  groupExpensesByCategory,
  calculateNetBalance,
  formatCurrency,
  projectSavingsGoal,
  evaluateCategoryBudgets,
};
