import { mongooseConnect } from "@/lib/mongoose";
import { buffer } from "micro";
import { Order } from "@/models/Order";
import { Product } from "@/models/Product";
const stripe = require("stripe")(process.env.STRIPE_SK);

const endpointSecret = 'whsec_51c9ae4e4ed5a4abbb74dee44ca5bc60734407222e9c0ff4c3aa6ddd6b815c09'

export default async function handler(req, res) {
    await mongooseConnect();
    const sig = req.headers["stripe-signature"];
    let event;

    try {
        event = stripe.webhooks.constructEvent(await buffer(req), sig, endpointSecret);
    } catch (err) {
        console.error(err);
        return res.status(400).send(`Webhook Error: ${err.message}`);
    }

    switch (event.type) {
        case "checkout.session.completed":
            const data = event.data.object;
            const orderId = data.metadata.orderId;
            const paid = data.payment_status === "paid";

            if (orderId && paid) {
                const order = await Order.findByIdAndUpdate(orderId, { paid: true }, { new: true });

                for (const item of order.line_items) {
                    await Product.updateOne(
                        { _id: item.productId },
                        { $inc: { stock: -item.quantity } }
                    );
                }
            }
            break;

        default:
            console.log(`Unhandled event type ${event.type}`);
    }

    res.status(200).send("ok");
}

export const config = {
    api: { bodyParser: false },
};
