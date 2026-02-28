const express = require("express");
const router = express.Router();
const {
    createRazorpayOrder,
    verifyRazorpayPayment,
    createStripeIntent,
    stripeWebhook,
} = require("../controllers/paymentController");
const { protect } = require("../middleware/authMiddleware");

// POST /api/payments/razorpay/order  — create Razorpay order
router.post("/razorpay/order", protect, createRazorpayOrder);

// POST /api/payments/razorpay/verify  — verify Razorpay payment signature
router.post("/razorpay/verify", protect, verifyRazorpayPayment);

// POST /api/payments/stripe/intent  — create Stripe PaymentIntent
router.post("/stripe/intent", protect, createStripeIntent);

// POST /api/payments/webhook  — Stripe webhook (raw body — wired in server.js BEFORE json middleware)
router.post("/webhook", stripeWebhook);

module.exports = router;
