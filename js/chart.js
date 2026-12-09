export function drawBarChart(canvas, months) {
    const ctx = canvas.getContext("2d");
    const width = canvas.width;
    const height = canvas.height;
    const bottom = height - 25;
    const top = 5;
    const barWidth = 30;

    ctx.clearRect(0, 0, width, height);

    let max = 0;
    for (const m of months) {
        max = Math.max(max, m.expense);
    }
    if (max === 0) {
        max = 1;
    }

    const slot = width / months.length;

    months.forEach((m, i) => {
        const x = i * slot + (slot - barWidth) / 2;
        const barHeight = (m.expense / max) * (bottom - top);
        const isCurrent = i === months.length - 1;

        ctx.fillStyle = isCurrent ? "#4ade80" : "#666666";
        ctx.beginPath();
        ctx.roundRect(x, bottom - barHeight, barWidth, barHeight, 6);
        ctx.fill();

        ctx.fillStyle = isCurrent ? "#ffffff" : "#a3a3a3";
        ctx.font = "13px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(m.label, x + barWidth / 2, height - 5);
    });
}