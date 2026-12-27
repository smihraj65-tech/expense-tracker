const Expense = require('../models/Expense');

exports.addExpense = async (req, res) => {
  try {
    const { expenseamount, description, category } = req.body;
    if (!expenseamount || !description || !category) {
      return res.status(400).json({ success: false, message: 'Parameters missing' });
    }
    const expense = await req.user.createExpense({
      expenseamount,
      description,
      category,
    });
    const totalExpense = Number(req.user.totalExpenses || 0) + Number(expenseamount);
    await req.user.update({ totalExpenses: totalExpense });
    res.status(201).json({ expense, success: true });
  } catch (err) {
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
  try {
    const { expenseid } = req.params;
    const noOfRows = await Expense.destroy({
      where: { id: expenseid, userId: req.user.id },
    });
    if (noOfRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Expense does not belong to the user',
      });
    }
    res.status(200).json({ success: true, message: 'Deleted Successfully' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};
