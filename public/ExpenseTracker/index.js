const expenseForm = document.getElementById('expenseForm');
const listOfExpenses = document.getElementById('listOfExpenses');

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
