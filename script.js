// ========================================
// SMARTSPEND AI
// ========================================


// ================= DATA =================

let transactions = JSON.parse(
    localStorage.getItem("transactions")
) || [];

let goals = JSON.parse(
    localStorage.getItem("goals")
) || [];

let budget = Number(
    localStorage.getItem("budget")
) || 0;


// ================= CHARTS =================

let expenseChart;
let categoryChart;
let incomeExpenseChart;


// ================= PAGE NAVIGATION =================

function showPage(pageId, button = null) {

    document.querySelectorAll(".page").forEach(page => {
        page.classList.remove("active-page");
    });

    const selectedPage = document.getElementById(pageId);

    if (selectedPage) {
        selectedPage.classList.add("active-page");
    }

    document.querySelectorAll(".nav-item").forEach(item => {
        item.classList.remove("active");
    });

    if (button) {
        button.classList.add("active");
    }

    const titles = {
        dashboard: "Dashboard",
        transactions: "Transactions",
        budget: "Smart Budget",
        analytics: "Analytics",
        insights: "AI Insights",
        goals: "Savings Goals"
    };

    document.getElementById("pageTitle").textContent =
        titles[pageId] || "SmartSpend AI";

    if (pageId === "analytics") {
        updateAnalytics();
    }

    if (pageId === "insights") {
        generateInsights();
    }

    if (pageId === "goals") {
        renderGoals();
    }
}


// ================= MODALS =================

function openModal(id) {

    document.getElementById(id).classList.add("show");

}

function closeModal(id) {

    document.getElementById(id).classList.remove("show");

}


// ================= ADD EXPENSE =================

function addExpense(event) {

    event.preventDefault();

    const name =
        document.getElementById("expenseName").value;

    const amount =
        Number(document.getElementById("expenseAmount").value);

    const category =
        document.getElementById("expenseCategory").value;

    const type =
        document.getElementById("expenseType").value;

    const transaction = {

        id: Date.now(),

        name: name,

        amount: amount,

        category: category,

        type: "expense",

        needType: type,

        date: new Date().toLocaleDateString()

    };

    transactions.push(transaction);

    saveData();

    document.querySelector("#expenseModal form").reset();

    closeModal("expenseModal");

    updateDashboard();

}


// ================= ADD INCOME =================

function addIncome(event) {

    event.preventDefault();

    const name =
        document.getElementById("incomeName").value;

    const amount =
        Number(document.getElementById("incomeAmount").value);

    const transaction = {

        id: Date.now(),

        name: name,

        amount: amount,

        category: "Income",

        type: "income",

        needType: "Income",

        date: new Date().toLocaleDateString()

    };

    transactions.push(transaction);

    saveData();

    document.querySelector("#incomeModal form").reset();

    closeModal("incomeModal");

    updateDashboard();

}


// ================= DELETE TRANSACTION =================

function deleteTransaction(id) {

    transactions =
        transactions.filter(t => t.id !== id);

    saveData();

    updateDashboard();

}


// ================= SAVE DATA =================

function saveData() {

    localStorage.setItem(
        "transactions",
        JSON.stringify(transactions)
    );

    localStorage.setItem(
        "goals",
        JSON.stringify(goals)
    );

    localStorage.setItem(
        "budget",
        budget
    );

}


// ================= CALCULATIONS =================

function getTotals() {

    let income = 0;

    let expense = 0;

    transactions.forEach(t => {

        if (t.type === "income") {

            income += t.amount;

        } else {

            expense += t.amount;

        }

    });

    return {
        income,
        expense,
        balance: income - expense
    };

}


// ================= FINANCIAL HEALTH =================

function calculateHealth() {

    const totals = getTotals();

    if (totals.income === 0) {

        return 0;

    }

    let score = 50;

    const savingRate =
        totals.balance / totals.income * 100;

    if (savingRate >= 30) {

        score += 30;

    } else if (savingRate >= 20) {

        score += 20;

    } else if (savingRate >= 10) {

        score += 10;

    } else if (savingRate < 0) {

        score -= 30;

    }

    if (budget > 0 && totals.expense <= budget) {

        score += 20;

    } else if (budget > 0 && totals.expense > budget) {

        score -= 20;

    }

    return Math.max(
        0,
        Math.min(100, score)
    );

}


// ================= DASHBOARD =================

function updateDashboard() {

    const totals = getTotals();

    document.getElementById("totalIncome").textContent =
        formatMoney(totals.income);

    document.getElementById("totalExpense").textContent =
        formatMoney(totals.expense);

    document.getElementById("balance").textContent =
        formatMoney(totals.balance);

    document.getElementById("healthScore").textContent =
        calculateHealth() + "/100";

    renderRecentTransactions();

    renderTransactions();

    updateBudget();

    updateNeedsWants();

    updateChart();

    generateDashboardInsights();

    updateAnalytics();

}


// ================= MONEY FORMAT =================

function formatMoney(amount) {

    return "₹" + Number(amount).toLocaleString("en-IN");

}


// ================= RECENT TRANSACTIONS =================

function renderRecentTransactions() {

    const table =
        document.getElementById("recentTransactions");

    table.innerHTML = "";

    const recent =
        [...transactions]
            .reverse()
            .slice(0, 5);

    if (recent.length === 0) {

        table.innerHTML =
            `<tr>
                <td colspan="5">No transactions yet.</td>
            </tr>`;

        return;
    }

    recent.forEach(t => {

        const row =
            document.createElement("tr");

        row.innerHTML = `

            <td>${t.name}</td>

            <td>${t.category}</td>

            <td class="${t.type === "income"
                ? "income-text"
                : "expense-text"}">

                ${t.type === "income"
                    ? "Income"
                    : "Expense"}

            </td>

            <td class="${t.type === "income"
                ? "income-text"
                : "expense-text"}">

                ${t.type === "income" ? "+" : "-"}
                ${formatMoney(t.amount)}

            </td>

            <td>${t.date}</td>

        `;

        table.appendChild(row);

    });

}


// ================= ALL TRANSACTIONS =================

function renderTransactions() {

    const table =
        document.getElementById("transactionTable");

    const search =
        document.getElementById("searchTransaction")?.value
        .toLowerCase() || "";

    const category =
        document.getElementById("filterCategory")?.value
        || "all";

    table.innerHTML = "";

    const filtered =
        transactions.filter(t => {

            const matchesSearch =
                t.name.toLowerCase().includes(search);

            const matchesCategory =
                category === "all" ||
                t.category === category;

            return matchesSearch && matchesCategory;

        }).reverse();

    if (filtered.length === 0) {

        table.innerHTML =
            `<tr>
                <td colspan="6">
                    No matching transactions.
                </td>
            </tr>`;

        return;
    }

    filtered.forEach(t => {

        const row =
            document.createElement("tr");

        row.innerHTML = `

            <td>${t.name}</td>

            <td>${t.category}</td>

            <td class="${t.type === "income"
                ? "income-text"
                : "expense-text"}">

                ${t.type}

            </td>

            <td>${formatMoney(t.amount)}</td>

            <td>${t.date}</td>

            <td>
                <button
                    class="delete-btn"
                    onclick="deleteTransaction(${t.id})">

                    Delete

                </button>
            </td>

        `;

        table.appendChild(row);

    });

}


// ================= BUDGET =================

function saveBudget() {

    const value =
        Number(
            document.getElementById("budgetInput").value
        );

    if (value <= 0) {

        alert("Please enter a valid budget.");

        return;

    }

    budget = value;

    saveData();

    updateBudget();

    alert("Budget saved successfully!");

}


function updateBudget() {

    const totals = getTotals();

    const spent = totals.expense;

    document.getElementById("budgetStatus").textContent =
        `${formatMoney(spent)} / ${formatMoney(budget)}`;

    if (budget === 0) {

        document.getElementById("budgetPercentage").textContent =
            "0%";

        document.getElementById("budgetMessage").textContent =
            "Set a budget to begin.";

        return;

    }

    let percentage =
        Math.round((spent / budget) * 100);

    const displayPercentage =
        Math.min(percentage, 100);

    document.getElementById("budgetPercentage").textContent =
        percentage + "%";

    const circle =
        document.querySelector(".progress-circle");

    circle.style.borderWidth = "12px";

    if (percentage <= 70) {

        circle.style.borderColor = "#22c55e";

        document.getElementById("budgetMessage").textContent =
            "Great! You are managing your budget well. 🎉";

    } else if (percentage <= 100) {

        circle.style.borderColor = "#f59e0b";

        document.getElementById("budgetMessage").textContent =
            "Be careful. You are approaching your budget.";

    } else {

        circle.style.borderColor = "#ef4444";

        document.getElementById("budgetMessage").textContent =
            "⚠️ You have exceeded your budget.";

    }

}


// ================= NEEDS VS WANTS =================

function updateNeedsWants() {

    const expenses =
        transactions.filter(t => t.type === "expense");

    if (expenses.length === 0) {

        document.getElementById("needsPercentage").textContent =
            "0%";

        document.getElementById("wantsPercentage").textContent =
            "0%";

        return;

    }

    const needs =
        expenses.filter(t =>
            t.needType === "Need"
        ).reduce((sum, t) => sum + t.amount, 0);

    const wants =
        expenses.filter(t =>
            t.needType === "Want"
        ).reduce((sum, t) => sum + t.amount, 0);

    const total = needs + wants;

    const needPercentage =
        Math.round((needs / total) * 100);

    const wantPercentage =
        100 - needPercentage;

    document.getElementById("needsPercentage").textContent =
        needPercentage + "%";

    document.getElementById("wantsPercentage").textContent =
        wantPercentage + "%";

    document.getElementById("needsBar").style.width =
        needPercentage + "%";

    document.getElementById("wantsBar").style.width =
        wantPercentage + "%";

}


// ================= CHART =================

function updateChart() {

    const canvas =
        document.getElementById("expenseChart");

    if (!canvas) return;

    const categoryTotals = {};

    transactions
        .filter(t => t.type === "expense")
        .forEach(t => {

            categoryTotals[t.category] =
                (categoryTotals[t.category] || 0)
                + t.amount;

        });

    if (expenseChart) {

        expenseChart.destroy();

    }

    expenseChart =
        new Chart(canvas, {

            type: "doughnut",

            data: {

                labels:
                    Object.keys(categoryTotals),

                datasets: [{

                    data:
                        Object.values(categoryTotals),

                    borderWidth: 0

                }]

            },

            options: {

                responsive: true,

                plugins: {

                    legend: {

                        position: "bottom"

                    }

                }

            }

        });

}


// ================= ANALYTICS =================

function updateAnalytics() {

    updateCategoryChart();

    updateIncomeExpenseChart();

    updateStatistics();

}


function updateCategoryChart() {

    const canvas =
        document.getElementById("categoryChart");

    if (!canvas) return;

    const data = {};

    transactions
        .filter(t => t.type === "expense")
        .forEach(t => {

            data[t.category] =
                (data[t.category] || 0)
                + t.amount;

        });

    if (categoryChart) {

        categoryChart.destroy();

    }

    categoryChart =
        new Chart(canvas, {

            type: "bar",

            data: {

                labels: Object.keys(data),

                datasets: [{

                    label: "₹ Spent",

                    data: Object.values(data)

                }]

            },

            options: {

                responsive: true,

                scales: {

                    y: {

                        beginAtZero: true

                    }

                }

            }

        });

}


function updateIncomeExpenseChart() {

    const canvas =
        document.getElementById("incomeExpenseChart");

    if (!canvas) return;

    const totals = getTotals();

    if (incomeExpenseChart) {

        incomeExpenseChart.destroy();

    }

    incomeExpenseChart =
        new Chart(canvas, {

            type: "bar",

            data: {

                labels: [
                    "Income",
                    "Expense",
                    "Balance"
                ],

                datasets: [{

                    label: "Amount",

                    data: [
                        totals.income,
                        totals.expense,
                        Math.max(0, totals.balance)
                    ]

                }]

            },

            options: {

                responsive: true,

                scales: {

                    y: {

                        beginAtZero: true

                    }

                }

            }

        });

}


function updateStatistics() {

    const container =
        document.getElementById("statistics");

    if (!container) return;

    const totals = getTotals();

    const expenses =
        transactions.filter(t =>
            t.type === "expense"
        );

    const average =
        expenses.length
            ? totals.expense / expenses.length
            : 0;

    let largest = 0;

    expenses.forEach(t => {

        if (t.amount > largest) {

            largest = t.amount;

        }

    });

    container.innerHTML = `

        <div>
            <span>Total Transactions</span>
            <strong>${transactions.length}</strong>
        </div>

        <div>
            <span>Average Expense</span>
            <strong>${formatMoney(Math.round(average))}</strong>
        </div>

        <div>
            <span>Largest Expense</span>
            <strong>${formatMoney(largest)}</strong>
        </div>

    `;

}


// ================= AI INSIGHTS =================

function generateDashboardInsights() {

    const container =
        document.getElementById("dashboardInsights");

    if (!container) return;

    const insights =
        createInsights();

    container.innerHTML =
        insights.slice(0, 3)
        .map(i => `

            <div class="insight ${i.class}">
                ${i.icon} <strong>${i.title}</strong>
                <br>
                ${i.text}
            </div>

        `)
        .join("");

}


function generateInsights() {

    const container =
        document.getElementById("fullInsights");

    if (!container) return;

    const insights =
        createInsights();

    container.innerHTML =
        insights.map(i => `

            <div class="ai-card">

                <div class="emoji">${i.icon}</div>

                <h3>${i.title}</h3>

                <p>${i.text}</p>

            </div>

        `).join("");

}


function createInsights() {

    const totals = getTotals();

    const insights = [];

    // No income

    if (totals.income === 0) {

        insights.push({

            icon: "💡",

            title: "Start Tracking",

            text:
                "Add your income to calculate your savings rate and financial health.",

            class: ""

        });

    }

    // Budget

    if (budget > 0) {

        if (totals.expense > budget) {

            insights.push({

                icon: "⚠️",

                title: "Budget Exceeded",

                text:
                    `You have exceeded your budget by ${formatMoney(
                        totals.expense - budget
                    )}.`,

                class: "danger"

            });

        } else {

            insights.push({

                icon: "✅",

                title: "Budget Under Control",

                text:
                    `You still have ${formatMoney(
                        budget - totals.expense
                    )} available in your budget.`,

                class: "success"

            });

        }

    }

    // Savings

    if (totals.income > 0) {

        const rate =
            Math.round(
                (totals.balance / totals.income) * 100
            );

        if (rate >= 20) {

            insights.push({

                icon: "🎉",

                title: "Healthy Savings",

                text:
                    `You are saving approximately ${rate}% of your income. Keep it up!`,

                class: "success"

            });

        } else if (rate >= 0) {

            insights.push({

                icon: "💡",

                title: "Increase Savings",

                text:
                    `Your current savings rate is ${rate}%. Try reducing unnecessary expenses.`,

                class: "warning"

            });

        } else {

            insights.push({

                icon: "🚨",

                title: "Spending More Than Income",

                text:
                    "Your expenses are currently greater than your income.",

                class: "danger"

            });

        }

    }

    // Highest category

    const categories = {};

    transactions
        .filter(t => t.type === "expense")
        .forEach(t => {

            categories[t.category] =
                (categories[t.category] || 0)
                + t.amount;

        });

    const categoryNames =
        Object.keys(categories);

    if (categoryNames.length > 0) {

        const highest =
            categoryNames.reduce((a, b) =>
                categories[a] > categories[b]
                    ? a
                    : b
            );

        insights.push({

            icon: "📊",

            title: "Highest Spending Category",

            text:
                `${highest} is currently your highest spending category at ${formatMoney(categories[highest])}.`,

            class: "warning"

        });

    }

    // Subscription-like detection

    const recurringKeywords = [
        "netflix",
        "spotify",
        "amazon",
        "prime",
        "youtube",
        "subscription"
    ];

    const recurring =
        transactions.filter(t =>
            recurringKeywords.some(word =>
                t.name.toLowerCase().includes(word)
            )
        );

    if (recurring.length > 0) {

        const amount =
            recurring.reduce(
                (sum, t) => sum + t.amount,
                0
            );

        insights.push({

            icon: "🔔",

            title: "Subscription Detected",

            text:
                `You have ${formatMoney(amount)} in detected subscription-related expenses.`,

            class: "warning"

        });

    }

    // Default

    if (insights.length === 0) {

        insights.push({

            icon: "🚀",

            title: "Build Your Financial Profile",

            text:
                "Add income and expenses to receive personalized spending insights.",

            class: ""

        });

    }

    return insights;

}


// ================= GOALS =================

function addGoal(event) {

    event.preventDefault();

    const name =
        document.getElementById("goalName").value;

    const target =
        Number(
            document.getElementById("goalTarget").value
        );

    const current =
        Number(
            document.getElementById("goalCurrent").value
        );

    const goal = {

        id: Date.now(),

        name: name,

        target: target,

        current: current

    };

    goals.push(goal);

    saveData();

    document.querySelector("#goalModal form").reset();

    closeModal("goalModal");

    renderGoals();

}


function deleteGoal(id) {

    goals =
        goals.filter(g => g.id !== id);

    saveData();

    renderGoals();

}


function renderGoals() {

    const container =
        document.getElementById("goalContainer");

    if (!container) return;

    container.innerHTML = "";

    if (goals.length === 0) {

        container.innerHTML = `

            <div class="card">

                <h3>No Savings Goals Yet</h3>

                <p class="muted">
                    Create your first goal and start saving.
                </p>

            </div>

        `;

        return;

    }

    goals.forEach(goal => {

        let percentage =
            Math.round(
                (goal.current / goal.target) * 100
            );

        percentage =
            Math.min(percentage, 100);

        container.innerHTML += `

            <div class="goal-card">

                <div class="goal-top">

                    <h3>🎯 ${goal.name}</h3>

                    <button
                        class="delete-btn"
                        onclick="deleteGoal(${goal.id})">

                        Delete

                    </button>

                </div>

                <p>
                    ${formatMoney(goal.current)}
                    /
                    ${formatMoney(goal.target)}
                </p>

                <div class="goal-progress">

                    <div style="width:${percentage}%"></div>

                </div>

                <div class="goal-percent">

                    ${percentage}% Complete

                </div>

            </div>

        `;

    });

}


// ================= DARK MODE =================

function toggleDarkMode() {

    document.body.classList.toggle("dark");

    localStorage.setItem(
        "darkMode",
        document.body.classList.contains("dark")
    );

}


// ================= LOAD =================

function loadTheme() {

    const dark =
        localStorage.getItem("darkMode");

    if (dark === "true") {

        document.body.classList.add("dark");

    }

}


// ================= INITIALIZE =================

loadTheme();

updateDashboard();

renderGoals();