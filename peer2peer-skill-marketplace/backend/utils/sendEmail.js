const nodemailer = require("nodemailer");

// ── Transporter ───────────────────────────────────────────────────────────────
const transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: parseInt(process.env.EMAIL_PORT) || 587,
    secure: process.env.EMAIL_PORT === "465",
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
    },
});

/**
 * Core send function
 * @param {Object} options - { to, subject, html, text? }
 */
const sendEmail = async ({ to, subject, html, text }) => {
    try {
        const info = await transporter.sendMail({
            from: process.env.EMAIL_FROM || "GigSpark <noreply@gigspark.io>",
            to,
            subject,
            html,
            text: text || html.replace(/<[^>]*>/g, ""),
        });
        console.log(`📧 Email sent to ${to} — MessageId: ${info.messageId}`);
        return info;
    } catch (err) {
        // Non-blocking: log but don't crash the request
        console.error("❌ Email send failed:", err.message);
        return null;
    }
};

// ── Email Templates ───────────────────────────────────────────────────────────

const emailTemplates = {
    welcome: (name) => ({
        subject: "Welcome to GigSpark 🎉",
        html: `
      <div style="font-family:sans-serif;max-width:600px;margin:auto">
        <h2 style="color:#4f46e5">Welcome to GigSpark, ${name}!</h2>
        <p>Your account is ready. Start exploring skills, booking sessions, and growing your knowledge.</p>
        <a href="${process.env.CLIENT_URL}/dashboard"
           style="display:inline-block;background:#4f46e5;color:#fff;padding:12px 24px;border-radius:6px;text-decoration:none">
          Go to Dashboard
        </a>
        <p style="color:#888;font-size:12px;margin-top:24px">GigSpark — Connect. Learn. Grow.</p>
      </div>
    `,
    }),

    sessionConfirmed: (learnerName, tutorName, skill, scheduledAt) => ({
        subject: `Session Confirmed — ${skill}`,
        html: `
      <div style="font-family:sans-serif;max-width:600px;margin:auto">
        <h2 style="color:#4f46e5">Session Confirmed!</h2>
        <p>Hi ${learnerName},</p>
        <p>Your session with <strong>${tutorName}</strong> for <strong>${skill}</strong> is confirmed.</p>
        <p><strong>Date & Time:</strong> ${new Date(scheduledAt).toLocaleString()}</p>
        <a href="${process.env.CLIENT_URL}/sessions"
           style="display:inline-block;background:#4f46e5;color:#fff;padding:12px 24px;border-radius:6px;text-decoration:none">
          View Session
        </a>
      </div>
    `,
    }),

    paymentReceipt: (name, amount, currency, sessionId) => ({
        subject: "Payment Receipt — GigSpark",
        html: `
      <div style="font-family:sans-serif;max-width:600px;margin:auto">
        <h2 style="color:#4f46e5">Payment Successful ✅</h2>
        <p>Hi ${name},</p>
        <p>We've received your payment of <strong>${currency} ${amount}</strong>.</p>
        <p>Session ID: <code>${sessionId}</code></p>
        <a href="${process.env.CLIENT_URL}/sessions/${sessionId}"
           style="display:inline-block;background:#4f46e5;color:#fff;padding:12px 24px;border-radius:6px;text-decoration:none">
          View Session
        </a>
      </div>
    `,
    }),

    sessionCancelled: (name, skill, reason) => ({
        subject: `Session Cancelled — ${skill}`,
        html: `
      <div style="font-family:sans-serif;max-width:600px;margin:auto">
        <h2 style="color:#ef4444">Session Cancelled</h2>
        <p>Hi ${name},</p>
        <p>Your session for <strong>${skill}</strong> has been cancelled.</p>
        ${reason ? `<p>Reason: ${reason}</p>` : ""}
        <a href="${process.env.CLIENT_URL}/sessions"
           style="display:inline-block;background:#4f46e5;color:#fff;padding:12px 24px;border-radius:6px;text-decoration:none">
          Book Another Session
        </a>
      </div>
    `,
    }),
};

module.exports = { sendEmail, emailTemplates };
