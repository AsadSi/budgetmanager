export class Transaction {
    constructor(type, amount, name, category, date, recurring = false) {
        if (!Number.isFinite(amount) || amount <= 0) {
            throw new Error("Beløbet skal være positivt");
        }
        if (type !== "income" && type !== "expense") {
            throw new Error("Typen skal være indkomst eller udgifter");
        }
        if (!name || name.trim() === "") {
            throw new Error("Navn mangler")
        }
        if (!category || category.trim() === "") {
            throw new Error("Vælg kategory")
        }
        if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
            throw new Error("Dato skal passe formatten");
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