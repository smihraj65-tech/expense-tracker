const User = require('../models/User');

exports.forgotpassword = async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ where: { email } });
    if (!user) {
      return res.status(404).json({ message: 'User does not exist' });
    }
    // Mailing service (Brevo / SibApiV3Sdk) integration placeholder using process.env.API_KEY
    res.status(200).json({ message: 'Link to reset password sent to your mail', success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
