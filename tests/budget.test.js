import { Budget } from "../js/budget.js";
import { Transaction } from "../js/transaction.js";

const fakeStorage = {
    load: () => [],
    save: () => {},
    loadCategories: () => [],
    saveCategories: () => {},
}; 

test("Calulate the balance from income and expenses", () => {
    const budget = new Budget(fakeStorage);
    budget.addTransaction(new Transaction("income", 1000, "Salary", "Job", "2024-06-01"));
    budget.addTransaction(new Transaction("expense", 400, "McDonalds", "Food", "2024-06-01"));
    expect(budget.getBalance()).toBe(600);
});

test("remove a transaction", () => {
    const budget = new Budget(fakeStorage);
    const food = new Transaction("expense", 400, "McDonalds", "Food", "2024-06-01");
    budget.addTransaction(food);
    budget.removeTransaction(food.id);
    expect(budget.transactions.length).toBe(0);
});

test("adds a category and rejcts duplicates", () => {
    const budget = new Budget(fakeStorage);
    budget.addCategory("Gym", "expense");
    expect(budget.categories.length).toBe(6);
    expect(() => {
        budget.addCategory("gym", "expense");
    }).toThrow("Kategorien findes allerede");
});

test("emoves own category but keeps starter categories", () => {
    const budget = new Budget(fakeStorage);
    budget.addCategory("Gym", "expense");
    budget.removeCategory("Gym", "expense");
    budget.removeCategory("Food", "expense");
    expect(budget.categories.length).toBe(5);
});


test("updates a transaction with the same id", () => {
    const budget = new Budget(fakeStorage);
    const food = new Transaction("expense", 420, "McDonalds", "Food", "2026-12-01");
    budget.addTransaction(food);

    const changed = new Transaction("expense", 5000000, "McDonalds", "Food", "2026-12-01");
    changed.id = food.id;
    budget.updateTransaction(changed);

    expect(budget.transactions.length).toBe(1);
    expect(budget.transactions[0].amount).toBe(5000000);
});

test("throws an error when updating a missing transaction", () => {
    const budget = new Budget(fakeStorage);
    const food = new Transaction("expense", 5000000, "McDonalds", "Food", "2026-12-01");
    expect(() => {
        budget.updateTransaction(food);
    }).toThrow("Transaktionen findes ikke");
});


test("counts only transactions in the chosen month", () => {
    const budget = new Budget(fakeStorage);
    budget.addTransaction(new Transaction("expense", 420, "KFC", "Food", "2026-12-05"));
    budget.addTransaction(new Transaction("expense", 20000, "Ferie", "Travel", "2027-01-10"));
    expect(budget.getTotals("2026-12").expense).toBe(420);
    expect(budget.getTotals("2027-01").expense).toBe(20000);
});

test("counts a fixed transaction in every month from its start", () => {
    const budget = new Budget(fakeStorage);
    budget.addTransaction(new Transaction("income", 18000, "Løn", "Salary", "2026-12-01", true));
    expect(budget.getTotals("2026-11").income).toBe(0);
    expect(budget.getTotals("2026-12").income).toBe(18000);
    expect(budget.getTotals("2027-06").income).toBe(18000);
});


test("gives income and expenses for all 12 months", () => {
    const budget = new Budget(fakeStorage);
    budget.addTransaction(new Transaction("income", 18000, "Løn", "Salary", "2026-03-01", true));
    const year = budget.yearTotals(2026);
    expect(year.length).toBe(12);
    expect(year[1].income).toBe(0);
    expect(year[2].income).toBe(18000);
    expect(year[11].income).toBe(18000);
});

test("gives each category's share of the expenses", () => {
    const budget = new Budget(fakeStorage);
    budget.addTransaction(new Transaction("expense", 300, "netto", "Food", "2026-12-05"));
    budget.addTransaction(new Transaction("expense", 24, "Bus", "Travel", "2026-12-06"));
    const shares = budget.categoryTotals("2026-12");
    expect(shares[0]).toEqual({ name: "Food", total: 300, share: 93 });
    expect(shares[1]).toEqual({ name: "Travel", total: 24, share: 7 });
}); 