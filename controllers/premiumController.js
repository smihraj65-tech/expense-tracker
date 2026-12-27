const User = require('../models/User');
const Expense = require('../models/Expense');
const sequelize = require('../utils/database');

exports.getUserLeaderboard = async (req, res) => {
  try {
    const leaderboardOfUsers = await User.findAll({
      attributes: [
        'id',
        'name',
        [sequelize.fn('SUM', sequelize.col('Expenses.expenseamount')), 'total_cost'],
      ],
      include: [
        {
          model: Expense,
          attributes: [],
        },
      ],
      group: ['User.id'],
      order: [[sequelize.literal('total_cost'), 'DESC']],
    });
    res.status(200).json(leaderboardOfUsers);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
