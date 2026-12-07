export class Transaction {
    constructor(type, amount, name, category, date, recurring = false) {
        if (!Number.isFinite(amount) || amount <= 0) {
            throw new Error("Amount must be a positive number");
        }
        this.id = crypto.randomUUID();
        this.type = type;
        this.amount = amount;
                if (type !== "income" && type !== "expense") {
                    throw new Error("Type must be either 'income' or 'expense'");
                }
        this.name = name;
        this.category = category;
        this.date = date;
        this.recurring = recurring;
    }
}