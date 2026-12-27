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

window.addEventListener('DOMContentLoaded', async () => {
  const token = localStorage.getItem('token');
  const decoded = parseJwt(token);
  if (decoded.ispremiumuser) {
    showPremiumUserMessage();
  }
  try {
    const res = await axios.get('http://localhost:3000/expense/getexpenses', getAuthHeaders());
    (res.data.expenses || []).forEach(addExpenseToUI);
  } catch (err) {
    console.error(err);
  }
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
