const crypto = require("crypto");
const Razorpay = require("razorpay");
const stripe = require("stripe")(process.env.STRIPE_SECRET_KEY || "sk_test_placeholder");
const Session = require("../models/Session");
const Notification = require("../models/Notification");
const { sendEmail, emailTemplates } = require("../utils/sendEmail");

// ── Razorpay instance ─────────────────────────────────────────────────────────
const razorpay = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET,
});

/**
 * @desc   Create Razorpay order
 * @route  POST /api/payments/razorpay/order
 * @access Private
 */
const createRazorpayOrder = async (req, res, next) => {
    try {
        const { sessionId } = req.body;
        if (!sessionId) return res.status(400).json({ success: false, message: "sessionId is required." });

        const session = await Session.findById(sessionId).populate("learner", "name email");
        if (!session) return res.status(404).json({ success: false, message: "Session not found." });

        if (session.learner._id.toString() !== req.user._id.toString()) {
            return res.status(403).json({ success: false, message: "Access denied." });
        }

        if (session.paymentStatus === "paid") {
            return res.status(400).json({ success: false, message: "Session already paid." });
        }

        const order = await razorpay.orders.create({
            amount: Math.round(session.price * 100), // paise
            currency: session.currency || "INR",
            receipt: `gigspark_${sessionId}`,
            notes: { sessionId: sessionId.toString(), learnerEmail: session.learner.email },
        });

        // Save orderId to session for later verification
        session.paymentOrderId = order.id;
        session.paymentGateway = "razorpay";
        await session.save();

        return res.status(201).json({
            success: true,
            message: "Razorpay order created.",
            data: {
                orderId: order.id,
                amount: order.amount,
                currency: order.currency,
                keyId: process.env.RAZORPAY_KEY_ID,
            },
        });
    } catch (err) {
        next(err);
    }
};

/**
 * @desc   Verify Razorpay payment signature and confirm session paid
 * @route  POST /api/payments/razorpay/verify
 * @access Private
 */
const verifyRazorpayPayment = async (req, res, next) => {
    try {
        const { razorpay_order_id, razorpay_payment_id, razorpay_signature, sessionId } = req.body;

        if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature || !sessionId) {
            return res.status(400).json({ success: false, message: "All Razorpay fields are required." });
        }

        // HMAC-SHA256 signature verification
        const expectedSig = crypto
            .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
            .update(`${razorpay_order_id}|${razorpay_payment_id}`)
            .digest("hex");

        if (expectedSig !== razorpay_signature) {
            return res.status(400).json({ success: false, message: "Payment signature verification failed." });
        }

        const session = await Session.findById(sessionId)
            .populate("learner", "name email")
            .populate("tutor", "name email");

        if (!session) return res.status(404).json({ success: false, message: "Session not found." });

        session.paymentStatus = "paid";
        session.status = "confirmed";
        session.paymentId = razorpay_payment_id;
        await session.save();

        // ── Fire in-app notification to tutor ─────────────────────────────────
        await Notification.create({
            recipient: session.tutor._id,
            sender: session.learner._id,
            type: "session_completed", // Or a new type if we want specific "payment_received"
            session: session._id,
            message: `Learner ${session.learner.name} has paid for the session on "${session.skill}". Status is now confirmed.`,
        }).catch(err => console.error("Notification failed:", err));

        // Send receipt email
        const receiptTmpl = emailTemplates.paymentReceipt(
            session.learner.name,
            session.price,
            session.currency,
            session._id.toString()
        );
        sendEmail({ to: session.learner.email, ...receiptTmpl });

        return res.json({ success: true, message: "Payment verified. Session paid.", data: session });
    } catch (err) {
        next(err);
    }
};

/**
 * @desc   Create Stripe PaymentIntent
 * @route  POST /api/payments/stripe/intent
 * @access Private
 */
const createStripeIntent = async (req, res, next) => {
    try {
        const { sessionId } = req.body;
        if (!sessionId) return res.status(400).json({ success: false, message: "sessionId is required." });

        const session = await Session.findById(sessionId);
        if (!session) return res.status(404).json({ success: false, message: "Session not found." });

        if (session.learner.toString() !== req.user._id.toString()) {
            return res.status(403).json({ success: false, message: "Access denied." });
        }

        const intent = await stripe.paymentIntents.create({
            amount: Math.round(session.price * 100), // cents/paise
            currency: (session.currency || "INR").toLowerCase(),
            metadata: { sessionId: sessionId.toString() },
        });

        session.paymentGateway = "stripe";
        session.paymentOrderId = intent.id;
        await session.save();

        return res.status(201).json({
            success: true,
            message: "Stripe PaymentIntent created.",
            data: { clientSecret: intent.client_secret, intentId: intent.id },
        });
    } catch (err) {
        next(err);
    }
};

/**
 * @desc   Stripe webhook handler
 * @route  POST /api/payments/webhook
 * @access Public (Stripe-signed)
 */
const stripeWebhook = async (req, res, next) => {
    try {
        const sig = req.headers["stripe-signature"];
        let event;

        try {
            event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET);
        } catch (err) {
            return res.status(400).json({ success: false, message: `Webhook signature failed: ${err.message}` });
        }

        if (event.type === "payment_intent.succeeded") {
            const intent = event.data.object;
            const sessionId = intent.metadata?.sessionId;
            if (sessionId) {
                const session = await Session.findById(sessionId).populate("learner", "name email");
                if (session) {
                    session.paymentStatus = "paid";
                    session.status = "confirmed";
                    session.paymentId = intent.id;
                    await session.save();

                    // ── Fire in-app notification to tutor ─────────────────────────────────
                    await Notification.create({
                        recipient: session.tutor._id,
                        sender: session.learner._id,
                        type: "session_completed",
                        session: session._id,
                        message: `Learner ${session.learner.name} has paid for the session on "${session.skill}" via Stripe.`,
                    }).catch(err => console.error("Notification failed:", err));

                    const receiptTmpl = emailTemplates.paymentReceipt(
                        session.learner.name,
                        session.price,
                        session.currency,
                        session._id.toString()
                    );
                    sendEmail({ to: session.learner.email, ...receiptTmpl });
                }
            }
        }

        return res.json({ received: true });
    } catch (err) {
        next(err);
    }
};

module.exports = { createRazorpayOrder, verifyRazorpayPayment, createStripeIntent, stripeWebhook };
