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
    }).toThrow("category already exists");
});

test("removes own category but keeps starter categories", () => {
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
    }).toThrow("transaction not found");
});