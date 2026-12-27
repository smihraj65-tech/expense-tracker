const Expense = require('../models/Expense');
const sequelize = require('../utils/database');

exports.addExpense = async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const { expenseamount, description, category } = req.body;
    if (!expenseamount || !description || !category) {
      await t.rollback();
      return res.status(400).json({ success: false, message: 'Parameters missing' });
    }
    const expense = await req.user.createExpense(
      { expenseamount, description, category },
      { transaction: t }
    );
    const totalExpense = Number(req.user.totalExpenses || 0) + Number(expenseamount);
    await req.user.update({ totalExpenses: totalExpense }, { transaction: t });
    await t.commit();
    res.status(201).json({ expense, success: true });
  } catch (err) {
    await t.rollback();
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.getExpenses = async (req, res) => {
  try {
    const expenses = await Expense.findAll({ where: { userId: req.user.id } });
    res.status(200).json({ expenses, success: true });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.deleteExpense = async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const { expenseid } = req.params;
    const expense = await Expense.findOne({
      where: { id: expenseid, userId: req.user.id },
      transaction: t,
    });
    if (!expense) {
      await t.rollback();
      return res.status(404).json({
        success: false,
        message: 'Expense does not belong to the user',
      });
    }
    const updatedTotal = Math.max(0, Number(req.user.totalExpenses || 0) - Number(expense.expenseamount));
    await expense.destroy({ transaction: t });
    await req.user.update({ totalExpenses: updatedTotal }, { transaction: t });
    await t.commit();
    res.status(200).json({ success: true, message: 'Deleted Successfully' });
  } catch (err) {
    await t.rollback();
    res.status(500).json({ success: false, error: err.message });
  }
};
