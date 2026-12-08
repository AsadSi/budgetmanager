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