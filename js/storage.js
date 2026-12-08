import { Transaction } from "./transaction.js";
import { Category } from "./category.js";


const KEY = "transactions";
const CATEGORY_KEY = "categories";

export class Storage {
    save(transactions) {
        localStorage.setItem(KEY, JSON.stringify(transactions));
        }

        load() {
            const data = JSON.parse(localStorage.getItem(KEY) ?? "[]");
            return data.map((t) => {
                const transaction = new Transaction(t.type, t.amount, t.name, t.category, t.date, t.recurring);
                transaction.id = t.id;
                return transaction;
            });
    }

    saveCategories(categories) {
        localStorage.setItem(CATEGORY_KEY, JSON.stringify(categories));
    }

    loadCategories() {
        const data = JSON.parse(localStorage.getItem(CATEGORY_KEY) ?? "[]");
        return data.map((c) => new Category(c.name, c.type));
    }
}