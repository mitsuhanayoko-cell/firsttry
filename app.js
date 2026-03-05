// ---- データ管理 ----
const STORAGE_KEY = "customers";

function loadCustomers() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

function saveCustomers(customers) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(customers));
}

// ---- レンダリング ----
function formatDate(isoString) {
  const d = new Date(isoString);
  return `${d.getFullYear()}/${String(d.getMonth() + 1).padStart(2, "0")}/${String(
    d.getDate()
  ).padStart(2, "0")}`;
}

function renderTable(filter = "") {
  const customers = loadCustomers();
  const tbody = document.getElementById("customerTableBody");
  const emptyMsg = document.getElementById("emptyMessage");
  const countEl = document.getElementById("customerCount");

  const keyword = filter.trim().toLowerCase();
  const filtered = keyword
    ? customers.filter(
        (c) =>
          c.name.toLowerCase().includes(keyword) ||
          c.email.toLowerCase().includes(keyword) ||
          (c.company || "").toLowerCase().includes(keyword)
      )
    : customers;

  tbody.innerHTML = "";

  if (filtered.length === 0) {
    emptyMsg.style.display = "block";
    countEl.textContent = "";
  } else {
    emptyMsg.style.display = "none";
    countEl.textContent = `全 ${customers.length} 件中 ${filtered.length} 件表示`;

    filtered.forEach((c) => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>${escapeHtml(c.name)}</td>
        <td><a href="mailto:${escapeHtml(c.email)}">${escapeHtml(c.email)}</a></td>
        <td>${escapeHtml(c.phone || "—")}</td>
        <td>${escapeHtml(c.company || "—")}</td>
        <td>${formatDate(c.createdAt)}</td>
        <td>
          <div class="action-buttons">
            <button class="btn-edit" onclick="openEditModal('${c.id}')">編集</button>
            <button class="btn-delete" onclick="openDeleteModal('${c.id}')">削除</button>
          </div>
        </td>
      `;
      tbody.appendChild(tr);
    });
  }
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// ---- 追加・編集モーダル ----
function openModal() {
  document.getElementById("modalTitle").textContent = "顧客を追加";
  document.getElementById("customerForm").reset();
  document.getElementById("customerId").value = "";
  document.getElementById("modal").classList.add("active");
  document.getElementById("name").focus();
}

function openEditModal(id) {
  const customers = loadCustomers();
  const customer = customers.find((c) => c.id === id);
  if (!customer) return;

  document.getElementById("modalTitle").textContent = "顧客を編集";
  document.getElementById("customerId").value = customer.id;
  document.getElementById("name").value = customer.name;
  document.getElementById("email").value = customer.email;
  document.getElementById("phone").value = customer.phone || "";
  document.getElementById("company").value = customer.company || "";
  document.getElementById("notes").value = customer.notes || "";
  document.getElementById("modal").classList.add("active");
  document.getElementById("name").focus();
}

function closeModal() {
  document.getElementById("modal").classList.remove("active");
}

function closeModalOnOverlay(event) {
  if (event.target === document.getElementById("modal")) closeModal();
}

function saveCustomer(event) {
  event.preventDefault();

  const id = document.getElementById("customerId").value;
  const name = document.getElementById("name").value.trim();
  const email = document.getElementById("email").value.trim();
  const phone = document.getElementById("phone").value.trim();
  const company = document.getElementById("company").value.trim();
  const notes = document.getElementById("notes").value.trim();

  const customers = loadCustomers();

  if (id) {
    // 編集
    const idx = customers.findIndex((c) => c.id === id);
    if (idx !== -1) {
      customers[idx] = { ...customers[idx], name, email, phone, company, notes };
    }
  } else {
    // 新規追加
    customers.push({
      id: crypto.randomUUID(),
      name,
      email,
      phone,
      company,
      notes,
      createdAt: new Date().toISOString(),
    });
  }

  saveCustomers(customers);
  closeModal();
  renderTable(document.getElementById("searchInput").value);
}

// ---- 削除モーダル ----
let pendingDeleteId = null;

function openDeleteModal(id) {
  const customers = loadCustomers();
  const customer = customers.find((c) => c.id === id);
  if (!customer) return;

  pendingDeleteId = id;
  document.getElementById(
    "deleteMessage"
  ).textContent = `「${customer.name}」を削除してもよいですか？この操作は元に戻せません。`;
  document.getElementById("deleteModal").classList.add("active");
}

function closeDeleteModal() {
  pendingDeleteId = null;
  document.getElementById("deleteModal").classList.remove("active");
}

function closeDeleteModalOnOverlay(event) {
  if (event.target === document.getElementById("deleteModal")) closeDeleteModal();
}

function confirmDelete() {
  if (!pendingDeleteId) return;
  const customers = loadCustomers().filter((c) => c.id !== pendingDeleteId);
  saveCustomers(customers);
  closeDeleteModal();
  renderTable(document.getElementById("searchInput").value);
}

// ---- 検索 ----
document.getElementById("searchInput").addEventListener("input", (e) => {
  renderTable(e.target.value);
});

// ---- キーボードショートカット ----
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    closeModal();
    closeDeleteModal();
  }
});

// ---- 初期描画 ----
renderTable();
