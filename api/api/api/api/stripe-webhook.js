const Stripe = require("stripe");
const { buffer } = require("micro");
const { adminClient } = require("./_supabase");

module.exports = async (req, res) => {
  if (req.method !== "POST") {
    return res.status(405).send("Method not allowed");
  }

  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
  let event;

  try {
    const raw = await buffer(req);
    event = stripe.webhooks.constructEvent(
      raw,
      req.headers["stripe-signature"],
      process.env.STRIPE_WEBHOOK_SECRET
    );
  } catch (error) {
    return res.status(400).send(`Webhook Error: ${error.message}`);
  }

  const db = adminClient();

  try {
    if (event.type === "checkout.session.completed") {
      const session = event.data.object;
      const userId = session.client_reference_id;

      if (userId) {
        await db.from("profiles").upsert({
          id: userId,
          stripe_customer_id: session.customer,
          plan: "pro",
          subscription_status: "active"
        });
      }
    }

    if (event.type.startsWith("customer.subscription.")) {
      const sub = event.data.object;
      const userId = sub.metadata?.supabase_user_id;

      if (userId) {
        const active = ["active", "trialing"].includes(sub.status);

        await db.from("profiles").upsert({
          id: userId,
          stripe_customer_id: sub.customer,
          plan: active ? "pro" : "free",
          subscription_status: sub.status
        });
      }
    }

    return res.status(200).json({ received: true });
  } catch (error) {
    return res.status(500).send(error.message);
  }
};

module.exports.config = { api: { bodyParser: false } };
