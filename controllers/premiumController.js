const User = require('../models/User');

exports.getUserLeaderboard = async (req, res) => {
  try {
    const leaderboardOfUsers = await User.findAll({
      attributes: ['id', 'name', 'totalExpenses'],
      order: [['totalExpenses', 'DESC']],
    });
    res.status(200).json(leaderboardOfUsers);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
