const crypto = require('crypto');
const bcrypt = require('bcrypt');
const User = require('../models/User');
const ForgotPasswordRequests = require('../models/ForgotPasswordRequests');

exports.forgotpassword = async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ where: { email } });
    if (!user) {
      return res.status(404).json({ message: 'User does not exist' });
    }
    const id = crypto.randomUUID();
    await user.createForgotPasswordRequest({ id, active: true });
    res.status(200).json({
      message: 'Link to reset password sent to your mail',
      resetUrl: `http://localhost:3000/password/resetpassword/${id}`,
      success: true,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.resetpassword = async (req, res) => {
  try {
    const { id } = req.params;
    const request = await ForgotPasswordRequests.findOne({ where: { id, active: true } });
    if (!request) {
      return res.status(404).send('Invalid or expired reset link');
    }
    await request.update({ active: false });
    res.status(200).send(`
      <html>
        <form action="/password/updatepassword/${id}" method="get">
          <label for="newpassword">Enter New Password:</label>
          <input name="newpassword" type="password" required />
          <button type="submit">Reset Password</button>
        </form>
      </html>
    `);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.updatepassword = async (req, res) => {
  try {
    const { newpassword } = req.query;
    const { resetpasswordid } = req.params;
    const request = await ForgotPasswordRequests.findOne({ where: { id: resetpasswordid } });
    if (!request) {
      return res.status(404).json({ error: 'Reset request not found' });
    }
    const user = await User.findByPk(request.userId);
    if (!user) {
      return res.status(404).json({ error: 'No user exists' });
    }
    const hashedPassword = await bcrypt.hash(newpassword, 10);
    await user.update({ password: hashedPassword });
    res.status(201).json({ message: 'Successfully updated the new password' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
