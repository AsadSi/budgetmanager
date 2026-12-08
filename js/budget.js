import { Category, defaultCategories } from "./category.js";

export class Budget {
    constructor(storage) {
        this.storage = storage;
        this.transactions = storage.load();
        this.categories = [...defaultCategories(), ...storage.loadCategories()];
    }

    addTransaction(transaction) {
        this.transactions.push(transaction);
        this.storage.save(this.transactions);
    }

    removeTransaction(id) {
        this.transactions = this.transactions.filter((t) => t.id !== id);
        this.storage.save(this.transactions);
    }

    updateTransaction(updated) {
        const index = this.transactions.findIndex((t) => t.id === updated.id);
        if (index === -1) {
            throw new Error("transaction not found");
        }
        this.transactions[index] = updated;
        this.storage.save(this.transactions);
    }

    addCategory(name, type) {
        const category = new Category(name, type);
        const exists = this.categories.some(
            (c) => c.type === type && c.name.toLowerCase() === category.name.toLowerCase()
        );
        if (exists) {
            throw new Error("category already exists");
        }
        this.categories.push(category);
        this.saveOwnCategories();
    }

    removeCategory(name, type) {
        this.categories = this.categories.filter(
            (c) => c.builtIn || c.name !== name || c.type !== type
        );
        this.saveOwnCategories();
    }

    saveOwnCategories() {
        this.storage.saveCategories(this.categories.filter((c) => !c.builtIn));
    }

    getBalance() {
        let balance = 0;
        for (const t of this.transactions) {
            if (t.type === "income") {
                balance += t.amount;
            } else {
                balance -= t.amount;
            }
        }
        return balance;
    }

    transactionsIn(month) {
        return this.transactions.filter((t) => t.appliesTo(month));
    }

    getTotals(month) {
        let income = 0;
        let expense = 0;
        for (const t of this.transactionsIn(month)) {
                        if (t.type === "income") {
                income += t.amount;
            } else {
                expense += t.amount;
            }
        }
        return { income, expense };
    }
}