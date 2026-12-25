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

    const { data } = await adminClient()
      .from("profiles")
      .select("stripe_customer_id")
      .eq("id", user.id)
      .single();

    if (!data?.stripe_customer_id) {
      return res.status(400).json({ error: "No Stripe customer found." });
    }

    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

    const session = await stripe.billingPortal.sessions.create({
      customer: data.stripe_customer_id,
      return_url: process.env.SITE_URL
    });

    return res.status(200).json({ url: session.url });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};
