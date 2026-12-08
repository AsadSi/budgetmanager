const navButtons = document.querySelectorAll("nav button");
const sections = document.querySelectorAll("main section");

function showView(name) {
    for (const section of sections) {
        section.hidden = section.id !== "view-" + name;
    }
    for (const button of navButtons) {
        button.classList.toggle("active", button.dataset.view === name);
    }
}

for (const button of navButtons) {
    button.addEventListener("click", () => showView(button.dataset.view));
}

showView("overview");