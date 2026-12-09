export function drawBarChart(canvas, months) {
    const ctx = canvas.getContext("2d");
    const width = canvas.width;
    const height = canvas.height;
    const bottom = height - 20;
    const top = 10;

    ctx.clearRect(0, 0, width, height);

    let max = 0;
    for (const m of months) {
        max = Math.max(max, m.income, m.expense);
    }
    if (max === 0) {
        max = 1;
    }

    const slot = width / months.length;
    const barWidth = slot / 3;

    months.forEach((m, i) => {
        const x = i * slot + barWidth / 2;

        const incomeHeight = (m.income / max) * (bottom - top);
        ctx.fillStyle = "#4ade80";
        ctx.fillRect(x, bottom - incomeHeight, barWidth, incomeHeight);

        const expenseHeight = (m.expense / max) * (bottom - top);
        ctx.fillStyle = "#f87171";
        ctx.fillRect(x + barWidth, bottom - expenseHeight, barWidth, expenseHeight);

        ctx.fillStyle = "#a3a3a3";
        ctx.font = "10px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(m.label, x + barWidth, height - 5);
    });
}