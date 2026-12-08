import { Transaction } from "../js/transaction.js";

test("creates a new transaction with given value", () => {
    const t = new Transaction("expense", 1000, "McDonalds", "Food", "2024-06-01");
    expect(t.type).toBe("expense");
    expect(t.amount).toBe(1000);
});

test("throws an error for a negative amount", () => {
    expect(() => {
        new Transaction("expense", -1000, "McDonalds", "Food", "2024-06-01");
    }).toThrow("Amount must be a positive number");
});

test("throws an error for a wrong type", () => {
    expect(() => {
        new Transaction("money", 1000, "McDonalds", "Food", "2024-06-01");
    }).toThrow("Type must be either 'income' or 'expense'");
});

test("throws an error for a missing name", () => {
    expect(() => {
        new Transaction("expense", 1000, "  ", "Food", "2024-06-01");
    }).toThrow("name is missing");
});

test("throws an error for a missing category", () => {
    expect(() => {
        new Transaction("expense", 1000, "McDonalds", "", "2024-06-01");
    }).toThrow("category is missing");
});

test("throws an error for a date formatting", () => {
    expect(() => {
        new Transaction("expense", 1000, "McDonalds", "Food", "06-01-2024");
    }).toThrow("date has to fit the right format");
});