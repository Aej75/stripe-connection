import "dotenv/config";
import Stripe from "stripe";
import express from "express";

if (!process.env.STRIPE_SECRET_KEY) {
    console.error("Missing STRIPE_SECRET_KEY in environment.");
    process.exit(1);
}

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
    apiVersion: "2020-08-27",
});

const app = express();
app.use(express.json());

app.get("/", (req, res) => {
    res.send({ success: true, message: "Stripe backend running" });
});

// ✅ 1. Connection Token (already correct)
app.get("/connectionToken", async (req, res) => {
    try {
        const token = await stripe.terminal.connectionTokens.create();
        res.send({
            success: true,
            data: token.secret,
        });
    } catch (err) {
        console.error(err);
        res.status(500).send({ success: false, error: err.message });
    }
});

// ✅ 2. Create PaymentIntent (THIS WAS MISSING)
app.post("/create-payment-intent", async (req, res) => {
    try {
        const { amount, currency } = req.body;

        const paymentIntent = await stripe.paymentIntents.create({
            amount: amount ?? 1000, // default: 10.00
            currency: currency ?? "usd",
            // 🚨 REQUIRED for Terminal / Tap to Pay
            payment_method_types: ["card_present"],
            capture_method: "automatic",
        });

        res.send({
            success: true,
            clientSecret: paymentIntent.client_secret,
        });
    } catch (err) {
        console.error(err);
        res.status(500).send({ success: false, error: err.message });
    }
});



const port = process.env.PORT || 8000;
app.listen(port, () => {
    console.log(`Server started on http://localhost:${port}`);
});
