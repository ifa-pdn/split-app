// Patungan App — Demo data layer
// A drop-in replacement for the Firebase modules used by script.js.
// Stores everything in localStorage (seeded with sample data) and accepts
// any login, so the demo never touches the production Firebase project.
const STORAGE_KEY = "patunganDemoDbV2";

// ---------- sample data ----------
function seedData() {
  return {
    events: {
      "demo-2026-11": {
        name: "November 2026",
        createdAt: Date.UTC(2026, 10, 1, 9, 0),
        expenses: {
          "-demo01": { nama: "Alex", keterangan: "", jumlah: 4860, kategori: "food", waktu: Date.UTC(2026, 10, 2, 12, 0), plastik: 10, pajak: 0 },
          "-demo02": { nama: "Sam", keterangan: "", jumlah: 3120, kategori: "food", waktu: Date.UTC(2026, 10, 3, 18, 30), plastik: 0, pajak: 0 },
          "-demo03": { nama: "Alex", keterangan: "", jumlah: 1240, kategori: "cleaning", waktu: Date.UTC(2026, 10, 5, 10, 0), plastik: 0, pajak: 0 },
          "-demo04": { nama: "Sam", keterangan: "", jumlah: 2180, kategori: "medicine", waktu: Date.UTC(2026, 10, 7, 15, 0), plastik: 0, pajak: 0 },
          "-demo05": { nama: "Alex", keterangan: "", jumlah: 6540, kategori: "food", waktu: Date.UTC(2026, 10, 9, 17, 45), plastik: 20, pajak: 0 },
          "-demo06": { nama: "Sam", keterangan: "", jumlah: 1980, kategori: "amnets", waktu: Date.UTC(2026, 10, 11, 11, 20), plastik: 0, pajak: 0 },
          "-demo07": { nama: "Alex", keterangan: "Light bulbs", jumlah: 880, kategori: "other", waktu: Date.UTC(2026, 10, 13, 16, 0), plastik: 0, pajak: 0 },
          "-demo08": { nama: "Sam", keterangan: "", jumlah: 4230, kategori: "food", waktu: Date.UTC(2026, 10, 15, 13, 10), plastik: 10, pajak: 0 },
          "-demo09": { nama: "Alex", keterangan: "", jumlah: 2980, kategori: "food", waktu: Date.UTC(2026, 10, 18, 19, 0), plastik: 0, pajak: 0 },
          "-demo10": { nama: "Sam", keterangan: "", jumlah: 1560, kategori: "cleaning", waktu: Date.UTC(2026, 10, 20, 10, 40), plastik: 0, pajak: 0 },
        },
      },
      "demo-kyoto-trip": {
        name: "Kyoto Trip",
        createdAt: Date.UTC(2026, 9, 18, 8, 0),
        expenses: {
          "-demo21": { nama: "Alex", keterangan: "", jumlah: 7200, kategori: "food", waktu: Date.UTC(2026, 9, 18, 12, 30), plastik: 0, pajak: 0 },
          "-demo22": { nama: "Sam", keterangan: "Train tickets", jumlah: 11680, kategori: "other", waktu: Date.UTC(2026, 9, 18, 9, 15), plastik: 0, pajak: 0 },
          "-demo23": { nama: "Alex", keterangan: "Hotel", jumlah: 14800, kategori: "other", waktu: Date.UTC(2026, 9, 19, 15, 0), plastik: 0, pajak: 0 },
          "-demo24": { nama: "Sam", keterangan: "", jumlah: 5340, kategori: "food", waktu: Date.UTC(2026, 9, 19, 20, 0), plastik: 0, pajak: 0 },
        },
        settlements: {
          pay_9lylsq_2490: { paid: true, paidAt: Date.UTC(2026, 9, 25, 10, 0), from: "Sam", to: "Alex", amount: 2490 },
        },
      },
      "demo-nara-trip": {
        name: "Nara Day Trip",
        createdAt: Date.UTC(2026, 10, 22, 8, 0),
        expenses: {
          "-demo31": { nama: "Rina", keterangan: "Train fare", jumlah: 3960, kategori: "other", waktu: Date.UTC(2026, 10, 22, 9, 30), plastik: 0, pajak: 0 },
          "-demo32": { nama: "Alex", keterangan: "", jumlah: 5400, kategori: "food", waktu: Date.UTC(2026, 10, 22, 12, 0), plastik: 0, pajak: 0 },
          "-demo33": { nama: "Sam", keterangan: "Museum tickets", jumlah: 4500, kategori: "other", waktu: Date.UTC(2026, 10, 22, 14, 0), plastik: 0, pajak: 0 },
          "-demo34": { nama: "Rina", keterangan: "", jumlah: 6870, kategori: "food", waktu: Date.UTC(2026, 10, 22, 18, 30), plastik: 10, pajak: 0 },
          "-demo35": { nama: "Alex", keterangan: "Snacks", jumlah: 1080, kategori: "other", waktu: Date.UTC(2026, 10, 22, 16, 15), plastik: 0, pajak: 0 },
        },
      },
    },
  };
}

// ---------- store ----------
let dbTree = null;

function loadTree() {
  if (dbTree) return dbTree;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      dbTree = JSON.parse(raw);
      return dbTree;
    }
  } catch (e) {
    // corrupted storage -> reseed below
  }
  dbTree = seedData();
  persist();
  return dbTree;
}

function persist() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(dbTree));
  } catch (e) {
    console.warn("Demo storage unavailable:", e);
  }
}

function splitPath(path) {
  return (path || "").split("/").filter((seg) => seg !== "");
}

function getNode(path) {
  let node = loadTree();
  for (const seg of splitPath(path)) {
    if (node === null || typeof node !== "object") return undefined;
    node = node[seg];
  }
  return node;
}

function pruneEmpties(path) {
  // Firebase removes nodes that become empty objects; walk up and clean.
  const segs = splitPath(path);
  for (let depth = segs.length; depth >= 1; depth--) {
    const parentPath = segs.slice(0, depth - 1).join("/");
    const parent = parentPath === "" ? loadTree() : getNode(parentPath);
    if (!parent || typeof parent !== "object") return;
    const key = segs[depth - 1];
    const childVal = parent[key];
    if (
      childVal === undefined ||
      childVal === null ||
      (typeof childVal === "object" && Object.keys(childVal).length === 0)
    ) {
      delete parent[key];
    } else {
      return;
    }
  }
}

function setNode(path, value) {
  const segs = splitPath(path);
  if (segs.length === 0) {
    dbTree = value === null ? {} : clone(value);
    persist();
    notifyListeners();
    return;
  }
  let node = loadTree();
  for (const seg of segs.slice(0, -1)) {
    if (typeof node[seg] !== "object" || node[seg] === null) node[seg] = {};
    node = node[seg];
  }
  const last = segs[segs.length - 1];
  if (value === null || value === undefined) {
    delete node[last];
  } else {
    node[last] = clone(value);
  }
  pruneEmpties(path);
  persist();
  notifyListeners();
}

function clone(value) {
  return value === undefined ? undefined : JSON.parse(JSON.stringify(value));
}

// ---------- snapshots & listeners ----------
function makeSnapshot(path) {
  const segs = splitPath(path);
  const value = getNode(path);
  return {
    key: segs.length ? segs[segs.length - 1] : null,
    exists() {
      return value !== undefined && value !== null;
    },
    val() {
      return value === undefined || value === null ? null : clone(value);
    },
  };
}

const listeners = new Set();

function notifyListeners() {
  for (const listener of [...listeners]) {
    const snapshot = makeSnapshot(listener.path);
    queueMicrotask(() => {
      if (listeners.has(listener)) listener.cb(snapshot);
    });
  }
}

// ---------- firebase-app ----------
export function initializeApp() {
  return { name: "[demo]" };
}

// ---------- firebase-database ----------
export function getDatabase() {
  return { __demoDb: true };
}

export function ref(db, path) {
  return { __path: path || "" };
}

export function child(parentRef, path) {
  const base = parentRef && parentRef.__path ? parentRef.__path : "";
  return { __path: base ? `${base}/${path}` : path };
}

export function onValue(refObj, callback) {
  const listener = { path: refObj.__path, cb: callback };
  listeners.add(listener);
  queueMicrotask(() => {
    if (listeners.has(listener)) callback(makeSnapshot(listener.path));
  });
  return () => listeners.delete(listener);
}

let pushCounter = 0;
export function push(refObj, value) {
  pushCounter += 1;
  const key =
    "-" +
    Date.now().toString(36) +
    pushCounter.toString(36).padStart(4, "0") +
    Math.floor(Math.random() * 1296).toString(36);
  const path = refObj.__path ? `${refObj.__path}/${key}` : key;
  if (value !== undefined) setNode(path, value);
  return { __path: path, key };
}

export function set(refObj, value) {
  setNode(refObj.__path, value === undefined ? null : value);
  return Promise.resolve();
}

export function update(refObj, values) {
  const base = refObj.__path;
  for (const [key, value] of Object.entries(values || {})) {
    setNode(base ? `${base}/${key}` : key, value === undefined ? null : value);
  }
  return Promise.resolve();
}

export function remove(refObj) {
  setNode(refObj.__path, null);
  return Promise.resolve();
}

export function get(refObj) {
  return Promise.resolve(makeSnapshot(refObj.__path));
}

// ---------- firebase-auth ----------
const demoUser = { uid: "demo-user", email: "demo@patungan.app" };
let currentUser = demoUser;
const authListeners = new Set();

function notifyAuthListeners() {
  for (const cb of [...authListeners]) {
    queueMicrotask(() => {
      if (authListeners.has(cb)) cb(currentUser);
    });
  }
}

const authObject = {
  get currentUser() {
    return currentUser;
  },
};

export function getAuth() {
  return authObject;
}

export function onAuthStateChanged(auth, callback) {
  authListeners.add(callback);
  queueMicrotask(() => {
    if (authListeners.has(callback)) callback(currentUser);
  });
  return () => authListeners.delete(callback);
}

export function signInWithEmailAndPassword(auth, email) {
  currentUser = { uid: "demo-user", email: email || demoUser.email };
  notifyAuthListeners();
  return Promise.resolve({ user: currentUser });
}

export function signOut() {
  currentUser = null;
  notifyAuthListeners();
  return Promise.resolve();
}
