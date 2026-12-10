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
        new Category("Løn", "income", true),
        new Category("Husleje", "expense", true),
        new Category("Lånafdrag", "expense", true),
        new Category("Rejse", "expense", true),
        new Category("Mad", "expense", true),
    ];
}