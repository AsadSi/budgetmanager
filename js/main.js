import { Transaction } from "./transaction.js";
import { Storage } from "./storage.js";
import { Budget } from "./budget.js";

const budget = new Budget(new Storage());

const navButtons = document.querySelectorAll("nav button");
const sections = document.querySelectorAll("main section");
const form = document.querySelector("#trans-form");
const fields = form.elements;
const formError = document.querySelector("#form-error");

function showView(name) {
    for (const section of sections) {
        section.hidden = section.id !== "view-" + name;
    }
    for (const button of navButtons) {
        button.classList.toggle("active", button.dataset.view === name);
    }
}

function fillCategories() {
    fields.category.innerHTML = "";
    for (const category of budget.categories) {
        if (category.type === fields.type.value) {
            const option = document.createElement("option");
            option.textContent = category.name;
            fields.category.append(option);
        }
    }
}

function formatKr(amount) {
    return amount.toLocaleString("da-DK") + " kr.";
}

function formatDate(date) {
    return new Date(date).toLocaleDateString("da-DK", { day: "numeric", month: "short" });
}

function renderOverview() {
    const totals = budget.getTotals();
    document.querySelector("#balance").textContent = formatKr(totals.income - totals.expense);
    document.querySelector("#income").textContent = formatKr(totals.income);
    document.querySelector("#expense").textContent = formatKr(totals.expense);
    document.querySelector("#warning").hidden = totals.expense <= totals.income;

    const list = document.querySelector("#latest-trans-list");
    list.innerHTML = "";
    const latest = [...budget.transactions]
        .reverse()
        .sort((a, b) => b.date.localeCompare(a.date))
        .slice(0, 5);

    for (const t of latest) {
        const li = document.createElement("li");
        const info = document.createElement("div");

        const name = document.createElement("p");
        name.textContent = t.name;

        const meta = document.createElement("p");
        meta.className = "meta";
        meta.textContent = t.category + " · " + formatDate(t.date);

        const amount = document.createElement("p");
        amount.className = t.type === "income" ? "amount income" : "amount";
        amount.textContent = (t.type === "income" ? "+" : "−") + formatKr(t.amount);

        info.append(name, meta);
        li.append(info, amount);
        list.append(li);
    }
}

for (const button of navButtons) {
    button.addEventListener("click", () => showView(button.dataset.view));
}

document.querySelector("#new-trans-button").addEventListener("click", () => {
    showView("trans-form");
});

for (const radio of fields.type) {
    radio.addEventListener("change", fillCategories);
}

form.addEventListener("submit", (event) => {
    event.preventDefault();
    try {
        const transaction = new Transaction(
            fields.type.value,
            Number(fields.amount.value),
            fields.name.value,
            fields.category.value,
            fields.date.value,
            fields.recurring.checked
        );
        budget.addTransaction(transaction);
        renderOverview();
        form.reset();
        fillCategories();
        formError.textContent = "";
        showView("overview");

    } catch (error) {
        formError.textContent = error.message;
    }
});

fillCategories();
renderOverview();
showView("overview");
