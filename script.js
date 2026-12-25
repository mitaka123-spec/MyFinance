// 1. ПРИМЕРНИ ДАННИ
// Всяка транзакция има описание, сума, вид и дата.
// Вид "income" означава приход, а "expense" означава разход.
const savedTransactions = localStorage.getItem("myFinanceTransactions");
const transactions = savedTransactions
  ? JSON.parse(savedTransactions)
  : [
      { description: "Храна от магазина", amount: 64.3, type: "expense", date: "23 декември" },
      { description: "Продажба на стар телефон", amount: 120, type: "income", date: "21 декември" },
      { description: "Интернет", amount: 15.5, type: "expense", date: "18 декември" },
      { description: "Наем", amount: 400, type: "expense", date: "15 декември" },
      { description: "Заплата", amount: 1500, type: "income", date: "10 декември" }
    ];

// 2. ЕЛЕМЕНТИ ОТ СТРАНИЦАТА
// Намираме ги по тяхното id от index.html.
const balanceElement = document.getElementById("balance");
const incomeElement = document.getElementById("income");
const expenseElement = document.getElementById("expense");
const listElement = document.getElementById("list");
const formElement = document.getElementById("form");
const descriptionInput = document.getElementById("description");
const amountInput = document.getElementById("amount");
const categoryInput = document.getElementById("category");
const messageElement = document.getElementById("message");
const addIncomeButton = document.getElementById("add-income");
const addExpenseButton = document.getElementById("add-expense");
const deleteModal = document.getElementById("delete-modal");
const confirmDeleteButton = document.getElementById("confirm-delete");
const cancelDeleteButton = document.getElementById("cancel-delete");

let transactionToDelete = null;
// 3. ПРЕВРЪЩА ЧИСЛО В СУМА В ЕВРО, например 64.3 в 64,30 €
function formatMoney(number) {
  return number.toLocaleString("bg-BG", {
    style: "currency",
    currency: "EUR",
    useGrouping: "always",
    signDisplay: "negative"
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

  balanceElement.textContent = formatMoney(income - expense);
  incomeElement.textContent = formatMoney(income);
  expenseElement.textContent = formatMoney(expense);
}

// 5. ПОКАЗВА СПИСЪКА С ТРАНЗАКЦИИ
function showTransactions() {
  // Изчистваме стария списък, за да не се повтарят редовете.
  listElement.innerHTML = "";

  for (const transaction of transactions) {
    // Създаваме нов ред и неговите части.
    const item = document.createElement("li");
    const info = document.createElement("div");
    const description = document.createElement("p");
    const deleteButton = document.createElement("button");
    const date = document.createElement("p");
    const amount = document.createElement("p");

    // Слагаме им класове, за да получат дизайна от style.css.
    item.className = "item";
    info.className = "item-info";
    date.className = "item-date";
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
    info.append(description, date);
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
  const amount = Math.round(Number(amountInput.value) * 100) / 100;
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
  const today = new Date().toLocaleDateString("bg-BG", {
    day: "numeric",
    month: "long"
  });

  // unshift слага новата транзакция най-отгоре в списъка.
  transactions.unshift({
  description: description,
  amount: amount,
  type: type,
  category: category,
  date: today
});
  localStorage.setItem("myFinanceTransactions", JSON.stringify(transactions));

  // Изчистваме формата и обновяваме екрана.
  messageElement.textContent = "";
  formElement.reset();
  showTotals();
  showTransactions();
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
});

// Отказваме изтриването
cancelDeleteButton.addEventListener("click", function () {
  transactionToDelete = null;
  deleteModal.style.display = "none";
});