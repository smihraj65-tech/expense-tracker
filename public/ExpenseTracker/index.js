const expenseForm = document.getElementById('expenseForm');
const listOfExpenses = document.getElementById('listOfExpenses');
const premiumMessage = document.getElementById('premiumMessage');
const leaderboardDiv = document.getElementById('leaderboard');

function parseJwt(token) {
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    return JSON.parse(atob(base64));
  } catch {
    return {};
  }
}

function showPremiumUserMessage() {
  const downloadBtn = document.getElementById('downloadexpense');
  if (downloadBtn) {
    downloadBtn.disabled = false;
    downloadBtn.onclick = async () => {
      try {
        const res = await axios.get('http://localhost:3000/expense/download', getAuthHeaders());
        if (res.status === 200 && res.data.fileUrl) {
          const a = document.createElement('a');
          a.href = res.data.fileUrl;
          a.download = 'myexpense.csv';
          a.click();
        }
      } catch (err) {
        alert(err.response?.data?.message || 'Could not download report');
      }
    };
  }
  premiumMessage.innerHTML = '<h3>You are a premium user now</h3>';
  const btn = document.createElement('button');
  btn.textContent = 'Show Leaderboard';
  btn.onclick = async () => {
    const res = await axios.get('http://localhost:3000/premium/showleaderboard', getAuthHeaders());
    leaderboardDiv.innerHTML = '<h3>Leader Board</h3><ul></ul>';
    const ul = leaderboardDiv.querySelector('ul');
    res.data.forEach((u) => {
      const li = document.createElement('li');
      li.textContent = `Name - ${u.name} Total Expense - ${u.totalExpenses || 0}`;
      ul.appendChild(li);
    });
  };
  premiumMessage.appendChild(btn);
}

function getAuthHeaders() {
  const token = localStorage.getItem('token');
  return { headers: { Authorization: token } };
}

function addExpenseToUI(expense) {
  const li = document.createElement('li');
  li.id = `expense-${expense.id}`;
  li.innerHTML = `${expense.expenseamount} - ${expense.category} - ${expense.description} `;

  const delBtn = document.createElement('button');
  delBtn.textContent = 'Delete Expense';
  delBtn.onclick = async () => {
    try {
      await axios.delete(`http://localhost:3000/expense/deleteexpense/${expense.id}`, getAuthHeaders());
      li.remove();
    } catch (err) {
      alert(err.response?.data?.message || 'Could not delete expense');
    }
  };

  li.appendChild(delBtn);
  listOfExpenses.appendChild(li);
}

async function getExpenses(page = 1) {
  try {
    const limit = localStorage.getItem('expensesPerPage') || 10;
    const res = await axios.get(`http://localhost:3000/expense/getexpenses?page=${page}&limit=${limit}`, getAuthHeaders());
    listOfExpenses.innerHTML = '';
    (res.data.expenses || []).forEach(addExpenseToUI);
    showPagination(res.data);
  } catch (err) {
    console.error(err);
  }
}

function showPagination({ currentPage, hasNextPage, nextPage, hasPreviousPage, previousPage }) {
  const pagination = document.getElementById('pagination');
  if (!pagination) return;
  pagination.innerHTML = '';
  if (hasPreviousPage) {
    const btnPrev = document.createElement('button');
    btnPrev.textContent = previousPage;
    btnPrev.onclick = () => getExpenses(previousPage);
    pagination.appendChild(btnPrev);
  }
  const btnCurr = document.createElement('button');
  btnCurr.textContent = currentPage;
  btnCurr.disabled = true;
  pagination.appendChild(btnCurr);
  if (hasNextPage) {
    const btnNext = document.createElement('button');
    btnNext.textContent = nextPage;
    btnNext.onclick = () => getExpenses(nextPage);
    pagination.appendChild(btnNext);
  }
}

window.addEventListener('DOMContentLoaded', async () => {
  const token = localStorage.getItem('token');
  const decoded = parseJwt(token);
  if (decoded.ispremiumuser) {
    showPremiumUserMessage();
  }
  const rowsSelect = document.getElementById('rowsPerPage');
  if (rowsSelect) {
    rowsSelect.value = localStorage.getItem('expensesPerPage') || '10';
    rowsSelect.addEventListener('change', () => {
      localStorage.setItem('expensesPerPage', rowsSelect.value);
      getExpenses(1);
    });
  }
  getExpenses(1);
});

expenseForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const expenseDetails = {
    expenseamount: document.getElementById('expenseamount').value,
    description: document.getElementById('description').value,
    category: document.getElementById('category').value,
  };

  try {
    const res = await axios.post('http://localhost:3000/expense/addexpense', expenseDetails, getAuthHeaders());
    addExpenseToUI(res.data.expense);
    expenseForm.reset();
  } catch (err) {
    alert(err.response?.data?.message || 'Could not add expense');
  }
});
