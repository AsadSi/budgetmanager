export class Transaction {
    constructor(type, amount, name, category, date, recurring = false) {
        this.id =crypto.randomUUID();
        this.type = type;
        this.amount = amount;
        this.name = name;
        this.category = category;
        this.date = date;
        this.recurring = recurring;
    }
}