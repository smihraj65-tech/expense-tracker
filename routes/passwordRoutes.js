const express = require('express');
const passwordController = require('../controllers/passwordController');

const router = express.Router();

router.post('/forgotpassword', passwordController.forgotpassword);
router.get('/resetpassword/:id', passwordController.resetpassword);
router.get('/updatepassword/:resetpasswordid', passwordController.updatepassword);

module.exports = router;
