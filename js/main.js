import { Transaction } from "./transaction.js";
import { Storage } from "./storage.js";
import { Budget } from "./budget.js";
import { drawBarChart } from "./chart.js";

const budget = new Budget(new Storage());

const navButtons = document.querySelectorAll("nav button");
const sections = document.querySelectorAll("main section");
const filterButtons = document.querySelectorAll(".filter");
const form = document.querySelector("#trans-form");
const fields = form.elements;
const formError = document.querySelector("#form-error");

let currentFilter = "all";
let editingId = null;
let currentMonth = monthKey(new Date());

function showView(name) {
    for (const section of sections) {
        section.hidden = section.id !== "view-" + name;
    }
    for (const button of navButtons) {
        button.classList.toggle("active", button.dataset.view === name);
    }
}

const categoryForm = document.querySelector("#category-form");
const categoryError = document.querySelector("#category-error");

categoryForm.addEventListener("submit", (event) => {
    event.preventDefault();
    try {
        budget.addCategory(categoryForm.elements.name.value, categoryForm.elements.type.value);
        categoryForm.reset();
        categoryError.textContent = "";
        renderCategories();
        fillCategories();
    } catch (error) {
        categoryError.textContent = error.message;
    }
});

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

function monthKey(date) {
    return date.getFullYear() + "-" + String(date.getMonth() + 1).padStart(2, "0");
}

function formatMonth(month) {
    return new Date(month + "-01T00:00").toLocaleDateString("da-DK", { month: "long", year: "numeric" });
}

function changeMonth(step) {
    const [year, month] = currentMonth.split("-").map(Number);
    currentMonth = monthKey(new Date(year, month - 1 + step, 1));
    renderAll();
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
    const totals = budget.getTotals(currentMonth);
    document.querySelector("#balance").textContent = formatKr(totals.income - totals.expense);
    document.querySelector("#income").textContent = formatKr(totals.income);
    document.querySelector("#expense").textContent = formatKr(totals.expense);
    document.querySelector("#warning").hidden = totals.expense <= totals.income;

    const latest = sortNewest(budget.transactionsIn(currentMonth)).slice(0, 5);
    renderList(document.querySelector("#latest-trans-list"), latest);
}

function renderTransactions() {
    const shown = budget.transactionsIn(currentMonth).filter(
        (t) => currentFilter === "all" || t.type === currentFilter
    );
    renderList(document.querySelector("#trans-list"), sortNewest(shown));
}

function lastMonths(count) {
    const [year, month] = currentMonth.split("-").map(Number);
    const result = [];
    for (let i = count - 1; i >= 0; i--) {
        result.push(monthKey(new Date(year, month - 1 - i, 1)));
    }
    return result;
}

function renderStatistics() {
    const names = ["Jan", "Feb", "Mar", "Apr", "Maj", "Jun", "Jul", "Aug", "Sep", "Okt", "Nov", "Dec"];
    const months = lastMonths(6).map((month) => ({
        label: names[Number(month.slice(5)) - 1],
        expense: budget.getTotals(month).expense,
    }));

    drawBarChart(document.querySelector("#month-chart"), months);

    const categories = budget.categoryTotals(currentMonth);
    const list = document.querySelector("#category-bars");
    list.innerHTML = "";
    for (const c of categories) {
        const li = document.createElement("li");

        const text = document.createElement("div");
        text.className = "bar-text";
        const name = document.createElement("span");
        name.textContent = c.name;
        const amount = document.createElement("span");
        amount.textContent = formatKr(c.total);
        text.append(name, amount);

        const track = document.createElement("div");
        track.className = "track";
        const fill = document.createElement("div");
        fill.className = "fill";
        fill.style.width = c.share + "%";
        track.append(fill);

        li.append(text, track);
        list.append(li);
    }

    const totals = budget.getTotals(currentMonth);
    let percent = 0;
    if (totals.income > 0) {
        percent = Math.round((totals.expense / totals.income) * 100);
    }

    document.querySelector("#spent-text").textContent = "Du har brugt " + percent + " % af din indkomst";
    document.querySelector("#spent-fill").style.width = Math.min(percent, 100) + "%";
}

function renderCategories() {
    const builtInList = document.querySelector("#builtin-list");
    const ownList = document.querySelector("#own-list");
    builtInList.innerHTML = "";
    ownList.innerHTML = "";

    for (const c of budget.categories) {
        const li = document.createElement("li");
        const name = document.createElement("p");
        name.textContent = c.name;
        li.append(name);

        if (c.builtIn) {
            const lock = document.createElement("span");
            lock.textContent = "låst";
            li.append(lock);
            builtInList.append(li);

        } else {
            const del = document.createElement("button");
            del.type = "button";
            del.className = "icon-button";
            del.textContent = "Slet";
            del.setAttribute("aria-label", "Slet " + c.name);
            del.addEventListener("click", () => {
                if (confirm("Vil du slette kategorien " + c.name + "?")) {
                    budget.removeCategory(c.name, c.type);
                    renderCategories();
                    fillCategories();
                }
            });
            li.append(del);
            ownList.append(li);
        }
    }
}

function renderAll() {
    document.querySelector("#month-label").textContent = formatMonth(currentMonth);
    renderOverview();
    renderTransactions();
    renderStatistics();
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

document.querySelector("#previous-month").addEventListener("click", () => changeMonth(-1));

document.querySelector("#next-month").addEventListener("click", () => changeMonth(1));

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
renderCategories();
renderAll();
showView("overview");
