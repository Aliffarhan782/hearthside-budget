// Hearthside Budget — the household's books for November 2026.
// Every figure on every page is computed from this one file, so the
// dashboard, planner, ledger, bills and goals can never disagree.

var HOUSEHOLD = {
  family: "the Herrera family",
  earners: "Maya & Tom, two kids (7 and 4)",
  monthLabel: "November 2026",
  nowYear: 2026,
  nowMonth: 11, // November
  nowDay: 29,
  income: [
    { who: "Maya — salary (take-home)", amount: 3940 },
    { who: "Tom — salary (take-home)", amount: 2910 }
  ]
};

// Budget categories. group is "need", "want" or "savings" for the 50/30/20 check.
var CATEGORIES = [
  { id: "housing",   name: "Housing (rent)",        group: "need",    limit: 1850 },
  { id: "groceries", name: "Groceries",             group: "need",    limit: 820 },
  { id: "childcare", name: "Childcare & school",    group: "need",    limit: 520 },
  { id: "transport", name: "Transport & fuel",      group: "need",    limit: 420 },
  { id: "insurance", name: "Insurance",             group: "need",    limit: 385 },
  { id: "utilities", name: "Utilities & phones",    group: "need",    limit: 320 },
  { id: "health",    name: "Health & pharmacy",     group: "need",    limit: 200 },
  { id: "upkeep",    name: "Home upkeep",           group: "need",    limit: 160 },
  { id: "shopping",  name: "Shopping & clothes",    group: "want",    limit: 350 },
  { id: "dining",    name: "Dining out",            group: "want",    limit: 300 },
  { id: "travel",    name: "Weekends & travel",     group: "want",    limit: 300 },
  { id: "fun",       name: "Entertainment",         group: "want",    limit: 180 },
  { id: "gifts",     name: "Gifts & giving",        group: "want",    limit: 150 },
  { id: "subs",      name: "Subscriptions",         group: "want",    limit: 95 },
  { id: "savings",   name: "Savings transfer",      group: "savings", limit: 550 }
];

// November 2026 spending, newest last. The dashboard and ledger both read this.
var TRANSACTIONS = [
  { day: 1,  payee: "Maple Court Apartments — rent",        cat: "housing",   amount: 1850 },
  { day: 1,  payee: "Harbor Health — insurance premium",    cat: "insurance", amount: 237 },
  { day: 2,  payee: "FreshMart Supermarket",                cat: "groceries", amount: 168 },
  { day: 3,  payee: "Little Acorns Preschool",              cat: "childcare", amount: 520 },
  { day: 4,  payee: "Metro Fuel",                           cat: "transport", amount: 62 },
  { day: 5,  payee: "Transfer to savings account",          cat: "savings",   amount: 550 },
  { day: 6,  payee: "Melody Music",                         cat: "subs",      amount: 11 },
  { day: 7,  payee: "CarePlus Pharmacy",                    cat: "health",    amount: 43 },
  { day: 8,  payee: "BluePlate Diner",                      cat: "dining",    amount: 68 },
  { day: 8,  payee: "City Transit — monthly passes",        cat: "transport", amount: 84 },
  { day: 9,  payee: "FreshMart Supermarket",                cat: "groceries", amount: 182 },
  { day: 9,  payee: "Northgate Internet",                   cat: "utilities", amount: 79 },
  { day: 10, payee: "Starlight Cinema",                     cat: "fun",       amount: 44 },
  { day: 12, payee: "City Power — electricity",             cat: "utilities", amount: 112 },
  { day: 12, payee: "Daily Grind — coffee & bakery",        cat: "dining",    amount: 31 },
  { day: 13, payee: "Green Basket Market",                  cat: "groceries", amount: 96 },
  { day: 13, payee: "KidsSteps — shoes for both kids",      cat: "shopping",  amount: 72 },
  { day: 14, payee: "BrightHome Hardware",                  cat: "upkeep",    amount: 86 },
  { day: 15, payee: "Sakura Noodle Bar",                    cat: "dining",    amount: 74 },
  { day: 15, payee: "Harbor Auto — car insurance",          cat: "insurance", amount: 148 },
  { day: 16, payee: "FreshMart Supermarket",                cat: "groceries", amount: 158 },
  { day: 17, payee: "Tabletop Games Co.",                   cat: "fun",       amount: 38 },
  { day: 18, payee: "City Water — water & sewer",           cat: "utilities", amount: 52 },
  { day: 18, payee: "Birthday gift for Aunt Rosa",          cat: "gifts",     amount: 45 },
  { day: 19, payee: "NorthPeak Outfitters — winter coats",  cat: "shopping",  amount: 148 },
  { day: 19, payee: "Rapid Lube — service & oil change",    cat: "transport", amount: 146 },
  { day: 19, payee: "PineCloud storage",                    cat: "subs",      amount: 3 },
  { day: 20, payee: "BrightSmile Dental — copay",           cat: "health",    amount: 120 },
  { day: 21, payee: "BluePlate Diner",                      cat: "dining",    amount: 59 },
  { day: 21, payee: "Pine Hollow Cabins — deposit",         cat: "travel",    amount: 190 },
  { day: 21, payee: "Northgate Mobile — two lines",         cat: "utilities", amount: 77 },
  { day: 22, payee: "BrightHome — light fixtures",          cat: "upkeep",    amount: 64 },
  { day: 23, payee: "FreshMart Supermarket",                cat: "groceries", amount: 121 },
  { day: 24, payee: "Streamly — video bundle",              cat: "subs",      amount: 32 },
  { day: 26, payee: "Field & Co. — work clothes",           cat: "shopping",  amount: 96 },
  { day: 27, payee: "Craft Corner — holiday gifts",         cat: "gifts",     amount: 88 },
  { day: 28, payee: "Tony's Slice — family pizza night",    cat: "dining",    amount: 83 }
];

// Recurring bills & subscriptions. freq: "monthly", "quarterly" or "yearly".
var BILLS = [
  { name: "Rent — Maple Court Apartments", dueDay: 1,  amount: 1850, freq: "monthly" },
  { name: "Harbor Health — insurance premium", dueDay: 1, amount: 237, freq: "monthly" },
  { name: "Little Acorns Preschool",       dueDay: 3,  amount: 520,  freq: "monthly" },
  { name: "Melody Music",                  dueDay: 6,  amount: 11,   freq: "monthly" },
  { name: "Northgate Internet",            dueDay: 9,  amount: 79,   freq: "monthly" },
  { name: "City Power — electricity",      dueDay: 12, amount: 112,  freq: "monthly" },
  { name: "Harbor Auto — car insurance",   dueDay: 15, amount: 148,  freq: "monthly" },
  { name: "City Water — water & sewer",    dueDay: 18, amount: 52,   freq: "monthly" },
  { name: "PineCloud storage",             dueDay: 19, amount: 3,    freq: "monthly" },
  { name: "Northgate Mobile — two lines",  dueDay: 21, amount: 77,   freq: "monthly" },
  { name: "Streamly — video bundle",       dueDay: 24, amount: 32,   freq: "monthly" },
  { name: "SafeNest alarm monitoring",     dueDay: 27, amount: 28,   freq: "monthly" },
  { name: "Harbor Bank — car loan",        dueDay: 28, amount: 389,  freq: "monthly" },
  { name: "ClearPest — pest control",      dueDay: 15, amount: 95,   freq: "quarterly" },
  { name: "Harbor Home — home insurance",  dueDay: 15, amount: 1180, freq: "yearly" },
  { name: "State vehicle registration",    dueDay: 30, amount: 210,  freq: "yearly" }
];

// Savings goals. targetMonth/targetYear say when the money is needed.
var GOALS = [
  { name: "Emergency fund",        note: "Six months of essentials, kept in a separate savings account.", target: 15000, saved: 9400, targetYear: 2027, targetMonth: 8 },
  { name: "Lisbon family trip",    note: "Flights and a week in Lisbon while the kids are off school.",    target: 4200,  saved: 1750, targetYear: 2027, targetMonth: 6 },
  { name: "Replace the car",       note: "The current car turns 12 next year; saving toward a used one.",  target: 9000,  saved: 2600, targetYear: 2027, targetMonth: 12 },
  { name: "Roof & repairs reserve", note: "Roof patching and the boiler service, before next winter.",     target: 3000,  saved: 2100, targetYear: 2027, targetMonth: 4 }
];

// Cash flow for the five finished months; November is added from TRANSACTIONS.
var CASHFLOW = [
  { month: "Jun", income: 6700, spent: 6120 },
  { month: "Jul", income: 6700, spent: 6385 },
  { month: "Aug", income: 6850, spent: 6210 },
  { month: "Sep", income: 6850, spent: 5940 },
  { month: "Oct", income: 6850, spent: 6105 }
];

var MONTH_NAMES = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function money(n) {
  var rounded = Math.round(n);
  var sign = rounded < 0 ? "-$" : "$";
  var digits = String(Math.abs(rounded));
  var grouped = digits.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return sign + grouped;
}

function categoryById(id) {
  for (var i = 0; i < CATEGORIES.length; i++) if (CATEGORIES[i].id === id) return CATEGORIES[i];
  return null;
}

function totalIncome() {
  return HOUSEHOLD.income.reduce(function (sum, row) { return sum + row.amount; }, 0);
}

function spentInCategory(id, txns) {
  return txns.reduce(function (sum, t) { return t.cat === id ? sum + t.amount : sum; }, 0);
}

function totalSpent(txns) {
  return txns.reduce(function (sum, t) { return sum + t.amount; }, 0);
}

function totalPlanned() {
  return CATEGORIES.reduce(function (sum, c) { return sum + c.limit; }, 0);
}

function groupPlanned(group) {
  return CATEGORIES.reduce(function (sum, c) { return c.group === group ? sum + c.limit : sum; }, 0);
}

function billYearlyCost(bill) {
  if (bill.freq === "monthly") return bill.amount * 12;
  if (bill.freq === "quarterly") return bill.amount * 4;
  return bill.amount;
}

function monthsUntil(year, month) {
  return (year - HOUSEHOLD.nowYear) * 12 + (month - HOUSEHOLD.nowMonth);
}

function goalMonthlyNeeded(goal) {
  var months = monthsUntil(goal.targetYear, goal.targetMonth);
  var left = goal.target - goal.saved;
  if (left <= 0) return 0;
  return Math.ceil(left / Math.max(1, months));
}
