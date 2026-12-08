import { Transaction } from "./transaction.js";

const KEY = "transactions";

export class Storage {
    save(transactions) {
        localStorage.setItem(KEY,
            JSON.stringify(transactions));
        }

        load() {
            const data = JSON.parse(localStorage.getItem(KEY) ?? "[]");
            return data.map((t) => {
                const transaction = new Transaction(t.type, t.amount, t.name, t.category, t.date, t.recurring);
                transaction.id = t.id;
                return transaction;
            });
    }
}