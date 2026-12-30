const STORAGE_KEY = "pennywise.expenses.v1";
const CATEGORIES = ["Food", "Transport", "Shopping", "Bills", "Health", "Other"];
const CATEGORY_MARKS = {
  Food: "FO", Transport: "TR", Shopping: "SH",
  Bills: "BI", Health: "HE", Other: "OT"
};
const currency = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  minimumFractionDigits: 2
});
const elements = {
  total: document.querySelector("#total-amount"),
  count: document.querySelector("#expense-count"),
  categories: document.querySelector("#category-list"),
  list: document.querySelector("#expense-list"),
  status: document.querySelector("#status-message"),
  form: document.querySelector("#expense-form"),
  formTitle: document.querySelector("#form-title"),
  id: document.querySelector("#expense-id"),
  title: document.querySelector("#title"),
  amount: document.querySelector("#amount"),
  category: document.querySelector("#category"),
  date: document.querySelector("#date"),
  description: document.querySelector("#description")
};

let expenses = readExpenses();

function readExpenses() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    if (!Array.isArray(saved)) throw new Error("Stored expenses are not a list.");
    return saved.filter((expense) =>
      expense && typeof expense.id === "string" &&
      typeof expense.title === "string" &&
      Number.isSafeInteger(expense.amountPaise) &&
      CATEGORIES.includes(expense.category) &&
      typeof expense.date === "string"
    );
  } catch (error) {
    showStatus("Saved expenses could not be read. Browser storage may be unavailable.");
    return [];
  }
}

function persistExpenses() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses));
    showStatus("");
    return true;
  } catch (error) {
    showStatus("Your browser could not save this change. Check available storage and try again.");
    return false;
  }
}

function showStatus(message) {
  elements.status.textContent = message;
}

function render() {
  const totalPaise = expenses.reduce((sum, expense) => sum + expense.amountPaise, 0);
  elements.total.textContent = currency.format(totalPaise / 100);
  elements.count.textContent = `Across ${expenses.length} ${expenses.length === 1 ? "expense" : "expenses"}`;

  const totals = new Map();
  for (const expense of expenses) {
    totals.set(expense.category, (totals.get(expense.category) || 0) + expense.amountPaise);
  }
  const sortedCategories = [...totals.entries()].sort((a, b) => b[1] - a[1]);
  elements.categories.replaceChildren();
  if (sortedCategories.length === 0) {
    const empty = document.createElement("p");
    empty.className = "empty-categories";
    empty.textContent = "Your categories will show up here.";
    elements.categories.append(empty);
  } else {
    const maxTotal = sortedCategories[0][1];
    for (const [category, amountPaise] of sortedCategories) {
      const row = document.createElement("div");
      row.className = "category-row";
      const name = document.createElement("span");
      name.textContent = category;
      const track = document.createElement("span");
      track.className = "category-track";
      const fill = document.createElement("span");
      fill.className = "category-fill";
      fill.style.display = "block";
      fill.style.width = `${Math.max(8, (amountPaise / maxTotal) * 100)}%`;
      track.append(fill);
      const amount = document.createElement("span");
      amount.className = "category-amount";
      amount.textContent = currency.format(amountPaise / 100);
      row.append(name, track, amount);
      elements.categories.append(row);
    }
  }

  elements.list.replaceChildren();
  const sortedExpenses = [...expenses].sort((a, b) =>
    b.date.localeCompare(a.date) || b.id.localeCompare(a.id)
  );
  if (sortedExpenses.length === 0) {
    const empty = document.createElement("div");
    empty.className = "empty-state";
    const title = document.createElement("strong");
    title.textContent = "Nothing spent just yet.";
    const hint = document.createElement("p");
    hint.textContent = "Add your first expense and start your spending story.";
    empty.append(title, hint);
    elements.list.append(empty);
    return;
  }

  for (const expense of sortedExpenses) {
    const item = document.createElement("article");
    item.className = "expense-item";
    const icon = document.createElement("span");
    icon.className = "expense-icon";
    icon.textContent = CATEGORY_MARKS[expense.category];
    const main = document.createElement("div");
    main.className = "expense-main";
    const title = document.createElement("p");
    title.className = "expense-title";
    title.textContent = expense.title;
    const meta = document.createElement("p");
    meta.className = "expense-meta";
    const date = new Date(`${expense.date}T00:00:00`);
    const dateText = Number.isNaN(date.getTime())
      ? expense.date
      : new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric" }).format(date);
    meta.textContent = [expense.category, dateText, expense.description].filter(Boolean).join(" · ");
    main.append(title, meta);

    const side = document.createElement("div");
    side.className = "expense-side";
    const amount = document.createElement("span");
    amount.className = "expense-amount";
    amount.textContent = currency.format(expense.amountPaise / 100);
    const actions = document.createElement("div");
    actions.className = "row-actions";
    const edit = document.createElement("button");
    edit.type = "button";
    edit.textContent = "Edit";
    edit.setAttribute("aria-label", `Edit ${expense.title}`);
    edit.addEventListener("click", () => openEditor(expense));
    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "delete-action";
    remove.textContent = "Delete";
    remove.setAttribute("aria-label", `Delete ${expense.title}`);
    remove.addEventListener("click", () => deleteExpense(expense.id));
    actions.append(edit, remove);
    side.append(amount, actions);
    item.append(icon, main, side);
    elements.list.append(item);
  }
}

function openEditor(expense = null) {
  elements.form.reset();
  elements.id.value = expense?.id || "";
  elements.formTitle.textContent = expense ? "Edit expense" : "Add an expense";
  elements.title.value = expense?.title || "";
  elements.amount.value = expense ? (expense.amountPaise / 100).toFixed(2) : "";
  elements.category.value = expense?.category || CATEGORIES[0];
  elements.date.value = expense?.date || localDateInputValue();
  elements.description.value = expense?.description || "";
  elements.form.hidden = false;
  showStatus("");
  elements.title.focus();
}

function closeEditor() {
  elements.form.hidden = true;
  elements.form.reset();
}

function localDateInputValue() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

function deleteExpense(id) {
  const nextExpenses = expenses.filter((expense) => expense.id !== id);
  const previous = expenses;
  expenses = nextExpenses;
  if (persistExpenses()) render();
  else expenses = previous;
}

document.querySelector("#open-form").addEventListener("click", () => openEditor());
document.querySelector("#cancel-form").addEventListener("click", closeEditor);
document.querySelector("#cancel-form-secondary").addEventListener("click", closeEditor);

elements.form.addEventListener("submit", (event) => {
  event.preventDefault();
  const title = elements.title.value.trim();
  const amountText = elements.amount.value.trim();
  const amountParts = amountText.match(/^(\d+)(?:\.(\d{1,2}))?$/);
  const amountPaise = amountParts
    ? Number(amountParts[1]) * 100 + Number((amountParts[2] || "").padEnd(2, "0"))
    : NaN;
  const category = elements.category.value;
  const date = elements.date.value;
  if (!title) {
    showStatus("Enter an expense title.");
    elements.title.focus();
    return;
  }
  if (!Number.isSafeInteger(amountPaise) || amountPaise <= 0) {
    showStatus("Enter an amount greater than ₹0, with up to 2 decimal places.");
    elements.amount.focus();
    return;
  }
  if (!CATEGORIES.includes(category) || !date || Number.isNaN(Date.parse(`${date}T00:00:00`))) {
    showStatus("Choose a valid category and date.");
    return;
  }

  const id = elements.id.value;
  const previous = expenses;
  const record = {
    id: id || (globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random()}`),
    title,
    amountPaise,
    category,
    date,
    description: elements.description.value.trim()
  };
  expenses = id
    ? expenses.map((expense) => expense.id === id ? record : expense)
    : [...expenses, record];
  if (persistExpenses()) {
    closeEditor();
    render();
  } else {
    expenses = previous;
  }
});

render();
