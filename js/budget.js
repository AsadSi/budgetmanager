export class Budget {
    constructor(storage) {
        this.storage = storage;
        this.transactions = storage.load();
    }

    addTransaction(transaction) {
        this.transactions.push(transaction);
        this.storage.save(this.transactions);
    }

    removeTransaction(id) {
        this.transactions = this.transactions.filter((t) => t.id !== id);
        this.storage.save(this.transactions);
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
}