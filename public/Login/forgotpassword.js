document.getElementById('forgotForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const email = document.getElementById('email').value.trim();
  try {
    await axios.post('http://localhost:3000/password/forgotpassword', { email });
    alert('Reset password link sent to your email!');
  } catch (err) {
    alert(err.response?.data?.message || 'Error sending reset link');
  }
});
