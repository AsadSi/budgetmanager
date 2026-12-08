export class Transaction {
    constructor(type, amount, name, category, date, recurring = false) {
        if (!Number.isFinite(amount) || amount <= 0) {
            throw new Error("Amount must be a positive number");
        }
        if (type !== "income" && type !== "expense") {
            throw new Error("Type must be either 'income' or 'expense'");
        }
        if (!name || name.trim() === "") {
            throw new Error("name is missing")
        }
        if (!category || category.trim() === "") {
            throw new Error("category is missing")
        }
        if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
            throw new Error("date has to fit the right format");
        }

        this.id = crypto.randomUUID();
        this.type = type;
        this.amount = amount;
        this.name = name;
        this.category = category;
        this.date = date;
        this.recurring = recurring;
    }

    appliesTo(month) {
        const start = this.date.slice(0, 7);
        if (this.recurring) {
            return start <= month;
        }
        return start === month;
    }
}