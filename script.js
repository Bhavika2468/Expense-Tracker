/* ==========================================================
   EXPENSE TRACKER PRO
   SCRIPT.JS - PART 1
   DOM • VARIABLES • CATEGORY DATA • ADD / DELETE
========================================================== */


/* =========================
   DOM ELEMENTS
========================= */

const expenseForm = document.getElementById("expenseForm");

const descriptionInput = document.getElementById("description");

const amountInput = document.getElementById("amount");

const categoryInput = document.getElementById("category");

const dateInput = document.getElementById("date");

const expenseList = document.getElementById("expenseList");

const totalSpent = document.getElementById("totalSpent");

const highestCategory = document.getElementById("highestCategory");

const monthTotal = document.getElementById("monthTotal");

const transactionCount = document.getElementById("transactionCount");

const chartContainer = document.getElementById("chartContainer");

const toast = document.getElementById("toast");

const searchInput = document.getElementById("searchInput");

const filterCategory = document.getElementById("filterCategory");

const sortExpenses = document.getElementById("sortExpenses");

const exportBtn = document.getElementById("exportBtn");

const budgetInput = document.getElementById("budgetInput");

const saveBudget = document.getElementById("saveBudget");

const progressFill = document.getElementById("progressFill");

const spentBudget = document.getElementById("spentBudget");

const remainingBudget = document.getElementById("remainingBudget");


/* =========================
   DATA
========================= */

let expenses = [];

let monthlyBudget = 0;


/* =========================
   CATEGORY ICONS
========================= */

const categoryIcons = {

    Food: "🍕",

    Travel: "✈️",

    Shopping: "🛍️",

    Bills: "📄",

    Entertainment: "🎮",

    Health: "❤️",

    Education: "📚",

    Others: "📦"

};


/* =========================
   CATEGORY COLORS
========================= */

const categoryColors = {

    Food: "badge-food",

    Travel: "badge-travel",

    Shopping: "badge-shopping",

    Bills: "badge-bills",

    Entertainment: "badge-entertainment",

    Health: "badge-health",

    Education: "badge-education",

    Others: "badge-others"

};


/* =========================
   ADD EXPENSE
========================= */

expenseForm.addEventListener("submit", function(event){

    event.preventDefault();

    const description = descriptionInput.value.trim();

    const amount = Number(amountInput.value);

    const category = categoryInput.value;

    const date = dateInput.value;

    if(description === "" || amount <= 0 || date === ""){

        showToast("Please fill all fields.");

        return;

    }

    const expense = {

        id: Date.now(),

        description,

        amount,

        category,

        date

    };

    expenses.unshift(expense);

    saveExpenses();

    renderExpenses();

    updateSummary();

    updateChart();

    updateBudget();

    showToast("Expense Added Successfully");

    expenseForm.reset();

});


/* =========================
   DELETE EXPENSE
========================= */

function deleteExpense(id){

    expenses = expenses.filter(function(expense){

        return expense.id !== id;

    });

    saveExpenses();

    renderExpenses();

    updateSummary();

    updateChart();

    updateBudget();

    showToast("Expense Deleted");

}


/* =========================
   FORMAT DATE
========================= */

function formatDate(date){

    return new Date(date).toLocaleDateString("en-IN",{

        day:"numeric",

        month:"short",

        year:"numeric"

    });

}
/* ==========================================================
   SCRIPT.JS - PART 2
   RENDER • SEARCH • FILTER • SORT
========================================================== */


/* =========================
   RENDER EXPENSES
========================= */

function renderExpenses(){

    let filteredExpenses = [...expenses];

    /* Search */

    const searchText = searchInput.value.toLowerCase().trim();

    if(searchText !== ""){

        filteredExpenses = filteredExpenses.filter(function(expense){

            return expense.description
                .toLowerCase()
                .includes(searchText);

        });

    }

    /* Category Filter */

    if(filterCategory.value !== "All"){

        filteredExpenses = filteredExpenses.filter(function(expense){

            return expense.category === filterCategory.value;

        });

    }

    /* Sorting */

    switch(sortExpenses.value){

        case "oldest":

            filteredExpenses.sort(function(a,b){

                return new Date(a.date) - new Date(b.date);

            });

            break;

        case "highest":

            filteredExpenses.sort(function(a,b){

                return b.amount - a.amount;

            });

            break;

        case "lowest":

            filteredExpenses.sort(function(a,b){

                return a.amount - b.amount;

            });

            break;

        default:

            filteredExpenses.sort(function(a,b){

                return b.id - a.id;

            });

    }


    /* Empty State */

    if(filteredExpenses.length === 0){

        expenseList.innerHTML = `

        <div class="empty-state">

            <i class="fa-solid fa-wallet"></i>

            <h3>No Expenses Found</h3>

            <p>Add a new expense to get started.</p>

        </div>

        `;

        return;

    }


    expenseList.innerHTML = "";


    filteredExpenses.forEach(function(expense){

        const card = document.createElement("div");

        card.className = "expense-card";

        card.innerHTML = `

        <div class="left-side">

            <div class="category-icon">

                ${categoryIcons[expense.category]}

            </div>

            <div class="expense-info">

                <h3>

                    ${expense.description}

                </h3>

                <p>

                    ${formatDate(expense.date)}

                </p>

            </div>

        </div>


        <div class="right-side">

            <span class="badge ${categoryColors[expense.category]}">

                ${expense.category}

            </span>

            <div class="amount">

                ₹${expense.amount.toLocaleString("en-IN")}

            </div>

            <button
                class="delete-btn"
                onclick="deleteExpense(${expense.id})">

                <i class="fa-solid fa-trash"></i>

            </button>

        </div>

        `;

        expenseList.appendChild(card);

    });

}


/* =========================
   SEARCH
========================= */

searchInput.addEventListener("input",function(){

    renderExpenses();

});


/* =========================
   FILTER
========================= */

filterCategory.addEventListener("change",function(){

    renderExpenses();

});


/* =========================
   SORT
========================= */

sortExpenses.addEventListener("change",function(){

    renderExpenses();

});
/* ==========================================================
   SCRIPT.JS - PART 3
   SUMMARY • CHART • BUDGET • EXPORT CSV
========================================================== */


/* =========================
   UPDATE SUMMARY
========================= */

function updateSummary(){

    let total = 0;

    const categoryTotals = {};

    let monthlyTotal = 0;

    const today = new Date();

    expenses.forEach(function(expense){

        total += expense.amount;

        if(categoryTotals[expense.category]){

            categoryTotals[expense.category] += expense.amount;

        }

        else{

            categoryTotals[expense.category] = expense.amount;

        }

        const expenseDate = new Date(expense.date);

        if(

            expenseDate.getMonth() === today.getMonth() &&

            expenseDate.getFullYear() === today.getFullYear()

        ){

            monthlyTotal += expense.amount;

        }

    });

    totalSpent.textContent =
        "₹" + total.toLocaleString("en-IN");

    monthTotal.textContent =
        "₹" + monthlyTotal.toLocaleString("en-IN");

    transactionCount.textContent = expenses.length;

    let highest = "-";

    let highestAmount = 0;

    for(const category in categoryTotals){

        if(categoryTotals[category] > highestAmount){

            highestAmount = categoryTotals[category];

            highest = category;

        }

    }

    highestCategory.textContent = highest;

}


/* =========================
   UPDATE CHART
========================= */

function updateChart(){

    chartContainer.innerHTML = "";

    if(expenses.length === 0){

        chartContainer.innerHTML = `

        <div class="empty-state">

            <i class="fa-solid fa-chart-column"></i>

            <h3>No Analytics Available</h3>

            <p>Add expenses to generate the chart.</p>

        </div>

        `;

        return;

    }

    const categoryTotals = {};

    expenses.forEach(function(expense){

        if(categoryTotals[expense.category]){

            categoryTotals[expense.category] += expense.amount;

        }

        else{

            categoryTotals[expense.category] = expense.amount;

        }

    });

    const maxAmount = Math.max(

        ...Object.values(categoryTotals)

    );

    Object.entries(categoryTotals).forEach(function(item){

        const category = item[0];

        const amount = item[1];

        const percentage =

            (amount / maxAmount) * 100;

        const row = document.createElement("div");

        row.className = "chart-row";

        row.innerHTML = `

            <div class="chart-label">

                ${category}

            </div>

            <div class="chart-bar">

                <div

                    class="chart-fill"

                    style="width:${percentage}%">

                </div>

            </div>

            <div class="chart-value">

                ₹${amount.toLocaleString("en-IN")}

            </div>

        `;

        chartContainer.appendChild(row);

    });

}


/* =========================
   SAVE BUDGET
========================= */

saveBudget.addEventListener("click",function(){

    const budget = Number(budgetInput.value);

    if(budget <= 0){

        showToast("Enter a valid budget.");

        return;

    }

    monthlyBudget = budget;

    localStorage.setItem(

        "budget",

        monthlyBudget

    );

    updateBudget();

    showToast("Budget Saved");

});


/* =========================
   UPDATE BUDGET
========================= */

function updateBudget(){

    let spent = 0;

    expenses.forEach(function(expense){

        spent += expense.amount;

    });

    spentBudget.textContent =
        "₹" + spent.toLocaleString("en-IN") + " Spent";

    let remaining = monthlyBudget - spent;

    if(remaining < 0){

        remaining = 0;

    }

    remainingBudget.textContent =
        "₹" + remaining.toLocaleString("en-IN") +
        " Remaining";

    if(monthlyBudget > 0){

        const percent =
            Math.min((spent / monthlyBudget) * 100,100);

        progressFill.style.width =
            percent + "%";

    }

    else{

        progressFill.style.width = "0%";

    }

}


/* =========================
   EXPORT CSV
========================= */

exportBtn.addEventListener("click",function(){

    if(expenses.length === 0){

        showToast("No expenses to export.");

        return;

    }

    let csv =

        "Description,Amount,Category,Date\n";

    expenses.forEach(function(expense){

        csv +=

        `${expense.description},

${expense.amount},

${expense.category},

${expense.date}\n`;

    });

    const blob = new Blob(

        [csv],

        {

            type:"text/csv"

        }

    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;

    link.download = "expenses.csv";

    link.click();

    URL.revokeObjectURL(url);

    showToast("CSV Exported");

});
/* ==========================================================
   SCRIPT.JS - PART 4
   LOCAL STORAGE • TOAST • INITIALIZATION
========================================================== */


/* =========================
   SAVE EXPENSES
========================= */

function saveExpenses(){

    localStorage.setItem(

        "expenses",

        JSON.stringify(expenses)

    );

}


/* =========================
   LOAD EXPENSES
========================= */

function loadExpenses(){

    const storedExpenses =

        localStorage.getItem("expenses");

    if(storedExpenses){

        expenses = JSON.parse(storedExpenses);

    }

}


/* =========================
   LOAD BUDGET
========================= */

function loadBudget(){

    const storedBudget =

        localStorage.getItem("budget");

    if(storedBudget){

        monthlyBudget = Number(storedBudget);

        budgetInput.value = monthlyBudget;

    }

}


/* =========================
   TOAST MESSAGE
========================= */

function showToast(message){

    toast.textContent = message;

    toast.classList.add("show");

    setTimeout(function(){

        toast.classList.remove("show");

    },2500);

}


/* =========================
   INITIALIZE APP
========================= */

function initializeApp(){

    loadExpenses();

    loadBudget();

    renderExpenses();

    updateSummary();

    updateChart();

    updateBudget();

}


/* =========================
   START APPLICATION
========================= */

initializeApp();