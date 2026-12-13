import { NextResponse } from "next/server";
import { auth, currentUser } from "@clerk/nextjs/server";
import Stripe from "stripe";

const stripe = process.env.STRIPE_SECRET_KEY 
  ? new Stripe(process.env.STRIPE_SECRET_KEY, {
      apiVersion: "2025-01-27" as any,
    })
  : null;

export async function POST(req: Request) {
  try {
    if (!stripe) {
      return new NextResponse("Stripe not configured", { status: 500 });
    }
    const { userId } = await auth();
    const user = await currentUser();

    if (!userId || !user) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const { plan } = await req.json();

    if (!plan) {
      return new NextResponse("Plan is required", { status: 400 });
    }

    // Map plan names to Stripe Price IDs
    const priceIds: Record<string, string> = {
      basic: "price_basic_id",
      pro: "price_pro_id",
    };

    const priceId = priceIds[plan.toLowerCase()];

    if (!priceId) {
      return new NextResponse("Invalid plan", { status: 400 });
    }

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      line_items: [
        {
          price: priceId,
          quantity: 1,
        },
      ],
      mode: "subscription",
      success_url: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard?success=true`,
      cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/?canceled=true`,
      metadata: {
        userId,
      },
      customer_email: user.emailAddresses[0].emailAddress,
    });

    return NextResponse.json({ url: session.url });
  } catch (error) {
    console.error("[STRIPE_CHECKOUT_ERROR]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}
