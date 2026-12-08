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
        form.reset();
        fillCategories();
        formError.textContent = "";
        showView("overview");
    } catch (error) {
        formError.textContent = error.message;
    }
});

fillCategories();
showView("overview");
