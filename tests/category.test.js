import { Category, defaultCategories } from "../js/category.js";

test("create a category and trim the name", () => {
    const category = new Category("Gym  ", "expense");
    expect(category.name).toBe("Gym");
    expect(category.builtIn).toBe(false);
});

test("throws an error for an empty category name", () => {
    expect(() => {
        new Category("  ", "expense");
    }).toThrow("category name is missing");
});

test("throws an error for a none existing category type", () => {
    expect(() => {
        new Category("Gym", "money");
    }).toThrow("Type must be either 'income' or 'expense'");
});

test("has five built-in categories", () => {
    const categories = defaultCategories();
    expect(categories.length).toBe(5);
    expect(categories.every((c) => c.builtIn)).toBe(true);
});