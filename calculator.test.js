"use strict";

const { describe, it } = require("node:test");
const assert = require("node:assert/strict");
const {
  calculateTotalIncome,
  calculateTotalExpenses,
  groupExpensesByCategory,
  calculateNetBalance,
  formatCurrency,
} = require("./calculator");

describe("budget-calculator-js", () => {
  describe("calculateTotalIncome", () => {
    it("sums multiple income entries accurately", () => {
      const incomes = [
        { source: "Salary", amount: 3200.5 },
        { source: "Freelance", amount: 450.25 },
      ];
      assert.equal(calculateTotalIncome(incomes), 3650.75);
    });

    it("handles floating-point precision cleanly", () => {
      const incomes = [
        { source: "Interest", amount: 0.1 },
        { source: "Cashback", amount: 0.2 },
      ];
      assert.equal(calculateTotalIncome(incomes), 0.3);
    });

    it("returns 0 for an empty list", () => {
      assert.equal(calculateTotalIncome([]), 0);
    });

    it("throws on negative or non-array inputs", () => {
      assert.throws(() => calculateTotalIncome(null), TypeError);
      assert.throws(
        () => calculateTotalIncome([{ source: "Refund", amount: -10 }]),
        RangeError
      );
    });
  });

  describe("calculateTotalExpenses", () => {
    it("sums multiple expense entries", () => {
      const expenses = [
        { category: "Rent", amount: 1200 },
        { category: "Groceries", amount: 345.67 },
      ];
      assert.equal(calculateTotalExpenses(expenses), 1545.67);
    });

    it("throws on invalid expense amounts", () => {
      assert.throws(
        () => calculateTotalExpenses([{ category: "Rent", amount: NaN }]),
        TypeError
      );
      assert.throws(
        () => calculateTotalExpenses([{ category: "Rent", amount: -50 }]),
        RangeError
      );
    });
  });

  describe("groupExpensesByCategory", () => {
    it("groups and normalizes categories", () => {
      const expenses = [
        { category: " Food ", amount: 40.5 },
        { category: "food", amount: 19.5 },
        { category: "Utilities", amount: 120 },
        { category: "", amount: 15 },
      ];
      assert.deepEqual(groupExpensesByCategory(expenses), {
        food: 60,
        utilities: 120,
        uncategorized: 15,
      });
    });
  });

  describe("calculateNetBalance", () => {
    it("reports a surplus and savings rate when income exceeds expenses", () => {
      const result = calculateNetBalance(
        [{ source: "Salary", amount: 4000 }],
        [
          { category: "Rent", amount: 1500 },
          { category: "Food", amount: 500 },
        ]
      );
      assert.deepEqual(result, {
        totalIncome: 4000,
        totalExpenses: 2000,
        netBalance: 2000,
        savingsRate: 50,
        status: "surplus",
      });
    });

    it("reports a deficit when expenses exceed income", () => {
      const result = calculateNetBalance(
        [{ source: "Part-time", amount: 800 }],
        [{ category: "Rent", amount: 1000 }]
      );
      assert.equal(result.netBalance, -200);
      assert.equal(result.savingsRate, -25);
      assert.equal(result.status, "deficit");
    });

    it("reports balanced when income equals expenses", () => {
      const result = calculateNetBalance(
        [{ source: "Stipend", amount: 500 }],
        [{ category: "Living", amount: 500 }]
      );
      assert.equal(result.netBalance, 0);
      assert.equal(result.status, "balanced");
    });
  });

  describe("formatCurrency", () => {
    it("formats numbers in USD by default", () => {
      assert.equal(formatCurrency(1234.5), "$1,234.50");
    });

    it("throws when amount is not finite", () => {
      assert.throws(() => formatCurrency(Infinity), TypeError);
    });
  });
});
