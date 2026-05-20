import Transaction from "../models/Transaction.js";
import Stripe from 'stripe'
import { fulfillTransaction } from "../utils/fulfillTransaction.js";


const plans = [
    {
        _id: "basic",
        name: "Basic",
        price: 10,
        credits: 100,
        features: ['100 text generations', '50 image generations', 'Standard support', 'Access to basic models']
    },
    {
        _id: "pro",
        name: "Pro",
        price: 20,
        credits: 500,
        features: ['500 text generations', '200 image generations', 'Priority support', 'Access to pro models', 'Faster response time']
    },
    {
        _id: "premium",
        name: "Premium",
        price: 30,
        credits: 1000,
        features: ['1000 text generations', '500 image generations', '24/7 VIP support', 'Access to premium models', 'Dedicated account manager']
    }
]

// API Controller for getting all plans
export const getPlans = async (req, res) => {
    try {
        res.json({success: true, plans})
    } catch (error) {
        res.json({success: false, message: error.message})
    }
}

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY)

// API Controller for purchasing a plan
export const purchasePlans = async (req, res) => {
        try {
            const { planId } = req.body
            const userID = req.user._id
            const plan = plans.find(plan => plan._id === planId)

            if(!plan){
                return res.json({ success: false, message: "Invalid plan" })
            }

            // Create new Transaction
            const transaction = await Transaction.create({
                userId: userID,
                planId: plan._id,
                amount: plan.price,
                credits: plan.credits,
                isPaid: false
            })

            const {origin} = req.headers;

            const session = await stripe.checkout.sessions.create({
                line_items: [
                  {
                    price_data: {
                        currency: "usd",
                        unit_amount: plan.price * 100,
                        product_data: {
                            name: plan.name
                        }
                    },
                    quantity: 1,
                  },
                ],
                mode: 'payment',
                success_url: `${origin}/loading?session_id={CHECKOUT_SESSION_ID}`,
                cancel_url: `${origin}`,
                metadata: {transactionId: transaction._id.toString(), appId: 'QuickGPT'},
                expires_at: Math.floor(Date.now() / 1000) + 30 * 60, //Expires in 30 minutes
              });

              res.json({success: true, url: session.url})
            
        } catch (error) {
            res.json({success: false, message: error.message})
        }
}

// Confirm payment after Stripe redirect (works when webhooks cannot reach localhost)
export const verifyPurchase = async (req, res) => {
    try {
        const { sessionId } = req.body;
        if (!sessionId) {
            return res.json({ success: false, message: "Missing session id" });
        }

        const session = await stripe.checkout.sessions.retrieve(sessionId);

        if (session.payment_status !== "paid") {
            return res.json({ success: false, message: "Payment not completed" });
        }

        const { transactionId, appId } = session.metadata || {};
        if (appId !== "QuickGPT" || !transactionId) {
            return res.json({ success: false, message: "Invalid checkout session" });
        }

        const transaction = await Transaction.findById(transactionId);
        if (!transaction || transaction.userId.toString() !== req.user._id.toString()) {
            return res.json({ success: false, message: "Transaction not found" });
        }

        const result = await fulfillTransaction(transactionId);

        res.json({
            success: true,
            creditsAdded: result.fulfilled ? result.credits : 0,
            alreadyFulfilled: !result.fulfilled,
        });
    } catch (error) {
        res.json({ success: false, message: error.message });
    }
}