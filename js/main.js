import { Transaction } from "./transaction.js";
import { Storage } from "./storage.js";
import { Budget } from "./budget.js";

const budget = new Budget(new Storage());

const navButtons = document.querySelectorAll("nav button");
const sections = document.querySelectorAll("main section");
const filterButtons = document.querySelectorAll(".filter");
const form = document.querySelector("#trans-form");
const fields = form.elements;
const formError = document.querySelector("#form-error");

let currentFilter = "all";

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

function sortNewest(transactions) {
    return [...transactions]
        .reverse()
        .sort((a, b) => b.date.localeCompare(a.date));
}

function renderList(list, transactions) {
    list.innerHTML = "";
    for (const t of transactions) {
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

function renderOverview() {
    const totals = budget.getTotals();
    document.querySelector("#balance").textContent = formatKr(totals.income - totals.expense);
    document.querySelector("#income").textContent = formatKr(totals.income);
    document.querySelector("#expense").textContent = formatKr(totals.expense);
    document.querySelector("#warning").hidden = totals.expense <= totals.income;

    const latest = sortNewest(budget.transactions).slice(0, 5);
    renderList(document.querySelector("#latest-trans-list"), latest);
}

function renderTransactions() {
    const shown = budget.transactions.filter(
        (t) => currentFilter === "all" || t.type === currentFilter
    );
    renderList(document.querySelector("#trans-list"), sortNewest(shown));
}

for (const button of navButtons) {
    button.addEventListener("click", () => showView(button.dataset.view));
}

for (const button of filterButtons) {
    button.addEventListener("click", () => {
        currentFilter = button.dataset.filter;
        for (const b of filterButtons) {
            b.classList.toggle("active", b === button);
        }
        renderTransactions();
    });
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
        renderTransactions();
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
renderTransactions();
showView("overview");