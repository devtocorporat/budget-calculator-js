"use strict";

const { describe, it } = require("node:test");
const assert = require("node:assert/strict");
const {
  calculateTotalIncome,
  calculateTotalExpenses,
  groupExpensesByCategory,
  calculateNetBalance,
  formatCurrency,
  projectSavingsGoal,
  evaluateCategoryBudgets,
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
      assert.deepEqual(
        groupExpensesByCategory(expenses),
        Object.assign(Object.create(null), {
          food: 60,
          utilities: 120,
          uncategorized: 15,
        })
      );
    });

    it("handles Object.prototype key names safely", () => {
      const expenses = [
        { category: "constructor", amount: 25 },
        { category: "__proto__", amount: 10 },
      ];
      const grouped = groupExpensesByCategory(expenses);
      assert.equal(Object.getPrototypeOf(grouped), null);
      assert.equal(grouped.constructor, 25);
      assert.equal(grouped["__proto__"], 10);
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

  describe("projectSavingsGoal", () => {
    it("calculates months needed to reach a savings goal", () => {
      assert.deepEqual(projectSavingsGoal(2500, 750, 10000), {
        monthsNeeded: 10,
        targetReached: true,
        finalProjectedAmount: 10000,
      });
    });

    it("returns 0 months when target is already met", () => {
      assert.deepEqual(projectSavingsGoal(5000, 200, 4000), {
        monthsNeeded: 0,
        targetReached: true,
        finalProjectedAmount: 5000,
      });
    });

    it("returns unreachable result when monthly contribution is not positive", () => {
      assert.deepEqual(projectSavingsGoal(1000, 0, 5000), {
        monthsNeeded: Infinity,
        targetReached: false,
        finalProjectedAmount: 1000,
      });
    });

    it("avoids adding an extra month due to floating-point division drift", () => {
      assert.deepEqual(projectSavingsGoal(0, 0.01, 0.07), {
        monthsNeeded: 7,
        targetReached: true,
        finalProjectedAmount: 0.07,
      });
      assert.deepEqual(projectSavingsGoal(0, 0.01, 0.071), {
        monthsNeeded: 8,
        targetReached: true,
        finalProjectedAmount: 0.08,
      });
    });

    it("throws on invalid or negative savings parameters", () => {
      assert.throws(() => projectSavingsGoal(-100, 100, 1000), RangeError);
      assert.throws(() => projectSavingsGoal(100, NaN, 1000), TypeError);
    });
  });

  describe("evaluateCategoryBudgets", () => {
    it("evaluates under-budget and over-budget categories", () => {
      const expenses = [
        { category: "Rent", amount: 1450 },
        { category: "Groceries", amount: 420.5 },
      ];
      const evaluation = evaluateCategoryBudgets(expenses, {
        Rent: 1500,
        Groceries: 400,
        Entertainment: 100,
      });

      assert.deepEqual(evaluation, [
        {
          category: "rent",
          spent: 1450,
          limit: 1500,
          remaining: 50,
          overBudget: false,
        },
        {
          category: "groceries",
          spent: 420.5,
          limit: 400,
          remaining: -20.5,
          overBudget: true,
        },
        {
          category: "entertainment",
          spent: 0,
          limit: 100,
          remaining: 100,
          overBudget: false,
        },
      ]);
    });

    it("normalizes blank limit keys to uncategorized and ignores inherited prototype keys", () => {
      assert.deepEqual(
        evaluateCategoryBudgets([{ category: " ", amount: 25 }], { " ": 10 }),
        [
          {
            category: "uncategorized",
            spent: 25,
            limit: 10,
            remaining: -15,
            overBudget: true,
          },
        ]
      );

      assert.deepEqual(evaluateCategoryBudgets([], { constructor: 100 }), [
        {
          category: "constructor",
          spent: 0,
          limit: 100,
          remaining: 100,
          overBudget: false,
        },
      ]);
    });

    it("compares spending consistently against rounded currency limits", () => {
      assert.deepEqual(
        evaluateCategoryBudgets([{ category: "food", amount: 0.01 }], {
          food: 0.009,
        }),
        [
          {
            category: "food",
            spent: 0.01,
            limit: 0.01,
            remaining: 0,
            overBudget: false,
          },
        ]
      );
    });

    it("throws on invalid categoryLimits inputs", () => {
      assert.throws(() => evaluateCategoryBudgets([], null), TypeError);
      assert.throws(() => evaluateCategoryBudgets([], { food: -50 }), RangeError);
    });
  });
});
