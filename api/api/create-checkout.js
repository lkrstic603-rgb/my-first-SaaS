const Stripe = require("stripe");
const { getUser, adminClient } = require("./_supabase");

module.exports = async (req, res) => {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const user = await getUser(req);
    if (!user) {
      return res.status(401).json({ error: "Please log in first." });
    }

    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
    const db = adminClient();

    const { data: profile } = await db
      .from("profiles")
      .select("stripe_customer_id")
      .eq("id", user.id)
      .single();

    let customerId = profile?.stripe_customer_id;

    if (!customerId) {
      const customer = await stripe.customers.create({
        email: user.email,
        metadata: { supabase_user_id: user.id }
      });

      customerId = customer.id;

      await db.from("profiles").upsert({
        id: user.id,
        stripe_customer_id: customerId
      });
    }

    const session = await stripe.checkout.sessions.create({
      mode: "subscription",
      customer: customerId,
      line_items: [{
        price: process.env.STRIPE_PRICE_ID,
        quantity: 1
      }],
      success_url: `${process.env.SITE_URL}/?checkout=success`,
      cancel_url: `${process.env.SITE_URL}/?checkout=cancelled`,
      client_reference_id: user.id,
      subscription_data: {
        metadata: { supabase_user_id: user.id }
      }
    });

    return res.status(200).json({ url: session.url });

  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};
