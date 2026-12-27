document.getElementById('signupForm').addEventListener('submit', async (e) => {
  e.preventDefault();

  const name = document.getElementById('name').value.trim();
  const email = document.getElementById('email').value.trim();
  const password = document.getElementById('password').value.trim();
  const errorMsg = document.getElementById('errorMsg');

  errorMsg.textContent = '';

  const signupDetails = { name, email, password };

  try {
    const response = await axios.post('http://localhost:3000/user/signup', signupDetails);
    if (response.status === 201) {
      window.location.href = '../Login/login.html';
    }
  } catch (err) {
    errorMsg.textContent = err.response?.data?.message || err.message;
  }
});
