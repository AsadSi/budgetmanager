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
let editingId = null;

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
        li.addEventListener("click", () => openForm(t));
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

function renderAll() {
    renderOverview();
    renderTransactions();
}

function openForm(transaction) {
    form.reset();
    formError.textContent = "";
    if (transaction) {
        editingId = transaction.id;
        fields.type.value = transaction.type;
        fillCategories();
        fields.amount.value = transaction.amount;
        fields.name.value = transaction.name;
        fields.category.value = transaction.category;
        fields.date.value = transaction.date;
        fields.recurring.checked = transaction.recurring;
    } else {
        editingId = null;
        fillCategories();
    }
    document.querySelector("#form-title").textContent = transaction ? "Rediger transaktion" : "Ny transaktion";
    document.querySelector("#delete-button").hidden = !transaction;
    showView("trans-form");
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

document.querySelector("#new-trans-button").addEventListener("click", () => openForm(null));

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
        if (editingId) {
            transaction.id = editingId;
            budget.updateTransaction(transaction);
        } else {
            budget.addTransaction(transaction);
        }
        renderAll();
        showView("overview");

    } catch (error) {
        formError.textContent = error.message;
    }
});

document.querySelector("#delete-button").addEventListener("click", () => {
    if (confirm("Vil du slette transaktionen?")) {
        budget.removeTransaction(editingId);
        renderAll();
        showView("overview");
    }
});

document.querySelector("#cancel-button").addEventListener("click", () => showView("overview"));

fillCategories();
renderAll();
showView("overview");
