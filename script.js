import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import {
  getDatabase,
  ref,
  push,
  onValue,
  set,
  update,
  remove,
  get,
  child,
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-database.js";
import {
  getAuth,
  signInWithEmailAndPassword,
  onAuthStateChanged,
  signOut,
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";

// 1. CONFIG
const firebaseConfig = {
  apiKey: "AIzaSyCxgj02PigOY6yRoDhm8R4ingZ0_1m1lMo",
  authDomain: "splitapp-5ce4e.firebaseapp.com",
  databaseURL:
    "https://splitapp-5ce4e-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "splitapp-5ce4e",
  storageBucket: "splitapp-5ce4e.firebasestorage.app",
  messagingSenderId: "893979383472",
  appId: "1:893979383472:web:dabf103f5808c0a5accd75",
};

const app = initializeApp(firebaseConfig);
const db = getDatabase(app);
const auth = getAuth(app);

// --- SERVICE WORKER ---
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("sw.js").catch((e) => {
      console.error("SW registration failed:", e);
    });
  });
}

// State
let currentExpenseId = null;
let expensesRef = null;
let unsubscribeExpenses = null;
let sessionExpensesData = {};

// Icons Map
// Icons Map
const categoryIcons = {
  food: '<i class="fa-solid fa-utensils"></i>',
  cleaning: '<i class="fa-solid fa-broom"></i>',
  medicine: '<i class="fa-solid fa-pills"></i>',
  amnets: '<i class="fa-solid fa-house"></i>',
  other: '<i class="fa-solid fa-bolt"></i>',
  plastic_meta: '<i class="fa-solid fa-bag-shopping"></i>',
  tax_meta: '<i class="fa-solid fa-receipt"></i>',
};

// --- TRANSLATIONS (I18N) ---
const translations = {
  id: {
    appTitle: "Patungan App",
    myExpensesTitle: "Data Pengeluaran",
    btnCreateExpense: "+ Baru",
    namePlaceholder: "Nama (Contoh: Budi)",
    descPlaceholder: "Keterangan tambahan",
    amountPlaceholder: "Nominal (Contoh: 20000)",
    btnAdd: "Tambah Pengeluaran",
    transactionList: "Daftar Transaksi",
    catBreakdownTitle: "Rekap Kategori",
    balanceSummary: "Rekap Saldo",
    btnReset: "Reset Data Pengeluaran Ini",
    modalTitle: "Konfirmasi Hapus",
    modalDesc: "Ketik 'RESET' untuk menghapus data di pengeluaran ini.",
    modalEditTitle: "Edit Transaksi",
    modalDeleteItemTitle: "Hapus Transaksi",
    modalDeleteItemDesc: "Apakah anda yakin ingin menghapus transaksi ini?",
    btnCancel: "Batal",
    btnConfirm: "Hapus",
    btnSave: "Simpan",
    btnCreate: "Buat",
    emptyList: "Belum ada transaksi.",
    emptyBalance: "Belum ada saldo.",
    txtTotal: "Total Grup",
    txtAvg: "Beban/orang",
    txtReceive: "Terima",
    txtPay: "Bayar",
    txtSettled: "Lunas",
    alertIncomplete: "Nama dan Jumlah harus diisi!",
    alertResetSuccess: "Data berhasil direset.",
    alertWrongCode: "Kode konfirmasi salah!",
    btnEditText: "Edit",
    btnDelText: "Hapus",
    settlementTitle: "Cara Bayar:",
    btnExport: "Simpan sebagai Gambar",
    planPays: "bayar ke",
    catFood: "Makanan",
    catCleaning: "Pembersihan",
    catMedicine: "Obat",
    catAmnets: "Amnets",
    catOther: "Lainnya",
    modalExpenseTitle: "Buat Pengeluaran Baru",
    expenseNamePlaceholder: "Nama Pengeluaran (Contoh: Liburan Bali)",
    expenseDefaultName: "Pengeluaran Utama",
    alertExpenseCreated: "Pengeluaran berhasil dibuat!",
    modalDeleteExpenseTitle: "Hapus Pengeluaran",
    modalDeleteExpenseDesc: "Hapus pengeluaran ini beserta semua datanya?",
    loadingExpenses: "Memuat pengeluaran...",
    modalDeleteExpenseDesc: "Hapus pengeluaran ini beserta semua datanya?",
    loadingExpenses: "Memuat pengeluaran...",
    noExpenses: "Belum ada pengeluaran. Buat baru!",
    grandTotalLabel: "Total Semua Pengeluaran",
    bagLabel: "Tas/Plastik",
    taxLabel: "Pajak",
    plastic_meta: "Tas/Plastik",
    tax_meta: "Pajak",
    alertSaved: "Data berhasil disimpan!",
    totalLabel: "Total",
    settlementPaid: "Selesai",
    settlementPending: "Belum",
    settlementMarkPaid: "Selesai",
    settlementMarkPending: "Batal",
    settlementProgressLabel: "Bayar",
    settlementAllPaid: "Lunas",
    settlementNone: "Tidak perlu bayar",
    loginTitle: "Masuk",
    loginUserPlaceholder: "Nama pengguna",
    loginPassPlaceholder: "Kata sandi",
    loginBtn: "Masuk",
    loginError: "Nama pengguna atau kata sandi salah.",
    logoutBtn: "Keluar",
  },
  en: {
    appTitle: "Split Bill App",
    myExpensesTitle: "Expense Data",
    btnCreateExpense: "+ New",
    namePlaceholder: "Name (Ex: John)",
    descPlaceholder: "Additional description",
    amountPlaceholder: "Amount (Ex: 20000)",
    btnAdd: "Add Expense",
    transactionList: "Transaction List",
    catBreakdownTitle: "Category Breakdown",
    balanceSummary: "Balance Summary",
    btnReset: "Reset Expense Data",
    modalTitle: "Delete Confirmation",
    modalDesc: "Type 'RESET' to delete data in this expense group.",
    modalEditTitle: "Edit Transaction",
    modalDeleteItemTitle: "Delete Transaction",
    modalDeleteItemDesc: "Are you sure you want to delete this item?",
    btnCancel: "Cancel",
    btnConfirm: "Delete",
    btnSave: "Save",
    btnCreate: "Create",
    emptyList: "No transactions yet.",
    emptyBalance: "No balance data.",
    txtTotal: "Group Total",
    txtAvg: "Cost/person",
    txtReceive: "Receive",
    txtPay: "Pay",
    txtSettled: "Settled",
    alertIncomplete: "Name and Amount are required!",
    alertResetSuccess: "Data reset successfully.",
    alertWrongCode: "Wrong confirmation code!",
    btnEditText: "Edit",
    btnDelText: "Del",
    settlementTitle: "Settlement Plan:",
    btnExport: "Save as Image",
    planPays: "pays",
    catFood: "Food",
    catCleaning: "Cleaning",
    catMedicine: "Medicine",
    catAmnets: "Amnets",
    catOther: "Others",
    modalExpenseTitle: "Create New Expense Group",
    expenseNamePlaceholder: "Expense Name (Ex: Bali Trip)",
    expenseDefaultName: "Main Expense",
    alertExpenseCreated: "Expense created successfully!",
    modalDeleteExpenseTitle: "Delete Expense Group",
    modalDeleteExpenseDesc: "Delete this group and all its data?",
    loadingExpenses: "Loading expenses...",
    modalDeleteExpenseDesc: "Delete this group and all its data?",
    loadingExpenses: "Loading expenses...",
    noExpenses: "No expenses yet. Create one!",
    grandTotalLabel: "Grand Total (All Expenses)",
    bagLabel: "Bag Fee",
    taxLabel: "Tax",
    plastic_meta: "Bag Fee",
    tax_meta: "Tax",
    alertSaved: "Data saved successfully!",
    totalLabel: "Total",
    settlementPaid: "Done",
    settlementPending: "Pending",
    settlementMarkPaid: "Done",
    settlementMarkPending: "Undo",
    settlementProgressLabel: "Pay",
    settlementAllPaid: "Paid",
    settlementNone: "No pay",
    loginTitle: "Login",
    loginUserPlaceholder: "Username",
    loginPassPlaceholder: "Password",
    loginBtn: "Login",
    loginError: "Incorrect username or password.",
    logoutBtn: "Logout",
  },
  jp: {
    appTitle: "割り勘アプリ",
    myExpensesTitle: "支出データ",
    btnCreateExpense: "+ 新規",
    namePlaceholder: "名前 (例: 田中)",
    descPlaceholder: "補足説明",
    amountPlaceholder: "金額 (例: 20000)",
    btnAdd: "支出を追加",
    transactionList: "取引リスト",
    catBreakdownTitle: "カテゴリ別集計",
    balanceSummary: "残高サマリー",
    btnReset: "支出データをリセット",
    modalTitle: "削除確認",
    modalDesc:
      "このグループのデータを削除するには「RESET」と入力してください。",
    modalEditTitle: "取引を編集",
    modalDeleteItemTitle: "取引を削除",
    modalDeleteItemDesc: "この取引を削除してもよろしいですか？",
    btnCancel: "キャンセル",
    btnConfirm: "削除",
    btnSave: "保存",
    btnCreate: "作成",
    emptyList: "取引はまだありません。",
    emptyBalance: "残高データなし。",
    txtTotal: "グループ合計",
    txtAvg: "一人あたり",
    txtReceive: "受取る",
    txtPay: "支払う",
    txtSettled: "精算済み",
    alertIncomplete: "名前と金額は必須です！",
    alertResetSuccess: "データがリセットされました。",
    alertWrongCode: "確認コードが間違っています！",
    btnEditText: "編集",
    btnDelText: "削除",
    settlementTitle: "精算プラン:",
    btnExport: "画像として保存",
    planPays: "→", // Tanaka → Suzuki
    catFood: "食費",
    catCleaning: "掃除用品",
    catMedicine: "薬",
    catAmnets: "アメニティ",
    catOther: "その他",
    modalExpenseTitle: "新しい支出グループを作成",
    expenseNamePlaceholder: "支出名 (例: バリ旅行)",
    expenseDefaultName: "メイン支出",
    alertExpenseCreated: "支出グループが作成されました！",
    modalDeleteExpenseTitle: "支出グループ削除",
    modalDeleteExpenseDesc: "このグループと全てのデータを削除しますか？",
    loadingExpenses: "読み込み中...",
    modalDeleteExpenseDesc: "このグループと全てのデータを削除しますか？",
    loadingExpenses: "読み込み中...",
    noExpenses: "支出グループがありません。作成しましょう！",
    grandTotalLabel: "全支出合計",
    bagLabel: "レジ袋代",
    taxLabel: "税金",
    plastic_meta: "レジ袋代",
    tax_meta: "税金",
    alertSaved: "保存しました！",
    totalLabel: "合計",
    settlementPaid: "完了",
    settlementPending: "未",
    settlementMarkPaid: "完了",
    settlementMarkPending: "戻す",
    settlementProgressLabel: "支払",
    settlementAllPaid: "完了",
    settlementNone: "支払不要",
    loginTitle: "ログイン",
    loginUserPlaceholder: "ユーザーネーム",
    loginPassPlaceholder: "パスワード",
    loginBtn: "ログイン",
    loginError: "ユーザーネームまたはパスワードが違います。",
    logoutBtn: "ログアウト",
  },
};

let currentLang = "jp";

function setLanguage(lang) {
  if (!translations[lang]) lang = "jp"; // Fallback safety
  currentLang = lang;
  const t = translations[lang];

  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.getAttribute("data-i18n");
    if (t[key]) el.textContent = t[key];
  });
  document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
    const key = el.getAttribute("data-i18n-placeholder");
    if (t[key]) el.placeholder = t[key];
  });

  // Re-render components that depend on lang
  reRenderAllComponents();
  if (currentExpenseId && lastSnapshot) renderData(lastSnapshot);
  renderExpenseList();
  updateTriggerDisplays();

  // Update Flag Button (Text Only)
  const langLabels = { id: "ID", en: "EN", jp: "JP" };
  const btnTrigger = document.getElementById("btn-lang-trigger");
  if (btnTrigger)
    btnTrigger.textContent = langLabels[lang] || lang.toUpperCase();

  localStorage.setItem("splitAppLang", lang); // Save Preference
}

function reRenderAllComponents() {
  // 1. Re-render Grid content (to update names)
  // We can reuse the setup logic or just manually re-populate if we know the IDs
  // Since we have 'setupCategoryPicker', we can't easily recall it without re-adding listeners.
  // Better: Just clear and re-add items for known IDs.
  ["category-grid-add", "category-grid-edit"].forEach((gridId) => {
    const grid = document.getElementById(gridId);
    if (!grid) return;
    const inputId =
      gridId === "category-grid-add" ? "category-value" : "edit-category-value";
    const popupId =
      gridId === "category-grid-add"
        ? "popup-category-add"
        : "popup-category-edit";

    grid.innerHTML = "";
    Object.keys(categoryIcons).forEach((key) => {
      const item = document.createElement("div");
      item.className = "cat-item";
      item.innerHTML = `
                <span class="cat-icon">${categoryIcons[key]}</span>
                <span class="cat-name">${key.toUpperCase()}</span> 
            `;
      // Trans logic
      const t = translations[currentLang];
      const map = {
        food: t.catFood,
        cleaning: t.catCleaning,
        medicine: t.catMedicine,
        amnets: t.catAmnets,
        other: t.catOther,
      };
      const fullName = map[key] || key;
      const cleanName = fullName
        .replace(/[\u{1F600}-\u{1F6FF}|[\u{2600}-\u{26FF}]/gu, "")
        .trim();
      item.querySelector(".cat-name").textContent = cleanName || key;

      item.addEventListener("click", (e) => {
        e.stopPropagation();
        document.getElementById(inputId).value = key;
        updateTriggerDisplays();
        closeAllPopups();
      });
      grid.appendChild(item);
    });
  });
}

function updateTriggerDisplays() {
  const t = translations[currentLang];

  // Helper to update a pair (triggerId, valueId, type)
  const updateOne = (triggerId, valueId, type) => {
    const trigger = document.getElementById(triggerId);
    const valInput = document.getElementById(valueId);
    if (!trigger || !valInput) return;

    const val = valInput.value;

    if (type === "date") {
      if (!val) {
        trigger.textContent = new Date().toLocaleDateString();
        return;
      }
      const dateObj = new Date(parseInt(val));
      const dateStr = dateObj.toLocaleDateString(
        currentLang === "id"
          ? "id-ID"
          : currentLang === "jp"
            ? "ja-JP"
            : "en-US",
        { year: "numeric", month: "short", day: "numeric" },
      );
      trigger.textContent = dateStr;
    } else if (type === "cat") {
      // Map val to translation
      const map = {
        food: t.catFood,
        cleaning: t.catCleaning,
        medicine: t.catMedicine,
        amnets: t.catAmnets,
        other: t.catOther,
        plastic_meta: t.plastic_meta,
        tax_meta: t.tax_meta,
      };
      const icon = categoryIcons[val] || categoryIcons["food"];
      const label = map[val] || val || t.catFood;
      trigger.innerHTML = `${icon} ${label}`;

      // Conditional Desc for 'other'
      const containerId =
        triggerId === "category-trigger"
          ? "other-desc-container"
          : "other-edit-desc-container";
      const otherContainer = document.getElementById(containerId);
      if (otherContainer) {
        if (val === "other") otherContainer.classList.remove("hidden");
        else otherContainer.classList.add("hidden");
      }
    }
  };

  updateOne("date-trigger", "date-value", "date");
  updateOne("category-trigger", "category-value", "cat");
  updateOne("edit-date-trigger", "edit-date-value", "date");
  updateOne("edit-category-trigger", "edit-category-value", "cat");
}

let lastSnapshot = null;
let currentSettlementStatus = {};
let settlementsRef = null;
let unsubscribeSettlements = null;

// --- INITIALIZATION & NAVIGATION ---

const homeScreen = document.getElementById("home-screen");
const expenseScreen = document.getElementById("expense-screen");
const btnBack = document.getElementById("btn-back");
const expenseListContainer = document.getElementById("expense-list");
const expenseNameHeader = document.getElementById("current-expense-name");
const mainTitle = document.getElementById("main-title");

async function initApp() {
  // 1. Listen for Expense List (Firebase path remains 'events' to preserve data)
  const metaRef = ref(db, "events");
  onValue(metaRef, (snapshot) => {
    try {
      sessionExpensesData = snapshot.val() || {};
      renderExpenseList();
    } catch (err) {
      console.error("Render Error:", err);
      // alert("Data Error: " + err.message); // Optional
    }
  });

  // Check Migration
  const dbRoot = ref(db);
  const snapshot = await get(child(dbRoot, "expenses"));
  const eventsSnapshot = await get(child(dbRoot, "events"));

  if (snapshot.exists() && !eventsSnapshot.exists()) {
    console.log("Migrating legacy data...");
    const legacyData = snapshot.val();
    await set(ref(db, "events/default"), {
      name: "Legacy Data",
      expenses: legacyData,
      createdAt: Date.now(),
    });
    await set(ref(db, "expenses"), null);
  }
}

function renderExpenseList() {
  const t = translations[currentLang];
  expenseListContainer.innerHTML = "";

  const keys = Object.keys(sessionExpensesData).sort(
    (a, b) =>
      sessionExpensesData[b].createdAt - sessionExpensesData[a].createdAt,
  );

  if (keys.length === 0) {
    expenseListContainer.innerHTML = `<div style="text-align:center; color:#888; padding:20px;">${t.noExpenses}</div>`;
    document.getElementById("home-grand-total").textContent = ""; // Clear total if empty
    return;
  }

  let grandTotal = 0;

  keys.forEach((key) => {
    const expGroup = sessionExpensesData[key];
    const card = document.createElement("div");
    card.className = "expense-card";

    const dateStr = formatDate(expGroup.createdAt);

    // Calculate Total
    let totalVal = 0;
    if (expGroup.expenses) {
      totalVal = Object.values(expGroup.expenses).reduce(
        (sum, item) => sum + (item.jumlah || 0),
        0,
      );
    }
    grandTotal += totalVal;

    const settlementSummary = getSettlementStatusSummary(
      expGroup.expenses,
      expGroup.settlements,
    );
    const settlementClass =
      settlementSummary.total === 0
        ? "none"
        : settlementSummary.paid === settlementSummary.total
          ? "paid"
          : "pending";

    card.innerHTML = `
            <div class="expense-info">
                <h4>${expGroup.name}</h4>
                <div class="expense-total">${totalVal.toLocaleString()}</div>
                <p>Created: ${dateStr}</p>
            </div>
            <div class="expense-card-side">
                <div class="expense-payment-status ${settlementClass}">
                  ${formatSettlementSummary(settlementSummary, t)}
                </div>
                <button class="btn-delete-expense" title="Delete">${t.btnDelText}</button>
            </div>
        `;

    // Click Card -> Open Expense
    card.addEventListener("click", (e) => {
      if (!e.target.closest(".btn-delete-expense")) {
        openExpense(key, expGroup.name);
      }
    });

    // Click Trash -> Delete Expense
    card.querySelector(".btn-delete-expense").addEventListener("click", (e) => {
      e.stopPropagation();
      openDeleteExpenseModal(key);
    });

    expenseListContainer.appendChild(card);
  });

  // Render Grand Total
  const gtContainer = document.getElementById("home-grand-total");
  if (gtContainer) {
    gtContainer.textContent = `${t.grandTotalLabel}: ${grandTotal.toLocaleString()}`;
  }
}

function openExpense(id, name) {
  currentExpenseId = id;
  expenseNameHeader.textContent = name;

  // Switch Screen
  homeScreen.classList.add("hidden");
  expenseScreen.classList.remove("hidden");
  btnBack.classList.remove("hidden");
  mainTitle.classList.add("hide-title");

  // Connect DB
  if (unsubscribeExpenses) unsubscribeExpenses();
  if (unsubscribeSettlements) unsubscribeSettlements();

  expensesRef = ref(db, `events/${id}/expenses`);
  settlementsRef = ref(db, `events/${id}/settlements`);
  currentSettlementStatus = {};

  unsubscribeExpenses = onValue(expensesRef, (snapshot) => {
    const data = snapshot.val();
    lastSnapshot = data;
    renderData(data);
  });
  unsubscribeSettlements = onValue(settlementsRef, (snapshot) => {
    currentSettlementStatus = snapshot.val() || {};
    renderData(lastSnapshot);
  });

  // Restore Last Name
  const lastName = localStorage.getItem("splitAppLastName");
  if (lastName) document.getElementById("name").value = lastName;
}

function closeExpense() {
  currentExpenseId = null;
  lastSnapshot = null;
  currentSettlementStatus = {};
  settlementsRef = null;
  if (unsubscribeExpenses) {
    unsubscribeExpenses();
    unsubscribeExpenses = null;
  }
  if (unsubscribeSettlements) {
    unsubscribeSettlements();
    unsubscribeSettlements = null;
  }

  homeScreen.classList.remove("hidden");
  expenseScreen.classList.add("hidden");
  btnBack.classList.add("hidden");
  mainTitle.classList.remove("hide-title");
}

document.getElementById("btn-back").addEventListener("click", closeExpense);

function showToast() {
  const toast = document.getElementById("toast");
  toast.textContent = translations[currentLang].alertSaved;
  toast.classList.add("show");
  setTimeout(() => {
    toast.classList.remove("show");
  }, 2500);
}

// --- CORE EXPENSE LOGIC (Reused from previous) ---

// Helper: Title Case
function formatName(rawName) {
  return rawName
    .toLowerCase()
    .split(" ")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

// Helper: Format Date
function formatDate(timestamp) {
  if (!timestamp) return "";
  try {
    const d = new Date(timestamp);
    if (isNaN(d.getTime())) return "";
    return d.toLocaleDateString(
      currentLang === "id" ? "id-ID" : currentLang === "jp" ? "ja-JP" : "en-US",
      { day: "numeric", month: "short", year: "numeric" },
    );
  } catch (e) {
    return "";
  }
}

function getBalancesFromPersonTotals(personTotals, totalExpense) {
  const names = Object.keys(personTotals);
  const average = names.length > 0 ? totalExpense / names.length : 0;
  const balances = {};

  names.forEach((name) => {
    balances[name] = personTotals[name] - average;
  });

  return { names, average, balances };
}

function getBalancesFromExpenses(expenses = {}) {
  let totalExpense = 0;
  const personTotals = {};

  Object.values(expenses || {}).forEach((item) => {
    if (!item || !item.nama) return;
    const amount = item.jumlah || 0;
    totalExpense += amount;
    personTotals[item.nama] = (personTotals[item.nama] || 0) + amount;
  });

  return getBalancesFromPersonTotals(personTotals, totalExpense);
}

function hashString(value) {
  let hash = 0;
  for (let i = 0; i < value.length; i++) {
    hash = (hash << 5) - hash + value.charCodeAt(i);
    hash |= 0;
  }
  return (hash >>> 0).toString(36);
}

function makeSettlementKey(from, to, amount) {
  const roundedAmount = Math.round(amount);
  return `pay_${hashString(`${from}|${to}|${roundedAmount}`)}_${roundedAmount}`;
}

function buildSettlementPlan(balances) {
  const debtors = [];
  const creditors = [];

  for (const [name, amount] of Object.entries(balances || {})) {
    if (amount < -1) debtors.push({ name, amount });
    else if (amount > 1) creditors.push({ name, amount });
  }

  debtors.sort((a, b) => a.amount - b.amount);
  creditors.sort((a, b) => b.amount - a.amount);

  const plan = [];
  let i = 0;
  let j = 0;

  while (i < debtors.length && j < creditors.length) {
    const debtor = debtors[i];
    const creditor = creditors[j];
    const amount = Math.min(Math.abs(debtor.amount), creditor.amount);
    const roundedAmount = Math.round(amount);

    plan.push({
      key: makeSettlementKey(debtor.name, creditor.name, roundedAmount),
      from: debtor.name,
      to: creditor.name,
      amount: roundedAmount,
    });

    debtor.amount += amount;
    creditor.amount -= amount;
    if (Math.abs(debtor.amount) < 1) i++;
    if (creditor.amount < 1) j++;
  }

  return plan;
}

function getSettlementStatusSummary(expenses = {}, settlements = {}) {
  const { balances } = getBalancesFromExpenses(expenses);
  const plan = buildSettlementPlan(balances);
  const paid = plan.filter((item) => settlements?.[item.key]?.paid).length;

  return {
    paid,
    total: plan.length,
  };
}

function formatSettlementSummary(summary, t) {
  if (summary.total === 0) return t.settlementNone;
  if (summary.paid === summary.total) return t.settlementAllPaid;
  return `${t.settlementProgressLabel}: ${summary.paid}/${summary.total}`;
}

function simpanData() {
  const nameInput = document.getElementById("name").value;
  const dateVal = document.getElementById("date-value").value;
  const amount = parseFloat(document.getElementById("amount").value);
  const bagPrice = parseFloat(document.getElementById("bag-price").value) || 0;
  const taxPrice = parseFloat(document.getElementById("tax-price").value) || 0;
  const catVal = document.getElementById("category-value").value;

  // Get description if other
  let desc = "";
  if (catVal === "other") {
    const descEl = document.getElementById("category-other-desc");
    if (descEl) desc = descEl.value;
  }

  const t = translations[currentLang];

  if (nameInput && amount) {
    const cleanName = formatName(nameInput);
    localStorage.setItem("splitAppLastName", cleanName); // Save Last Name

    const timestamp = dateVal ? parseInt(dateVal) : Date.now();

    push(expensesRef, {
      nama: cleanName,
      keterangan: desc,
      jumlah: amount,
      kategori: catVal || "food",
      waktu: timestamp,
      plastik: bagPrice,
      pajak: taxPrice,
    });

    document.getElementById("amount").value = "";
    document.getElementById("bag-price").value = "";
    document.getElementById("tax-price").value = "";
    // Reset defaults
    document.getElementById("date-value").value = "";
    document.getElementById("category-value").value = "food";
    const descEl = document.getElementById("category-other-desc");
    if (descEl) descEl.value = "";

    updateTriggerDisplays();
    showToast();
  } else {
    alert(t.alertIncomplete);
  }
}
document.getElementById("btn-add").addEventListener("click", simpanData);

function renderData(val) {
  const listDiv = document.getElementById("transaction-list");
  const catDiv = document.getElementById("category-list");
  const balanceDiv = document.getElementById("balance-results");
  const settlementDiv = document.getElementById("settlement-plan");
  const t = translations[currentLang];

  if (!val) {
    listDiv.innerHTML = t.emptyList;
    catDiv.innerHTML = t.emptyList;
    balanceDiv.innerHTML = t.emptyBalance;
    settlementDiv.innerHTML = "";
    return;
  }

  let totalPengeluaran = 0;
  let totalPlastik = 0;
  let totalPajak = 0;
  let perOrang = {};
  let groupedData = {};
  let categoryTotals = {};

  Object.keys(val).forEach((key) => {
    const item = val[key];
    const cat = item.kategori || "food";
    const plastik = item.plastik || 0;
    const pajak = item.pajak || 0;

    const netAmount = item.jumlah - plastik - pajak;

    totalPengeluaran += item.jumlah;
    totalPlastik += plastik;
    totalPajak += pajak;

    // Per Orang
    perOrang[item.nama] = (perOrang[item.nama] || 0) + item.jumlah;

    // Grouped for list
    if (!groupedData[item.nama]) groupedData[item.nama] = [];
    groupedData[item.nama].push({ id: key, ...item });

    // Per Category (Net Amount)
    categoryTotals[cat] = (categoryTotals[cat] || 0) + netAmount;

    // Add separate overhead entries to breakdown data
    if (plastik > 0) {
      categoryTotals["plastic_meta"] =
        (categoryTotals["plastic_meta"] || 0) + plastik;
    }
    if (pajak > 0) {
      categoryTotals["tax_meta"] = (categoryTotals["tax_meta"] || 0) + pajak;
    }
  });

  // --- RENDER TRANSACTIONS ---
  listDiv.innerHTML = "";
  Object.keys(groupedData).forEach((nama) => {
    // Sort items within group by shopping date (newest first)
    const items = groupedData[nama].sort((a, b) => b.waktu - a.waktu);
    const userTotal = items.reduce((sum, i) => sum + i.jumlah, 0);
    const userDetails = document.createElement("details");
    userDetails.className = "user-group";
    const userSummary = document.createElement("summary");
    userSummary.classList.add("user-summary");
    userSummary.innerHTML = `<span>${nama}</span> <span>${userTotal.toLocaleString()}</span>`;
    const userListDiv = document.createElement("div");

    items.forEach((item) => {
      const card = document.createElement("div");
      card.className = "card";
      const icon = categoryIcons[item.kategori] || categoryIcons["food"];

      const netAmount = item.jumlah - (item.plastik || 0) - (item.pajak || 0);
      const bagVal = item.plastik || 0;
      const taxVal = item.pajak || 0;

      // Format:
      // Total: 1,000
      // Bag Fee: 5
      // Tax: 100
      let breakdownParts = [];
      breakdownParts.push(`${t.totalLabel}: ${item.jumlah.toLocaleString()}`);
      if (bagVal > 0)
        breakdownParts.push(`${t.bagLabel}: ${bagVal.toLocaleString()}`);
      if (taxVal > 0)
        breakdownParts.push(`${t.taxLabel}: ${taxVal.toLocaleString()}`);

      const breakdownLine = `<small style="display:block; color:#95a5a6; margin-top:4px; line-height:1.4;">${breakdownParts.join("<br>")}</small>`;

      card.innerHTML = `
            <div class="card-left">
                <div class="card-icon">${icon}</div>
                <div class="card-details">
                    <small class="card-date">${formatDate(item.waktu)}</small>
                    ${item.keterangan ? `<small class="card-desc" style="display:block; color:#7f8c8d; font-style:italic;">${item.keterangan}</small>` : ""}
                    <span class="card-amount">${netAmount.toLocaleString()}</span>
                    ${breakdownLine}
                </div>
            </div>
            <div class="card-actions">
                <button class="btn-action btn-edit-item" data-id="${item.id}">${t.btnEditText}</button>
                <button class="btn-action btn-delete-item" data-id="${item.id}">${t.btnDelText}</button>
            </div>
        `;
      card
        .querySelector(".btn-edit-item")
        .addEventListener("click", () => openEditModal(item));
      card
        .querySelector(".btn-delete-item")
        .addEventListener("click", () => openDeleteItemModal(item.id));
      userListDiv.appendChild(card);
    });
    userDetails.appendChild(userSummary);
    userDetails.appendChild(userListDiv);
    listDiv.appendChild(userDetails);
  });

  // --- RENDER CATEGORY BREAKDOWN ---
  catDiv.innerHTML = "";

  // Sort by Amount Desc
  const sortedCats = Object.keys(categoryTotals).sort(
    (a, b) => categoryTotals[b] - categoryTotals[a],
  );

  sortedCats.forEach((cat) => {
    const amount = categoryTotals[cat];
    if (amount <= 0) return; // Skip zero entries

    // Use existing meta icons from map
    const icon = categoryIcons[cat] || categoryIcons["other"];

    // Get translated name
    let catName = cat;
    if (cat === "plastic_meta") {
      catName = t.bagLabel;
    } else if (cat === "tax_meta") {
      catName = t.taxLabel;
    } else {
      const transKey = "cat" + (cat.charAt(0).toUpperCase() + cat.slice(1));
      if (t[transKey]) catName = t[transKey];
    }

    const row = document.createElement("div");
    row.className = "category-row";
    row.innerHTML = `
        <div style="display:flex; align-items:center; gap:10px;">
            <span>${icon} ${catName}</span>
        </div>
        <strong>${amount.toLocaleString()}</strong>
      `;
    catDiv.appendChild(row);
  });

  const {
    names: daftarNama,
    average: bebanRataRata,
    balances,
  } = getBalancesFromPersonTotals(perOrang, totalPengeluaran);
  let htmlBalance = `<p>${t.txtTotal}: <strong>${totalPengeluaran.toLocaleString()}</strong></p>`;
  if (totalPlastik > 0 || totalPajak > 0) {
    htmlBalance += `<p style="font-size:0.9em; color:#7f8c8d;">${t.bagLabel}: ${totalPlastik.toLocaleString()}, ${t.taxLabel}: ${totalPajak.toLocaleString()}</p>`;
  }
  htmlBalance += `<p>${t.txtAvg}: <strong>${bebanRataRata.toLocaleString()}</strong></p> <div class="dash-line"></div>`;

  daftarNama.forEach((nama) => {
    const saldo = balances[nama];
    if (saldo > 0) {
      htmlBalance += `<p>${nama}: <span class="pos">${t.txtReceive} ${saldo.toLocaleString()}</span></p>`;
    } else if (saldo < 0) {
      htmlBalance += `<p>${nama}: <span class="neg">${Math.abs(saldo).toLocaleString()} ${t.txtPay}</span></p>`;
    } else {
      htmlBalance += `<p>${nama}: <span>${t.txtSettled}</span></p>`;
    }
  });
  balanceDiv.innerHTML = htmlBalance;

  // --- RENDER NAME SUGGESTIONS ---
  const suggestionsDiv = document.getElementById("name-suggestions");
  if (suggestionsDiv) {
    suggestionsDiv.innerHTML = "";
    daftarNama.sort().forEach((nama) => {
      const chip = document.createElement("div");
      chip.className = "suggestion-chip"; // Use new class
      chip.textContent = nama;
      chip.onclick = () => {
        document.getElementById("name").value = nama;
      };
      suggestionsDiv.appendChild(chip);
    });
  }

  calculateSettlement(balances, settlementDiv, t);
}

function calculateSettlement(balances, container, t) {
  const plan = buildSettlementPlan(balances);
  container.innerHTML = "";

  if (plan.length === 0) {
    container.innerHTML = `<div class="settlement-line settlement-empty">${t.settlementNone}</div>`;
    return;
  }

  plan.forEach((settlement) => {
    const status = currentSettlementStatus?.[settlement.key] || {};
    const isPaid = !!status.paid;
    const line = document.createElement("div");
    line.className = `settlement-line settlement-pay-row ${isPaid ? "is-paid" : ""}`;
    line.innerHTML = `
      <div class="settlement-copy">
        <div><b>${settlement.from}</b> ${t.planPays} <b>${settlement.to}</b></div>
        <strong>${settlement.amount.toLocaleString()}</strong>
      </div>
      <div class="settlement-controls">
        <span class="settlement-badge ${isPaid ? "paid" : "pending"}">
          ${isPaid ? t.settlementPaid : t.settlementPending}
        </span>
        <button class="btn-settlement-toggle" type="button">
          ${isPaid ? t.settlementMarkPending : t.settlementMarkPaid}
        </button>
      </div>
    `;

    line
      .querySelector(".btn-settlement-toggle")
      .addEventListener("click", (event) => {
        event.stopPropagation();
        toggleSettlementPaid(settlement, isPaid);
      });

    container.appendChild(line);
  });
}

function toggleSettlementPaid(settlement, isPaid) {
  if (!currentExpenseId) return;

  const targetRef = ref(
    db,
    `events/${currentExpenseId}/settlements/${settlement.key}`,
  );

  if (isPaid) {
    set(targetRef, null);
    return;
  }

  set(targetRef, {
    paid: true,
    paidAt: Date.now(),
    from: settlement.from,
    to: settlement.to,
    amount: settlement.amount,
  });
}

// 5. MODAL LOGIC

// -- RESET --
const modalOverlay = document.getElementById("modal-overlay");
const resetInput = document.getElementById("reset-input");

function openModal() {
  modalOverlay.classList.remove("hidden");
  resetInput.value = "";
  resetInput.focus();
}
function closeModal() {
  modalOverlay.classList.add("hidden");
}
function confirmReset() {
  if (resetInput.value === "RESET") {
    set(expensesRef, null);
    if (currentExpenseId) {
      set(ref(db, `events/${currentExpenseId}/settlements`), null);
    }
    closeModal();
  } else {
    alert(translations[currentLang].alertWrongCode);
  }
}
document.getElementById("btn-reset").addEventListener("click", openModal);
document.getElementById("btn-cancel").addEventListener("click", closeModal);
document.getElementById("btn-confirm").addEventListener("click", confirmReset);

// --- POPUPS & MODALS ---

const createExpenseModal = document.getElementById(
  "create-expense-modal-overlay",
);
const newExpenseNameInput = document.getElementById("new-expense-name");

// Add Fab
const btnCreateFab = document.getElementById("btn-create-expense-fab");
if (btnCreateFab)
  btnCreateFab.addEventListener("click", () => {
    newExpenseNameInput.value = "";
    createExpenseModal.classList.remove("hidden");
    newExpenseNameInput.focus();
  });

document
  .getElementById("btn-expense-cancel")
  .addEventListener("click", () => createExpenseModal.classList.add("hidden"));
document.getElementById("btn-expense-create").addEventListener("click", () => {
  const name =
    newExpenseNameInput.value.trim() ||
    translations[currentLang].expenseDefaultName;
  const newId = Date.now().toString();
  set(ref(db, `events/${newId}`), { name: name, createdAt: Date.now() });
  createExpenseModal.classList.add("hidden");
  openExpense(newId, name);
});

// Delete Expense
const deleteExpenseModal = document.getElementById(
  "delete-expense-modal-overlay",
);
let expenseIdToDelete = null;

function openDeleteExpenseModal(id) {
  expenseIdToDelete = id;
  deleteExpenseModal.classList.remove("hidden");
}
function closeDeleteExpenseModal() {
  expenseIdToDelete = null;
  deleteExpenseModal.classList.add("hidden");
}
function confirmDeleteExpense() {
  if (expenseIdToDelete) {
    remove(ref(db, `events/${expenseIdToDelete}`));
    closeDeleteExpenseModal();
  }
}
document
  .getElementById("btn-del-expense-cancel")
  .addEventListener("click", closeDeleteExpenseModal);
document
  .getElementById("btn-del-expense-confirm")
  .addEventListener("click", confirmDeleteExpense);

// -- EDIT ITEM --
const editModalOverlay = document.getElementById("edit-modal-overlay");
const editIdInput = document.getElementById("edit-id");
const editNameInput = document.getElementById("edit-name");
const editDateValInput = document.getElementById("edit-date-value");
const editCatValInput = document.getElementById("edit-category-value");
const editAmountInput = document.getElementById("edit-amount");

function openEditModal(item) {
  editIdInput.value = item.id;
  editNameInput.value = item.nama;
  document.getElementById("edit-desc").value = item.keterangan || "";
  editAmountInput.value = item.jumlah;
  document.getElementById("edit-bag-price").value = item.plastik || "";
  document.getElementById("edit-tax-price").value = item.pajak || "";

  // Set hidden values
  editDateValInput.value = item.waktu;
  editCatValInput.value = item.kategori || "food";

  updateTriggerDisplays(); // Refresh triggers
  editModalOverlay.classList.remove("hidden");
}
function closeEditModal() {
  editModalOverlay.classList.add("hidden");
}
function saveEdit() {
  const id = editIdInput.value;
  const name = editNameInput.value;
  const amount = parseFloat(editAmountInput.value);
  const bag = parseFloat(document.getElementById("edit-bag-price").value) || 0;
  const tax = parseFloat(document.getElementById("edit-tax-price").value) || 0;
  const cat = editCatValInput.value;
  const dateVal = editDateValInput.value; // Timestamp

  let desc = "";
  if (cat === "other") {
    desc = document.getElementById("edit-desc").value;
  }

  if (name && amount) {
    update(child(expensesRef, id), {
      nama: formatName(name),
      keterangan: desc,
      jumlah: amount,
      plastik: bag,
      pajak: tax,
      kategori: cat,
      waktu: parseInt(dateVal),
    });
    closeEditModal();
  } else {
    alert(translations[currentLang].alertIncomplete);
  }
}
document
  .getElementById("btn-edit-cancel")
  .addEventListener("click", closeEditModal);
document.getElementById("btn-edit-save").addEventListener("click", saveEdit);

// --- V11: NESTED POPUP LOGIC ---

// Helper: Close ALL popups
function closeAllPopups() {
  document
    .querySelectorAll(".popup-content")
    .forEach((el) => el.classList.add("hidden"));
}

// Helper: Toggle specific popup
function togglePopup(popupId, e) {
  e.stopPropagation(); // Prevent doc click
  const popup = document.getElementById(popupId);
  if (!popup) return;
  const isHidden = popup.classList.contains("hidden");
  closeAllPopups(); // Close others first
  if (isHidden) popup.classList.remove("hidden");
}

// Global Click -> Close All
document.addEventListener("click", (e) => {
  if (!e.target.closest(".popup-wrapper")) {
    closeAllPopups();
  }
});

// 1. LANGUAGE
const languageModal = document.getElementById("language-modal");
window.openLangModal = function () {
  languageModal.classList.remove("hidden");
};
window.closeLangModal = function () {
  languageModal.classList.add("hidden");
};
window.changeLangAndClose = function (lang) {
  setLanguage(lang);
  closeLangModal();
};
// Trigger from header button (assuming onclick added in HTML or update here if ID exists)
const langTriggerBtn = document.getElementById("btn-lang-trigger");
if (langTriggerBtn) {
  langTriggerBtn.onclick = (e) => {
    e.stopPropagation();
    openLangModal();
  };
}

// 2. CATEGORY FACTORY
function setupCategoryPicker(triggerId, popupId, gridId, inputId) {
  const trigger = document.getElementById(triggerId);
  const grid = document.getElementById(gridId);
  if (!trigger || !grid) return; // Safety

  // Render Grid Once
  const cats = Object.keys(categoryIcons);
  grid.innerHTML = "";

  cats.forEach((key) => {
    const item = document.createElement("div");
    item.className = "cat-item";
    item.innerHTML = `
            <span class="cat-icon">${categoryIcons[key]}</span>
            <span class="cat-name">${key.toUpperCase()}</span> 
        `;
    // Translation Logic
    const t = translations[currentLang];
    const map = {
      food: t.catFood,
      cleaning: t.catCleaning,
      medicine: t.catMedicine,
      amnets: t.catAmnets,
      other: t.catOther,
      plastic_meta: t.plastic_meta,
      tax_meta: t.tax_meta,
    };
    const fullName = map[key] || key;
    const cleanName = fullName
      .replace(/[\u{1F600}-\u{1F6FF}|[\u{2600}-\u{26FF}]/gu, "")
      .trim();
    item.querySelector(".cat-name").textContent = cleanName || key;

    item.addEventListener("click", (e) => {
      e.stopPropagation();
      document.getElementById(inputId).value = key;
      updateTriggerDisplays();
      closeAllPopups();
    });
    grid.appendChild(item);
  });

  // Trigger
  trigger.addEventListener("click", (e) => togglePopup(popupId, e));
}

// 3. CALENDAR FACTORY
function setupCalendar(
  triggerId,
  popupId,
  gridId,
  titleId,
  inputId,
  navPrefix,
) {
  const trigger = document.getElementById(triggerId);
  if (!trigger) return;

  let viewDate = new Date(); // Local state for this calendar instance

  function render() {
    // Update Title
    const year = viewDate.getFullYear();
    const month = viewDate.getMonth();
    const monthNames = [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec",
    ];
    const titleEl = document.getElementById(titleId);
    if (titleEl) titleEl.textContent = `${monthNames[month]} ${year}`;

    // Grid
    const grid = document.getElementById(gridId);
    if (!grid) return;
    grid.innerHTML = "";
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    for (let i = 0; i < firstDay; i++) {
      const d = document.createElement("div");
      d.className = "calendar-day empty";
      grid.appendChild(d);
    }
    for (let i = 1; i <= daysInMonth; i++) {
      const d = document.createElement("div");
      d.className = "calendar-day";
      d.textContent = i;
      d.addEventListener("click", (e) => {
        e.stopPropagation();
        const selectedTs = new Date(year, month, i, 12, 0, 0).getTime();
        document.getElementById(inputId).value = selectedTs;
        updateTriggerDisplays();
        closeAllPopups();
      });
      grid.appendChild(d);
    }
  }

  // Nav Listeners: Find within container
  const container = document.getElementById(popupId);
  if (container) {
    const btnPrev = container.querySelector(".cal-prev");
    const btnNext = container.querySelector(".cal-next");

    if (btnPrev)
      btnPrev.addEventListener("click", (e) => {
        e.stopPropagation();
        viewDate.setMonth(viewDate.getMonth() - 1);
        render();
      });
    if (btnNext)
      btnNext.addEventListener("click", (e) => {
        e.stopPropagation();
        viewDate.setMonth(viewDate.getMonth() + 1);
        render();
      });
  }

  // Trigger Open -> Set View Date from current input & Render
  trigger.addEventListener("click", (e) => {
    const currentVal = document.getElementById(inputId).value;
    if (currentVal) viewDate = new Date(parseInt(currentVal));
    else viewDate = new Date();
    render();
    togglePopup(popupId, e);
  });
}

// SETUP INSTANCES
// Add Form
setupCategoryPicker(
  "category-trigger",
  "popup-category-add",
  "category-grid-add",
  "category-value",
);
setupCalendar(
  "date-trigger",
  "popup-calendar-add",
  "cal-grid-add",
  "cal-title-add",
  "date-value",
);

// Edit Form
setupCategoryPicker(
  "edit-category-trigger",
  "popup-category-edit",
  "category-grid-edit",
  "edit-category-value",
);
setupCalendar(
  "edit-date-trigger",
  "popup-calendar-edit",
  "cal-grid-edit",
  "cal-title-edit",
  "edit-date-value",
);

// -- DELETE ITEM (keep as is) --

// -- DELETE ITEM --
const deleteItemModalOverlay = document.getElementById(
  "delete-item-modal-overlay",
);
let itemToDeleteId = null;

function openDeleteItemModal(id) {
  itemToDeleteId = id;
  deleteItemModalOverlay.classList.remove("hidden");
}
function closeDeleteItemModal() {
  itemToDeleteId = null;
  deleteItemModalOverlay.classList.add("hidden");
}
function confirmDeleteItem() {
  if (itemToDeleteId) {
    remove(child(expensesRef, itemToDeleteId));
    closeDeleteItemModal();
  }
}
document
  .getElementById("btn-delete-cancel")
  .addEventListener("click", closeDeleteItemModal);
document
  .getElementById("btn-delete-confirm")
  .addEventListener("click", confirmDeleteItem);

// -- EXPORT --
document.getElementById("btn-export").addEventListener("click", () => {
  const area = document.getElementById("capture-area");
  const detailsElements = area.querySelectorAll("details:not(.user-group)");

  // 1. Save states and Force OPEN
  const originalStates = Array.from(detailsElements).map((det) => det.open);
  detailsElements.forEach((det) => (det.open = true));

  // 2. Small timeout to ensure browser paints expansion
  setTimeout(() => {
    html2canvas(area, {
      backgroundColor: "#ffffff",
      scale: 2,
      logging: false,
      useCORS: true,
    }).then((canvas) => {
      const link = document.createElement("a");
      link.download = `patungan-report-${Date.now()}.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();

      // 3. Restore states
      detailsElements.forEach((det, i) => (det.open = originalStates[i]));
    });
  }, 100);
});

// (Legacy lang-select listener removed)

// --- AUTH GATE ---
const LOGIN_DOMAIN = "patungan.app";
let appStarted = false;

function setupAuthGate() {
  const overlay = document.getElementById("login-overlay");
  const container = document.getElementById("app-container");
  const errorEl = document.getElementById("login-error");
  const btnLogin = document.getElementById("btn-login");
  const btnLogout = document.getElementById("btn-logout");
  const usernameInput = document.getElementById("login-username");
  const passwordInput = document.getElementById("login-password");

  const doLogin = async () => {
    const username = usernameInput.value.trim();
    const password = passwordInput.value;
    errorEl.textContent = "";
    if (!username || !password) {
      errorEl.textContent = translations[currentLang].loginError;
      return;
    }
    try {
      await signInWithEmailAndPassword(
        auth,
        `${username}@${LOGIN_DOMAIN}`,
        password,
      );
    } catch (e) {
      console.error("Login failed:", e.code);
      errorEl.textContent = translations[currentLang].loginError;
    }
  };

  btnLogin.addEventListener("click", doLogin);
  passwordInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") doLogin();
  });
  usernameInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") doLogin();
  });
  if (btnLogout) btnLogout.addEventListener("click", () => signOut(auth));

  onAuthStateChanged(auth, (user) => {
    if (user) {
      overlay.classList.add("hidden");
      container.style.display = "";
      if (!appStarted) {
        appStarted = true;
        initApp();
      }
    } else {
      overlay.classList.remove("hidden");
      container.style.display = "none";
    }
  });
}

// Init
// Init
const savedLang = localStorage.getItem("splitAppLang");
setLanguage(savedLang || "jp");
updateTriggerDisplays();

// Start Logic Last (Ensures Listeners exist)
setupAuthGate();
updateTriggerDisplays();
