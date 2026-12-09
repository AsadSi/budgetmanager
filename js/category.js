export class Category {
    constructor(name, type, builtIn = false) {
        if (!name || name.trim() === "") {
            throw new Error("Kategori mangler");
        }
        if (type !== "income" && type !== "expense") {
            throw new Error("Typen skal være indkomst eller udgifter");
        }

        this.name = name.trim();
        this.type = type;
        this.builtIn = builtIn;
    }
}

export function defaultCategories() {
    return [
        new Category("Salary", "income", true),
        new Category("Rent", "expense", true),
        new Category("Loan", "expense", true),
        new Category("Travel", "expense", true),
        new Category("Food", "expense", true),
    ];
}