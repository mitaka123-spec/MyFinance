// 1. ПРИМЕРНИ ДАННИ
// Всяка транзакция има описание, сума, вид и дата.
// Вид "income" означава приход, а "expense" означава разход.
const savedTransactions = localStorage.getItem("myFinanceTransactions");

const transactions = savedTransactions
  ? JSON.parse(savedTransactions)
  : [];

// 2. ЕЛЕМЕНТИ ОТ СТРАНИЦАТА
// Намираме ги по тяхното id от index.html.
const balanceElement = document.getElementById("balance");
const incomeElement = document.getElementById("income");
const expenseElement = document.getElementById("expense");
const listElement = document.getElementById("list");
const formElement = document.getElementById("form");
const descriptionInput = document.getElementById("description");
const amountInput = document.getElementById("amount");
let startingBalance = Number(localStorage.getItem("myFinanceStartingBalance")) || 0;
const startingBalanceInput = document.getElementById("starting-balance-input");
const saveStartingBalanceButton = document.getElementById("save-starting-balance");
const categoryInput = document.getElementById("category");
const filterButtons = document.querySelectorAll(".filter-button");
let currentFilter = "all";
let selectedPeriod = "all";
const messageElement = document.getElementById("message");
const addIncomeButton = document.getElementById("add-income");
const addExpenseButton = document.getElementById("add-expense");
const deleteModal = document.getElementById("delete-modal");
const confirmDeleteButton = document.getElementById("confirm-delete");
const cancelDeleteButton = document.getElementById("cancel-delete");

let transactionToDelete = null;
// ==================================
// ВАЛУТА
// ==================================

const exchangeRate = 1.17;

let selectedCurrency =
  localStorage.getItem("myFinanceCurrency") || "EUR";

function formatMoney(number) {
  const convertedAmount =
    selectedCurrency === "USD"
      ? number * exchangeRate
      : number;

  return convertedAmount.toLocaleString("bg-BG", {
    style: "currency",
    currency: selectedCurrency,
    useGrouping: true
  });
}

// 4. СМЯТА И ПОКАЗВА БАЛАНСА, ПРИХОДИТЕ И РАЗХОДИТЕ
function showTotals() {
  let income = 0;
  let expense = 0;

  // Минаваме през всички транзакции една по една.
  for (const transaction of transactions) {
    if (transaction.type === "income") {
      income = income + transaction.amount;
    } else {
      expense = expense + transaction.amount;
    }
  }

  balanceElement.textContent = formatMoney(startingBalance + income - expense);
  incomeElement.textContent = formatMoney(income);
  expenseElement.textContent = formatMoney(expense);
}

// 5. ПОКАЗВА СПИСЪКА С ТРАНЗАКЦИИ
function showTransactions() {
  // Изчистваме стария списък, за да не се повтарят редовете.
  listElement.innerHTML = "";

  for (const transaction of transactions) {
    if (currentFilter !== "all" && transaction.type !== currentFilter) {
    continue;
}
    // Създаваме нов ред и неговите части.
    const item = document.createElement("li");
    const info = document.createElement("div");
    const description = document.createElement("p");
    const category = document.createElement("p");
    const deleteButton = document.createElement("button");
    const date = document.createElement("p");
    const amount = document.createElement("p");

    // Слагаме им класове, за да получат дизайна от style.css.
    item.className = "item";
    info.className = "item-info";
    date.className = "item-date";
    category.className = "item-category";

const categoryNames = {
  food: "Храна",
  transport: "Транспорт",
  bills: "Сметки",
  salary: "Заплата",
  other: "Други"
};

category.textContent =
  categoryNames[transaction.category] || transaction.category || "Други";

    amount.className = "item-amount " + transaction.type;
    deleteButton.className = "delete-button";
    deleteButton.textContent = "Изтрий";
deleteButton.addEventListener("click", function () {
  transactionToDelete = transaction;
  deleteModal.style.display = "flex";
});

    // Приходите са с плюс, а разходите с минус.
    let sign = "−";
    if (transaction.type === "income") {
      sign = "+";
    }

    // Попълваме текста.
    description.textContent = transaction.description;
    date.textContent = transaction.date;
    amount.textContent = sign + formatMoney(transaction.amount);

    // Сглобяваме реда и го слагаме в списъка.
    info.append(description, category, date);
    item.append(info, amount, deleteButton);
    listElement.append(item);
  }
}

// 6. ДОБАВЯ НОВА ТРАНЗАКЦИЯ
// type е "income" или "expense" според натиснатия бутон.
function addTransaction(type) {
  // trim() маха празните места в началото и края.
  const description = descriptionInput.value.trim();
  // Number() превръща текста в число, а Math.round го закръгля до стотинка.
  const enteredAmount =
  Math.round(Number(amountInput.value) * 100) / 100;

const amount =
  selectedCurrency === "USD"
    ? Math.round((enteredAmount / exchangeRate) * 100) / 100
    : enteredAmount;
const category = categoryInput.value;
  // Ако нещо липсва, показваме съобщение и спираме с return.
  if (description === "") {
    messageElement.textContent = "Напиши описание, например: Кафе.";
    descriptionInput.focus();
    return;
  }

  if (amount <= 0) {
    messageElement.textContent = "Напиши сума, по-голяма от 0.";
    amountInput.focus();
    return;
  }

  // Днешната дата, например 25 декември.
  const now = new Date();

const today = now.toLocaleDateString("bg-BG", {
  day: "numeric",
  month: "long"
});

const fullDate =
  now.getFullYear() + "-" +
  String(now.getMonth() + 1).padStart(2, "0") + "-" +
  String(now.getDate()).padStart(2, "0");
  // unshift слага новата транзакция най-отгоре в списъка.
  transactions.unshift({
  description: description,
  amount: amount,
  type: type,
  category: category,
  date: today,
dateISO: fullDate
});
  localStorage.setItem("myFinanceTransactions", JSON.stringify(transactions));

  // Изчистваме формата и обновяваме екрана.
  messageElement.textContent = "";
  formElement.reset();
  showTotals();
  showTransactions();
  showStatistics();
}


// 7. КАКВО СТАВА ПРИ НАТИСКАНЕ НА БУТОНИТЕ 
addIncomeButton.addEventListener("click", function () {
  addTransaction("income");
});

addExpenseButton.addEventListener("click", function () {
  addTransaction("expense");
});

// 8. ПЪРВО ПОКАЗВАНЕ ПРИ ОТВАРЯНЕ НА СТРАНИЦАТА
showTotals();
showTransactions();
showStatistics();

// Потвърждаваме изтриването
confirmDeleteButton.addEventListener("click", function () {
  if (transactionToDelete === null) {
    return;
  }

  const transactionIndex = transactions.indexOf(transactionToDelete);

  if (transactionIndex !== -1) {
    transactions.splice(transactionIndex, 1);
    localStorage.setItem("myFinanceTransactions", JSON.stringify(transactions));
  }

  transactionToDelete = null;
  deleteModal.style.display = "none";

  showTotals();
  showTransactions();
  showStatistics();
});

// Отказваме изтриването
cancelDeleteButton.addEventListener("click", function () {
  transactionToDelete = null;
  deleteModal.style.display = "none";
});
// Управление на бутоните за филтриране.
filterButtons.forEach(function (button) {
  button.addEventListener("click", function () {
    currentFilter = button.dataset.filter;

    filterButtons.forEach(function (filterButton) {
      filterButton.classList.remove("active");
    });

    button.classList.add("active");

    showTransactions();
  });
});
// Запазваме началния баланс.
saveStartingBalanceButton.addEventListener("click", function () {
  const enteredBalance = Number(startingBalanceInput.value);

const newBalance =
  selectedCurrency === "USD"
    ? enteredBalance / exchangeRate
    : enteredBalance;

  if (startingBalanceInput.value === "" || !Number.isFinite(newBalance) || newBalance < 0) {
    alert("Моля, въведи валидна сума.");
    return;
  }

  let income = 0;
let expense = 0;

transactions.forEach(function (transaction) {
  if (transaction.type === "income") {
    income += transaction.amount;
  } else {
    expense += transaction.amount;
  }
});

startingBalance = newBalance - income + expense;

  localStorage.setItem("myFinanceStartingBalance", startingBalance);

  showTotals();
  showStatistics();

 startingBalanceInput.value =
  selectedCurrency === "USD"
    ? (startingBalance * exchangeRate).toFixed(2)
    : startingBalance.toFixed(2);
});
// Превключване между страниците
const menuButtons = document.querySelectorAll(".menu-button");
const pageSections = document.querySelectorAll(".page-section");

menuButtons.forEach(function (button) {
  button.addEventListener("click", function () {
    const selectedPage = button.dataset.page;

    pageSections.forEach(function (page) {
      page.classList.remove("active");
    });

    menuButtons.forEach(function (menuButton) {
      menuButton.classList.remove("active");
    });

    document.getElementById("page-" + selectedPage).classList.add("active");

    button.classList.add("active");
  });
});
// ==================================
// УПРАВЛЕНИЕ НА ВИРТУАЛНИТЕ КАРТИ
// ==================================

// Зареждаме запазените карти от браузъра.
const savedCards = localStorage.getItem("myFinanceCards");

const cards = savedCards ? JSON.parse(savedCards) : [];

// Намираме елементите от HTML.
const cardForm = document.getElementById("card-form");
const cardNameInput = document.getElementById("card-name");
const cardBalanceInput = document.getElementById("card-balance");
const cardColorInput = document.getElementById("card-color");
const cardsList = document.getElementById("cards-list");

// Показваме всички карти и общата им сума.

function showCards() {
  cardsList.innerHTML = "";

  let total = 0;

  cards.forEach(function (card) {
    total += card.balance;

    const cardElement = document.createElement("div");
    cardElement.className = "virtual-card " + card.color;

    const name = document.createElement("h3");
    name.textContent = card.name;

    const balance = document.createElement("p");
    balance.className = "card-money";
    balance.textContent = formatMoney(card.balance);

    // Бутон за редактиране.
    const editButton = document.createElement("button");
    editButton.type = "button";
    editButton.textContent = "Редактирай";

    editButton.addEventListener("click", function () {
      cardToEdit = card;
      editCardNameInput.value = card.name;
      editCardBalanceInput.value =
  selectedCurrency === "USD"
    ? (card.balance * exchangeRate).toFixed(2)
    : card.balance.toFixed(2);
      editCardModal.style.display = "flex";
    });

    // Бутон за изтриване.
    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "remove-card";
    deleteButton.textContent = "Изтрий";

    deleteButton.addEventListener("click", function () {
      cardToDelete = card;
      deleteCardModal.style.display = "flex";
    });

    cardElement.append(name, balance, editButton, deleteButton);
    cardsList.appendChild(cardElement);
  });

  // Показваме общата сума на картите.
  const cardsTotalElement = document.getElementById("cards-total");
  cardsTotalElement.textContent = formatMoney(total);
}

// Добавяме нова карта.
cardForm.addEventListener("submit", function (event) {
  event.preventDefault();

  const name = cardNameInput.value.trim();
  const enteredBalance = Number(cardBalanceInput.value);

const balance =
  selectedCurrency === "USD"
    ? enteredBalance / exchangeRate
    : enteredBalance;
  const color = cardColorInput.value;

  if (
    name === "" ||
    cardBalanceInput.value === "" ||
    !Number.isFinite(balance) ||
    balance < 0
  ) {
    alert("Моля, въведи правилно име и сума.");
    return;
  }

  cards.push({
    name: name,
    balance: balance,
    color: color
  });

  localStorage.setItem("myFinanceCards", JSON.stringify(cards));

  cardForm.reset();
  showCards();
});

// Зареждаме картите при отваряне на приложението.
showCards();

const deleteCardModal = document.getElementById("delete-card-modal");
const confirmCardDeleteButton = document.getElementById("confirm-card-delete");
const cancelCardDeleteButton = document.getElementById("cancel-card-delete");

let cardToDelete = null;
// Елементи на прозореца за редактиране
const editCardModal = document.getElementById("edit-card-modal");
const editCardNameInput = document.getElementById("edit-card-name");
const editCardBalanceInput = document.getElementById("edit-card-balance");
const saveCardEditButton = document.getElementById("save-card-edit");
const cancelCardEditButton = document.getElementById("cancel-card-edit");

// Тук пазим картата, която редактираме.
let cardToEdit = null;
// Потвърждение за изтриване
confirmCardDeleteButton.addEventListener("click", function () {
  if (cardToDelete === null) return;

  const cardIndex = cards.indexOf(cardToDelete);

  if (cardIndex !== -1) {
    cards.splice(cardIndex, 1);
    localStorage.setItem("myFinanceCards", JSON.stringify(cards));
  }

  cardToDelete = null;
  deleteCardModal.style.display = "none";

  showCards();
});

// Отказ от изтриване
cancelCardDeleteButton.addEventListener("click", function () {
  cardToDelete = null;
  deleteCardModal.style.display = "none";
});
// Запазване на промените
saveCardEditButton.addEventListener("click", function () {
  if (cardToEdit === null) return;

  const newName = editCardNameInput.value.trim();
  const newBalanceText = editCardBalanceInput.value;
  const enteredBalance = Number(newBalanceText);

const newBalance =
  selectedCurrency === "USD"
    ? enteredBalance / exchangeRate
    : enteredBalance;
  if (
    newName === "" ||
    newBalanceText.trim() === "" ||
    !Number.isFinite(newBalance) ||
    newBalance < 0
  ) {
    alert("Моля, въведи правилно име и баланс.");
    return;
  }

  cardToEdit.name = newName;
  cardToEdit.balance = newBalance;

  localStorage.setItem("myFinanceCards", JSON.stringify(cards));

  cardToEdit = null;
  editCardModal.style.display = "none";

  showCards();
});

// Отказ от редактиране
cancelCardEditButton.addEventListener("click", function () {
  cardToEdit = null;
  editCardModal.style.display = "none";
});

// ==================================
// СТАТИСТИКА
// ==================================


// Избран период за статистиката.


function showStatistics() {
  const now = new Date();

  const today = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate()
  );

  // Филтрираме транзакциите според избрания период.
  const filteredTransactions = transactions.filter(function (transaction) {
    if (selectedPeriod === "all") return true;

    if (!transaction.dateISO) return false;

    const parts = transaction.dateISO.split("-");
    const transactionDate = new Date(
      Number(parts[0]),
      Number(parts[1]) - 1,
      Number(parts[2])
    );

    if (selectedPeriod === "week") {
      const firstDay = new Date(today);
      firstDay.setDate(today.getDate() - 6);

      return transactionDate >= firstDay && transactionDate <= today;
    }

    if (selectedPeriod === "month") {
      return (
        transactionDate.getFullYear() === now.getFullYear() &&
        transactionDate.getMonth() === now.getMonth()
      );
    }

    if (selectedPeriod === "year") {
      return transactionDate.getFullYear() === now.getFullYear();
    }

    return true;
  });

  let income = 0;
  let expense = 0;
  const categoryTotals = {};

  // Изчисляваме приходите и разходите за периода.
  filteredTransactions.forEach(function (transaction) {
    if (transaction.type === "income") {
      income += transaction.amount;
    } else {
      expense += transaction.amount;

      const category = transaction.category || "other";

      categoryTotals[category] =
        (categoryTotals[category] || 0) + transaction.amount;
    }
  });

  // Показваме приходите и разходите за избрания период.
  document.getElementById("stats-income").textContent =
    formatMoney(income);

  document.getElementById("stats-expense").textContent =
    formatMoney(expense);

  // Текущият баланс включва всички транзакции.
  let allIncome = 0;
  let allExpense = 0;

  transactions.forEach(function (transaction) {
    if (transaction.type === "income") {
      allIncome += transaction.amount;
    } else {
      allExpense += transaction.amount;
    }
  });

  document.getElementById("stats-balance").textContent =
    formatMoney(startingBalance + allIncome - allExpense);

  // Показваме сумите до графиките.
  document.getElementById("income-chart-value").textContent =
    formatMoney(income);

  document.getElementById("expense-chart-value").textContent =
    formatMoney(expense);

  // Определяме ширината на графиките.
  const maximum = Math.max(income, expense, 1);

  document.getElementById("income-bar").style.width =
    (income / maximum * 100) + "%";

  document.getElementById("expense-bar").style.width =
    (expense / maximum * 100) + "%";

  // Превеждаме имената на категориите.
  const categoryNames = {
    food: "Храна",
    transport: "Транспорт",
    bills: "Сметки",
    salary: "Заплата",
    other: "Други"
  };

  // Показваме разходите по категории.
  const categoryStats = document.getElementById("category-stats");
  categoryStats.innerHTML = "";

  for (const category in categoryTotals) {
    const row = document.createElement("p");

    const translatedCategory = categoryNames[category] || category;

    row.textContent =
      translatedCategory + ": " + formatMoney(categoryTotals[category]);

    categoryStats.appendChild(row);
  }

  if (Object.keys(categoryTotals).length === 0) {
    categoryStats.textContent = "Няма разходи за избрания период.";
  }
}

// Управление на бутоните за период.
const periodButtons = document.querySelectorAll(".period-button");

periodButtons.forEach(function (button) {
  button.addEventListener("click", function () {
    selectedPeriod = button.dataset.period;

    periodButtons.forEach(function (periodButton) {
      periodButton.classList.remove("active");
    });

    button.classList.add("active");

    showStatistics();
  });
});

// Показваме статистиката при отваряне.
showStatistics(); 
// ==================================
// НАСТРОЙКИ – СМЯНА НА ТЕМАТА
// ==================================

const themeButtons = document.querySelectorAll(".theme-button");
const themeMessage = document.getElementById("theme-message");

function applyTheme(theme) {
  document.body.dataset.theme = theme;

  localStorage.setItem("myFinanceTheme", theme);

  themeButtons.forEach(function (button) {
    button.classList.toggle(
      "active",
      button.dataset.theme === theme
    );
  });
}

// Зареждане на запазената тема
const savedTheme = localStorage.getItem("myFinanceTheme") || "light";
applyTheme(savedTheme);

// Смяна при натискане на бутон
themeButtons.forEach(function (button) {
  button.addEventListener("click", function () {
    const selectedTheme = button.dataset.theme;

    applyTheme(selectedTheme);

    themeMessage.textContent =
      selectedTheme === "dark"
        ? "Тъмната тема е активирана."
        : "Светлата тема е активирана.";
  });
}); 
// ==================================
// ИЗБОР НА ВАЛУТА
// ==================================

const currencyButtons = document.querySelectorAll(".currency-button");
const currencyMessage = document.getElementById("currency-message");

function applyCurrency(currency) {
  selectedCurrency = currency;
  localStorage.setItem("myFinanceCurrency", currency);

  currencyButtons.forEach(function (button) {
    button.classList.toggle(
      "active",
      button.dataset.currency === currency
    );
  });

  showTotals();
  showTransactions();
  showStatistics();
  showCards();

  startingBalanceInput.value =
    currency === "USD"
      ? (startingBalance * exchangeRate).toFixed(2)
      : startingBalance.toFixed(2);
}

applyCurrency(selectedCurrency);

currencyButtons.forEach(function (button) {
  button.addEventListener("click", function () {
    const currency = button.dataset.currency;

    applyCurrency(currency);

    currencyMessage.textContent =
      currency === "USD"
        ? "Доларът е активиран."
        : "Еврото е активирано.";
  });
});
// ==================================
// ПРОФИЛ НА ПОТРЕБИТЕЛЯ
// ==================================

const profileName = document.getElementById("profile-name");
const profileAvatar = document.getElementById("profile-avatar");
const editProfileButton = document.getElementById("edit-profile-button");

const profileModal = document.getElementById("profile-modal");
const profileNameInput = document.getElementById("profile-name-input");
const saveProfileButton = document.getElementById("save-profile");
const cancelProfileButton = document.getElementById("cancel-profile");
const profileMessage = document.getElementById("profile-message");

let savedProfileName =
  localStorage.getItem("myFinanceProfileName") || "";

function updateProfile() {
  profileName.textContent = savedProfileName || "Моят профил";
  profileAvatar.textContent = savedProfileName
    ? savedProfileName.charAt(0).toUpperCase()
    : "?";
}

updateProfile();

editProfileButton.addEventListener("click", function () {
  profileNameInput.value = savedProfileName;
  profileMessage.textContent = "";
  profileModal.style.display = "flex";
});

saveProfileButton.addEventListener("click", function () {
  const cleanName = profileNameInput.value.trim();

  if (cleanName === "") {
    profileMessage.textContent = "Моля, въведи име.";
    return;
  }

  savedProfileName = cleanName;
  localStorage.setItem("myFinanceProfileName", savedProfileName);

  updateProfile();
  profileModal.style.display = "none";
});
 cancelProfileButton.addEventListener("click", function () {
  profileModal.style.display = "none";
});