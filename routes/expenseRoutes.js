const express = require('express');
const expenseController = require('../controllers/expenseController');
const userAuthentication = require('../middleware/auth');

const router = express.Router();

router.post('/addexpense', userAuthentication.authenticate, expenseController.addExpense);
router.get('/getexpenses', userAuthentication.authenticate, expenseController.getExpenses);
router.delete('/deleteexpense/:expenseid', userAuthentication.authenticate, expenseController.deleteExpense);
router.post('/ai-categorize', userAuthentication.authenticate, expenseController.aiCategorize);
router.get('/download', userAuthentication.authenticate, expenseController.downloadExpenses);

module.exports = router;
