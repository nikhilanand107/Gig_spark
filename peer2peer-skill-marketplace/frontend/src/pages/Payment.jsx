import React, { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { useChat } from "../context/ChatContext";
import sessionService from "../services/sessionService";

const DEMO_SESSION = {
    id: "sess-demo",
    tutor: { _id: "t1", name: "Sarah Chen", skill: "React & Node.js" },
    date: "March 5, 2026",
    time: "3:00 PM",
    duration: "60 min",
    total: 45,
};

const Payment = () => {
    const { sessionId } = useParams();
    const navigate = useNavigate();
    const { getOrCreateConversation } = useChat();
    const [method, setMethod] = useState("card");
    const [card, setCard] = useState({ number: "", name: "", expiry: "", cvc: "" });
    const [loading, setLoading] = useState(false);
    const [paid, setPaid] = useState(false);
    const [session, setSession] = useState(DEMO_SESSION);

    React.useEffect(() => {
        if (sessionId && sessionId !== "sess-demo") {
            sessionService.getSessionById(sessionId).then((data) => {
                if (data) {
                    setSession({
                        ...data,
                        tutor: data.tutor || { name: "Expert Tutor" },
                        date: new Date(data.scheduledAt).toLocaleDateString(),
                        time: new Date(data.scheduledAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
                        duration: `${data.duration} min`,
                        total: data.price
                    });
                }
            });
        }
    }, [sessionId]);

    const handleMessageTutor = async () => {
        const tObj = session.tutor || {};
        const tutorId = String(tObj?._id || tObj?.id || "");
        console.log("Attempting to message tutor:", tutorId, tObj);
        if (tutorId) {
            setLoading(true);
            try {
                await getOrCreateConversation(tutorId);
                console.log("Chat initialized successfully");
                navigate("/chat");
            } catch (err) {
                console.error("Chat initiation failed:", err);
                toast.error("Failed to start chat. Please try again.");
            } finally {
                setLoading(false);
            }
        } else {
            toast.error("Tutor information missing. Cannot start chat.");
        }
    };

    const handleCardChange = (e) => {
        let { name, value } = e.target;
        if (name === "number") value = value.replace(/\D/g, "").slice(0, 16).replace(/(.{4})/g, "$1 ").trim();
        if (name === "expiry") value = value.replace(/\D/g, "").slice(0, 4).replace(/(.{2})/, "$1/").trim();
        if (name === "cvc") value = value.replace(/\D/g, "").slice(0, 3);
        setCard((c) => ({ ...c, [name]: value }));
    };

    const handlePay = async (e) => {
        e.preventDefault();
        if (method === "card" && (!card.number || !card.name || !card.expiry || !card.cvc)) {
            toast.error("Please fill in all card details.");
            return;
        }
        setLoading(true);
        await new Promise((r) => setTimeout(r, 1800));
        if (sessionId && sessionId !== "sess-demo") {
            try {
                await sessionService.paySession(sessionId);
                console.log("Session marked as paid");
            } catch (err) {
                console.error("Failed to mark session as paid:", err);
            }
        }
        setLoading(false);
        setPaid(true);
    };

    if (paid) {
        return (
            <div className="page-container py-20 flex items-center justify-center animate-fade-in">
                <div className="bg-white rounded-4xl shadow-card p-12 max-w-md w-full text-center">
                    <div className="w-20 h-20 rounded-full bg-emerald-100 flex items-center justify-center text-5xl mx-auto mb-6">✅</div>
                    <h2 className="text-3xl font-black text-gray-900 mb-3">Payment Successful!</h2>
                    <p className="text-gray-500 mb-2">Your session with <span className="font-semibold text-gray-800">{session.tutor.name}</span> is confirmed.</p>
                    <p className="text-sm text-gray-400 mb-8">{session.date} at {session.time} · {session.duration}</p>
                    <div className="bg-gray-50 rounded-2xl p-4 mb-8 text-sm">
                        <div className="flex justify-between mb-2"><span className="text-gray-500">Amount paid</span><span className="font-bold text-gray-900">${session.total}.00</span></div>
                        <div className="flex justify-between"><span className="text-gray-500">Booking ID</span><span className="font-mono text-xs text-gray-600">{sessionId || "SESS-001"}</span></div>
                    </div>
                    <div className="space-y-3">
                        <button onClick={() => navigate("/dashboard")} className="btn-primary w-full">Go to Dashboard →</button>
                        <button onClick={handleMessageTutor} disabled={loading} className="btn-secondary w-full">
                            {loading ? "Initializing Chat..." : "Message Tutor"}
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="page-container py-12 animate-fade-in">
            <div className="max-w-2xl mx-auto">
                <h1 className="text-3xl font-black text-gray-900 mb-2">Secure Payment</h1>
                <p className="text-gray-500 mb-8">Powered by 256-bit SSL encryption 🔒</p>

                <div className="grid md:grid-cols-5 gap-6">
                    {/* Payment form (3/5) */}
                    <div className="md:col-span-3 space-y-4">
                        {/* Method selector */}
                        <div className="flex gap-3">
                            {[["card", "💳", "Card"], ["paypal", "🅿️", "PayPal"], ["upi", "📱", "UPI"]].map(([val, emoji, lbl]) => (
                                <button key={val} type="button" onClick={() => setMethod(val)}
                                    className={`flex-1 py-3 rounded-2xl border-2 flex flex-col items-center gap-1 transition-all text-sm font-medium ${method === val ? "border-primary-400 bg-primary-50 text-primary-700" : "border-gray-200 text-gray-600 hover:border-primary-200"}`}>
                                    <span className="text-xl">{emoji}</span>{lbl}
                                </button>
                            ))}
                        </div>

                        {method === "card" && (
                            <form onSubmit={handlePay} className="card p-6 space-y-4">
                                <div>
                                    <label className="label">Card number</label>
                                    <input name="number" value={card.number} onChange={handleCardChange} className="input-field font-mono" placeholder="1234 5678 9012 3456" />
                                </div>
                                <div>
                                    <label className="label">Cardholder name</label>
                                    <input name="name" value={card.name} onChange={handleCardChange} className="input-field" placeholder="Jane Doe" />
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="label">Expiry</label>
                                        <input name="expiry" value={card.expiry} onChange={handleCardChange} className="input-field font-mono" placeholder="MM/YY" />
                                    </div>
                                    <div>
                                        <label className="label">CVC</label>
                                        <input name="cvc" value={card.cvc} onChange={handleCardChange} className="input-field font-mono" placeholder="123" />
                                    </div>
                                </div>
                                <button type="submit" disabled={loading} className="btn-primary w-full py-4">
                                    {loading ? (
                                        <span className="flex items-center justify-center gap-2">
                                            <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" /></svg>
                                            Processing...
                                        </span>
                                    ) : `Pay $${session.total}.00`}
                                </button>
                            </form>
                        )}
                        {method !== "card" && (
                            <div className="card p-8 text-center">
                                <div className="text-5xl mb-4">{method === "paypal" ? "🅿️" : "📱"}</div>
                                <p className="font-semibold text-gray-900 mb-2">Redirecting to {method === "paypal" ? "PayPal" : "UPI"}...</p>
                                <p className="text-gray-500 text-sm mb-6">You'll complete payment on the external platform.</p>
                                <button onClick={handlePay} disabled={loading} className="btn-primary w-full">Continue with {method === "paypal" ? "PayPal" : "UPI"}</button>
                            </div>
                        )}
                    </div>

                    {/* Order summary (2/5) */}
                    <div className="md:col-span-2 space-y-4">
                        <div className="card p-5">
                            <h3 className="font-bold text-gray-900 mb-4">Order Summary</h3>
                            <div className="space-y-3 text-sm">
                                <div className="flex justify-between"><span className="text-gray-500">Tutor</span><span className="font-semibold text-right">{session.tutor.name}</span></div>
                                <div className="flex justify-between"><span className="text-gray-500">Date</span><span>{session.date}</span></div>
                                <div className="flex justify-between"><span className="text-gray-500">Time</span><span>{session.time}</span></div>
                                <div className="flex justify-between"><span className="text-gray-500">Duration</span><span>{session.duration}</span></div>
                                <div className="flex justify-between font-bold text-base pt-3 border-t border-gray-100">
                                    <span>Total</span><span className="text-primary-600">${session.total}.00</span>
                                </div>
                            </div>
                        </div>
                        <div className="bg-emerald-50 rounded-2xl p-4 text-xs text-emerald-700">
                            <p className="font-semibold mb-1">🛡️ Buyer Protection</p>
                            <p>If your session doesn't happen, you get a full refund. No questions asked.</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Payment;
