(() => {
  const STORAGE_KEY = 'pocketLedgerEntries';

  const form = document.getElementById('entryForm');
  const nameInput = document.getElementById('entryName');
  const amountInput = document.getElementById('entryAmount');
  const categorySelect = document.getElementById('entryCategory');
  const toggleBtns = document.querySelectorAll('.toggle-btn');

  const balanceAmountEl = document.getElementById('balanceAmount');
  const totalIncomeEl = document.getElementById('totalIncome');
  const totalExpenseEl = document.getElementById('totalExpense');
  const categoryBarsEl = document.getElementById('categoryBars');
  const transactionListEl = document.getElementById('transactionList');

  let currentType = 'expense';
  let entries = loadEntries();

  toggleBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      toggleBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentType = btn.dataset.type;
    });
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = nameInput.value.trim();
    const amount = parseFloat(amountInput.value);
    if (!name || isNaN(amount) || amount <= 0) return;

    entries.unshift({
      id: Date.now(),
      name,
      amount,
      category: categorySelect.value,
      type: currentType
    });

    saveEntries();
    render();
    form.reset();
    nameInput.focus();
  });

  transactionListEl.addEventListener('click', (e) => {
    const btn = e.target.closest('.tx-delete');
    if (!btn) return;
    const id = Number(btn.dataset.id);
    entries = entries.filter(entry => entry.id !== id);
    saveEntries();
    render();
  });

  function loadEntries() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (err) {
      return [];
    }
  }

  function saveEntries() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
    } catch (err) {
      console.error('Could not save ledger:', err);
    }
  }

  function formatMoney(value) {
    const sign = value < 0 ? '-' : '';
    return `${sign}$${Math.abs(value).toFixed(2)}`;
  }

  function render() {
    renderSummary();
    renderCategories();
    renderTransactions();
  }

  function renderSummary() {
    const income = entries.filter(e => e.type === 'income').reduce((s, e) => s + e.amount, 0);
    const expense = entries.filter(e => e.type === 'expense').reduce((s, e) => s + e.amount, 0);
    const balance = income - expense;

    balanceAmountEl.textContent = formatMoney(balance);
    balanceAmountEl.style.color = balance < 0 ? 'var(--red)' : 'var(--navy)';
    totalIncomeEl.textContent = formatMoney(income);
    totalExpenseEl.textContent = formatMoney(expense);
  }

  function renderCategories() {
    const expenseEntries = entries.filter(e => e.type === 'expense');
    if (expenseEntries.length === 0) {
      categoryBarsEl.innerHTML = '<p class="empty-note">Nothing logged yet — add an entry to see the breakdown.</p>';
      return;
    }

    const totals = {};
    expenseEntries.forEach(e => {
      totals[e.category] = (totals[e.category] || 0) + e.amount;
    });

    const max = Math.max(...Object.values(totals));
    const rows = Object.entries(totals)
      .sort((a, b) => b[1] - a[1])
      .map(([category, amount]) => {
        const pct = max > 0 ? (amount / max) * 100 : 0;
        return `
          <div class="category-bar-row">
            <span>${escapeHtml(category)}</span>
            <div class="category-bar-track">
              <div class="category-bar-fill" style="width:${pct}%"></div>
            </div>
            <span class="category-bar-amount">${formatMoney(amount)}</span>
          </div>
        `;
      })
      .join('');

    categoryBarsEl.innerHTML = rows;
  }

  function renderTransactions() {
    if (entries.length === 0) {
      transactionListEl.innerHTML = '<p class="empty-note">Your ledger is empty. First entry goes above.</p>';
      return;
    }

    transactionListEl.innerHTML = entries.map(entry => `
      <div class="tx-row">
        <span class="tx-name">${escapeHtml(entry.name)}</span>
        <span class="tx-category">${escapeHtml(entry.category)}</span>
        <span class="tx-dots"></span>
        <span class="tx-amount ${entry.type}">${entry.type === 'expense' ? '-' : '+'}${formatMoney(entry.amount).replace('-', '')}</span>
        <button class="tx-delete" data-id="${entry.id}" aria-label="Delete entry">✕</button>
      </div>
    `).join('');
  }

  function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  render();
})();
