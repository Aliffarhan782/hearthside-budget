// Hearthside Budget — hand-rolled SVG charts, no libraries.
// charts.js turns the numbers in data.js into inline SVG strings that
// app.js drops into the pages.

// A grouped bar chart: one income bar and one spent bar per month.
// series rows are { month, income, spent }; the last row may carry
// partial: true, which draws its spent bar hatched and labels it "so far".
function cashflowChartSVG(series) {
  var width = 640, height = 260;
  var padLeft = 8, padTop = 26, padBottom = 30;
  var plotH = height - padTop - padBottom;
  var max = 0;
  series.forEach(function (row) { max = Math.max(max, row.income, row.spent); });
  max = Math.ceil(max / 1000) * 1000;
  var groupW = (width - padLeft * 2) / series.length;
  var barW = Math.min(34, groupW / 2 - 8);
  var parts = [];
  parts.push('<svg viewBox="0 0 ' + width + ' ' + height + '" role="img" aria-label="Income and spending for the last six months" class="chart">');
  // baseline
  parts.push('<line x1="' + padLeft + '" y1="' + (padTop + plotH) + '" x2="' + (width - padLeft) + '" y2="' + (padTop + plotH) + '" class="chart-axis"/>');
  series.forEach(function (row, i) {
    var cx = padLeft + groupW * i + groupW / 2;
    var incomeH = Math.round(row.income / max * plotH);
    var spentH = Math.round(row.spent / max * plotH);
    var incomeX = cx - barW - 3, spentX = cx + 3;
    var incomeY = padTop + plotH - incomeH, spentY = padTop + plotH - spentH;
    parts.push('<rect x="' + incomeX + '" y="' + incomeY + '" width="' + barW + '" height="' + incomeH + '" rx="3" class="bar-income"/>');
    parts.push('<rect x="' + spentX + '" y="' + spentY + '" width="' + barW + '" height="' + spentH + '" rx="3" class="' + (row.partial ? "bar-spent-partial" : "bar-spent") + '"/>');
    parts.push('<text x="' + (incomeX + barW / 2) + '" y="' + (incomeY - 6) + '" class="chart-value">' + money(row.income) + "</text>");
    parts.push('<text x="' + (spentX + barW / 2) + '" y="' + (spentY - 6) + '" class="chart-value">' + money(row.spent) + "</text>");
    parts.push('<text x="' + cx + '" y="' + (padTop + plotH + 20) + '" class="chart-month">' + row.month + (row.partial ? " so far" : "") + "</text>");
  });
  parts.push("</svg>");
  return parts.join("");
}

// A single horizontal progress bar, drawn as SVG so it prints crisply
// at any size. pct is 0..100 (clamped); tone is "ok", "warn" or "over".
function progressBarSVG(pct, tone) {
  var clamped = Math.max(0, Math.min(100, pct));
  var fill = Math.round(clamped * 3.2); // viewBox is 320 wide
  return '<svg viewBox="0 0 320 14" preserveAspectRatio="none" class="progress" role="img" aria-label="' + Math.round(pct) + ' percent">' +
    '<rect x="0" y="2" width="320" height="10" rx="5" class="progress-track"/>' +
    '<rect x="0" y="2" width="' + fill + '" height="10" rx="5" class="progress-fill tone-' + tone + '"/>' +
    "</svg>";
}
