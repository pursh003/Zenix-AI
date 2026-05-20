import Stripe from "stripe";
import { fulfillTransaction } from "../utils/fulfillTransaction.js";

export const stripeWebhooks = async (request, response) => {
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY)
    const sig = request.headers["stripe-signature"]

    let event;

    try {
        event = stripe.webhooks.constructEvent(request.body, sig, process.env.STRIPE_WEBHOOK_SECRET)
    } catch (error) {
        return response.status(400).send(`Webhook Error: ${error.message}`)
    }

    try {
        switch (event.type) {
            case "checkout.session.completed": {
                const session = event.data.object;
                const { transactionId, appId } = session.metadata || {};

                if (appId === "QuickGPT" && transactionId) {
                    await fulfillTransaction(transactionId);
                }
                break;
            }

            default:
                console.log("Unhandled event type:", event.type)
                break;
        }
        response.json({ received: true })
    } catch (error) {
        console.error("Webhook processing error:", error)
        response.status(500).send("Internal Server Error")
    }
}