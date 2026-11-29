// Hearthside Budget — page behaviour. Each page loads data.js first;
// every number rendered here is computed from it at load, and the
// planner, ledger form and goals calculator recompute live.

function el(id) { return document.getElementById(id); }

function pctOf(part, whole) {
  if (whole <= 0) return 0;
  return Math.round(part / whole * 100);
}

function barTone(pct) {
  if (pct > 100) return "over";
  if (pct >= 90) return "warn";
  return "ok";
}

function categoryRowHTML(cat, spent) {
  var pct = pctOf(spent, cat.limit);
  var figs = money(spent) + ' <span class="of">of ' + money(cat.limit) + "</span>";
  var pctHTML = '<span class="pct' + (pct > 100 ? " over" : "") + '">' + pct + "%</span>";
  var flag = pct > 100 ? ' <span class="over-text">— over by ' + money(spent - cat.limit) + "</span>" : "";
  return '<div class="cat-row"><div class="cat-head"><span class="cat-name">' + cat.name +
    '</span><span class="cat-figs">' + figs + " · " + pctHTML + flag + "</span></div>" +
    progressBarSVG(pct, barTone(pct)) + "</div>";
}

// ---------- Dashboard ----------
function renderDashboard() {
  var spent = totalSpent(TRANSACTIONS);
  var income = totalIncome();
  var planned = totalPlanned();
  var livingSpent = spent - spentInCategory("savings", TRANSACTIONS);
  var savingsRate = Math.round((income - livingSpent) / income * 100);

  el("stat-income").textContent = money(income);
  el("stat-spent").textContent = money(spent);
  el("stat-left").textContent = money(planned - spent);
  el("stat-rate").textContent = savingsRate + "%";
  el("stat-income-note").textContent = HOUSEHOLD.income.map(function (r) { return r.who.split(" — ")[0]; }).join(" + ") + ", take-home";
  el("stat-spent-note").textContent = TRANSACTIONS.length + " transactions, Nov 1–29";
  el("stat-left-note").textContent = "of " + money(planned) + " planned for the month";
  el("stat-rate-note").textContent = "of income not spent on living costs";

  el("dash-categories").innerHTML = CATEGORIES.map(function (cat) {
    return categoryRowHTML(cat, spentInCategory(cat.id, TRANSACTIONS));
  }).join("");

  var series = CASHFLOW.concat([{ month: "Nov", income: income, spent: spent, partial: true }]);
  el("dash-chart").innerHTML = cashflowChartSVG(series);

  el("dash-bills").innerHTML = upcomingBills(4).map(function (row) {
    return "<li><span>" + row.bill.name + '<br><span class="bill-when">' + row.label + "</span></span>" +
      '<span class="bill-amt">' + money(row.bill.amount) + "</span></li>";
  }).join("");

  var recent = TRANSACTIONS.slice(-6).reverse();
  el("dash-recent").innerHTML = recent.map(function (t) {
    var cat = categoryById(t.cat);
    return "<li><span>" + t.payee + '<br><span class="tx-meta">Nov ' + t.day + " · " + cat.name + "</span></span>" +
      '<span class="tx-amt">' + money(t.amount) + "</span></li>";
  }).join("");
}

// The next monthly bills due after today, soonest first, with dates.
function upcomingBills(count) {
  var rows = [];
  BILLS.forEach(function (bill) {
    if (bill.freq !== "monthly") return;
    var month = HOUSEHOLD.nowMonth, year = HOUSEHOLD.nowYear;
    if (bill.dueDay <= HOUSEHOLD.nowDay) { month += 1; if (month > 12) { month = 1; year += 1; } }
    var label = "Due " + MONTH_NAMES[month - 1] + " " + bill.dueDay + (year !== HOUSEHOLD.nowYear ? ", " + year : "");
    rows.push({ bill: bill, sortKey: (month - HOUSEHOLD.nowMonth + 12) % 12 * 100 + bill.dueDay, label: label });
  });
  rows.sort(function (a, b) { return a.sortKey - b.sortKey; });
  return rows.slice(0, count);
}

// ---------- Planner ----------
var plannerLimits = null; // working copy of the limits, edited by the inputs

function renderPlanner() {
  plannerLimits = {};
  CATEGORIES.forEach(function (cat) { plannerLimits[cat.id] = cat.limit; });
  el("plan-rows").innerHTML = CATEGORIES.map(function (cat) {
    var spent = spentInCategory(cat.id, TRANSACTIONS);
    var groupLabel = cat.group === "need" ? "Need" : cat.group === "want" ? "Want" : "Savings";
    return '<div class="plan-row"><span class="plan-name">' + cat.name +
      '<span class="group-tag">' + groupLabel + " · spent " + money(spent) + " in November</span></span>" +
      '<input type="range" min="0" max="2000" step="10" value="' + cat.limit + '" data-plan-slider="' + cat.id + '" aria-label="' + cat.name + ' limit slider">' +
      '<input type="number" min="0" step="10" value="' + cat.limit + '" data-plan-input="' + cat.id + '" aria-label="' + cat.name + ' monthly limit">' +
      "</div>";
  }).join("");
  document.querySelectorAll("[data-plan-slider]").forEach(function (input) {
    input.addEventListener("input", function () { setPlanLimit(input.getAttribute("data-plan-slider"), Number(input.value)); });
  });
  document.querySelectorAll("[data-plan-input]").forEach(function (input) {
    input.addEventListener("input", function () { setPlanLimit(input.getAttribute("data-plan-input"), Number(input.value)); });
  });
  updatePlannerTotals();
}

function setPlanLimit(id, value) {
  if (isNaN(value) || value < 0) value = 0;
  plannerLimits[id] = value;
  var slider = document.querySelector('[data-plan-slider="' + id + '"]');
  var field = document.querySelector('[data-plan-input="' + id + '"]');
  if (slider) slider.value = Math.min(2000, value);
  if (field && Number(field.value) !== value) field.value = value;
  updatePlannerTotals();
}

function updatePlannerTotals() {
  var income = totalIncome();
  var planned = 0, needs = 0, wants = 0, savings = 0;
  CATEGORIES.forEach(function (cat) {
    var v = plannerLimits[cat.id] || 0;
    planned += v;
    if (cat.group === "need") needs += v; else if (cat.group === "want") wants += v; else savings += v;
  });
  el("plan-total").textContent = money(planned);
  var unallocEl = el("plan-unallocated");
  unallocEl.textContent = money(income - planned);
  unallocEl.classList.toggle("warn", income - planned < 0);
  unallocEl.classList.toggle("good", income - planned >= 0);
  el("check-needs").textContent = money(needs) + " · " + pctOf(needs, income) + "% of income";
  el("check-wants").textContent = money(wants) + " · " + pctOf(wants, income) + "% of income";
  el("check-savings").textContent = money(savings + Math.max(0, income - planned)) + " · " + pctOf(savings + Math.max(0, income - planned), income) + "% of income";
  el("check-needs-delta").innerHTML = ruleDelta(needs, income * 0.5, "needs");
  el("check-wants-delta").innerHTML = ruleDelta(wants, income * 0.3, "wants");
  el("check-savings-delta").innerHTML = ruleDelta(savings + Math.max(0, income - planned), income * 0.2, "savings");
}

function ruleDelta(actual, target, kind) {
  var diff = Math.round(actual - target);
  if (kind === "savings") {
    if (diff >= 0) return '<span class="delta-down">' + money(diff) + " above the 20% goal</span>";
    return '<span class="delta-up">' + money(-diff) + " short of the 20% goal</span>";
  }
  if (diff <= 0) return '<span class="delta-down">' + money(-diff) + " under the guide</span>";
  return '<span class="delta-up">' + money(diff) + " over the guide</span>";
}

// ---------- Ledger ----------
var ledgerTxns = null; // working copy so the add form can prepend

function renderLedger() {
  ledgerTxns = TRANSACTIONS.slice();
  var filter = el("tx-filter");
  filter.innerHTML = '<option value="all">All categories</option>' + CATEGORIES.map(function (cat) {
    return '<option value="' + cat.id + '">' + cat.name + "</option>";
  }).join("");
  filter.addEventListener("change", drawLedgerRows);
  el("tx-form").addEventListener("submit", function (ev) {
    ev.preventDefault();
    var payee = el("tx-payee").value.trim();
    var cat = el("tx-cat").value;
    var amount = Number(el("tx-amount").value);
    if (!payee || isNaN(amount) || amount <= 0) return;
    ledgerTxns.push({ day: HOUSEHOLD.nowDay, payee: payee, cat: cat, amount: amount });
    el("tx-payee").value = "";
    el("tx-amount").value = "";
    drawLedgerRows();
  });
  el("tx-cat").innerHTML = CATEGORIES.map(function (cat) {
    return '<option value="' + cat.id + '">' + cat.name + "</option>";
  }).join("");
  drawLedgerRows();
}

function drawLedgerRows() {
  var wanted = el("tx-filter").value;
  var rows = ledgerTxns.slice().reverse().filter(function (t) { return wanted === "all" || t.cat === wanted; });
  el("tx-rows").innerHTML = rows.map(function (t) {
    var cat = categoryById(t.cat);
    return "<tr><td>Nov " + t.day + '</td><td>' + t.payee + '</td><td><span class="pill">' + cat.name + '</span></td><td class="num">' + money(t.amount) + "</td></tr>";
  }).join("");
  el("tx-total").textContent = money(totalSpent(ledgerTxns));
  el("tx-count").textContent = rows.length + " of " + ledgerTxns.length + " transactions shown";
}

// ---------- Bills ----------
function renderBills() {
  el("bill-rows").innerHTML = BILLS.map(function (bill) {
    var daysUntil = bill.dueDay > HOUSEHOLD.nowDay ? bill.dueDay - HOUSEHOLD.nowDay : bill.dueDay + (30 - HOUSEHOLD.nowDay);
    var isNext = bill.freq === "monthly" && daysUntil <= 3;
    var freqLabel = bill.freq === "monthly" ? "Monthly" : bill.freq === "quarterly" ? "Quarterly" : "Yearly";
    var dueLabel = bill.freq === "monthly" ? "Day " + bill.dueDay : bill.freq === "quarterly" ? "Day " + bill.dueDay + ", every 3 months" : MONTH_NAMES[HOUSEHOLD.nowMonth - 1] + " " + bill.dueDay + ", yearly";
    return '<tr' + (isNext ? ' class="next-due"' : "") + "><td>" + bill.name + "</td><td>" + dueLabel +
      '</td><td class="hide-phone">' + freqLabel + '</td><td class="num">' + money(bill.amount) + '</td><td class="num">' + money(billYearlyCost(bill)) + "</td></tr>";
  }).join("");
  var yearly = BILLS.reduce(function (sum, b) { return sum + billYearlyCost(b); }, 0);
  var monthlyBills = BILLS.filter(function (b) { return b.freq === "monthly"; });
  var monthly = monthlyBills.reduce(function (sum, b) { return sum + b.amount; }, 0);
  el("bill-monthly").textContent = money(monthly);
  el("bill-yearly").textContent = money(yearly);
  el("bill-monthly-note").textContent = monthlyBills.length + " monthly bills, paid from the joint account";
  el("bill-yearly-note").textContent = "all " + BILLS.length + " recurring items, a year at a time";
  el("bill-month-equiv").textContent = money(Math.round(yearly / 12));
}

// ---------- Goals ----------
function renderGoals() {
  el("goal-list").innerHTML = GOALS.map(function (goal) {
    var pct = pctOf(goal.saved, goal.target);
    var months = monthsUntil(goal.targetYear, goal.targetMonth);
    return '<div class="goal"><div class="goal-head"><span class="goal-name">' + goal.name +
      '</span><span class="goal-figs">' + money(goal.saved) + " of " + money(goal.target) + " · " + pct + "%</span></div>" +
      progressBarSVG(pct, "ok") +
      '<p class="goal-note">' + goal.note + "</p>" +
      '<p class="goal-need">To finish by ' + MONTH_NAMES[goal.targetMonth - 1] + " " + goal.targetYear +
      " (" + months + " months left): save <strong>" + money(goalMonthlyNeeded(goal)) + " a month</strong>.</p></div>";
  }).join("");
  var calc = function () {
    var target = Number(el("calc-target").value);
    var saved = Number(el("calc-saved").value);
    var months = Number(el("calc-months").value);
    var out = el("calc-result");
    if (isNaN(target) || isNaN(saved) || isNaN(months) || months <= 0 || target <= saved) {
      out.textContent = "Enter a target above what you have saved, and at least 1 month.";
      return;
    }
    out.innerHTML = "Save <strong>" + money(Math.ceil((target - saved) / months)) + " a month</strong> for " +
      months + " months to reach " + money(target) + ".";
  };
  ["calc-target", "calc-saved", "calc-months"].forEach(function (id) {
    el(id).addEventListener("input", calc);
  });
  calc();
}

// ---------- Boot ----------
document.addEventListener("DOMContentLoaded", function () {
  var page = document.body.getAttribute("data-page");
  if (page === "dashboard") renderDashboard();
  if (page === "planner") renderPlanner();
  if (page === "ledger") renderLedger();
  if (page === "bills") renderBills();
  if (page === "goals") renderGoals();
});
