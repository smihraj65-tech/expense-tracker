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
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;
    const offset = (page - 1) * limit;

    const { count, rows: expenses } = await Expense.findAndCountAll({
      where: { userId: req.user.id },
      offset,
      limit,
    });

    res.status(200).json({
      expenses,
      currentPage: page,
      hasNextPage: limit * page < count,
      nextPage: page + 1,
      hasPreviousPage: page > 1,
      previousPage: page - 1,
      lastPage: Math.ceil(count / limit),
      success: true,
    });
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

exports.aiCategorize = async (req, res) => {
  try {
    const { description } = req.body;
    if (!description) {
      return res.status(400).json({ success: false, message: 'Description is required' });
    }
    const { GoogleGenAI } = require('@google/genai');
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Suggest a single short expense category (e.g., Food, Travel, Fuel, Shopping, Bills, Entertainment) for: "${description}". Reply with only the category name.`,
    });
    res.status(200).json({ success: true, category: response.text.trim() });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.downloadExpenses = async (req, res) => {
  try {
    if (!req.user.ispremiumuser) {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }
    const expenses = await req.user.getExpenses();
    const stringifiedExpenses = JSON.stringify(expenses);
    const filename = `Expense${req.user.id}/${new Date().toISOString()}.txt`;
    const S3services = require('../services/S3services');
    const fileUrl = await S3services.uploadToS3(stringifiedExpenses, filename);
    res.status(200).json({ fileUrl, success: true });
  } catch (err) {
    res.status(500).json({ fileUrl: '', success: false, error: err.message });
  }
};
