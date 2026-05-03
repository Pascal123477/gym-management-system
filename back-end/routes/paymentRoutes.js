const express = require('express');
const router = express.Router();
const Payment = require('../../models/Payment');

// @route   POST /api/payments/record
// @desc    Record a new payment
router.post('/record', async (req, res) => {
  try {
    const { memberId, subscriptionId, amount, paymentMethod } = req.body;

    const newPayment = new Payment({
      memberId,
      subscriptionId,
      amount,
      paymentMethod
    });

    await newPayment.save();

    res.status(201).json({
      message: 'Payment recorded successfully',
      payment: newPayment
    });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// @route   GET /api/payments/member/:memberId
// @desc    Get payment history for a specific member
router.get('/member/:memberId', async (req, res) => {
  try {
    const history = await Payment.find({ memberId: req.params.memberId }).sort({ transactionDate: -1 });
    res.json(history);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;