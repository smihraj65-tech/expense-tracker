const Order = require('../models/Order');

exports.purchasepremium = async (req, res) => {
  try {
    const orderid = `order_${Date.now()}`;
    await req.user.createOrder({ orderid, status: 'PENDING' });
    res.status(201).json({ orderid, status: 'PENDING' });
  } catch (err) {
    res.status(500).json({ message: 'Something went wrong', error: err.message });
  }
};

exports.updateTransactionStatus = async (req, res) => {
  try {
    const { payment_id, order_id } = req.body;
    const order = await Order.findOne({ where: { orderid: order_id } });
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }
    await order.update({ paymentid: payment_id, status: 'SUCCESSFUL' });
    await req.user.update({ ispremiumuser: true });
    res.status(202).json({ success: true, message: 'Transaction Successful' });
  } catch (err) {
    res.status(500).json({ error: err.message, message: 'Something went wrong' });
  }
};
