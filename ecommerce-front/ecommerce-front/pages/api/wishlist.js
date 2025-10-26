import { mongooseConnect } from "@/lib/mongoose";
import { getServerSession } from "next-auth";
import { authOptions } from "@/pages/api/auth/[...nextauth]";
import { WishedProduct } from "@/models/WishedProduct";

export default async function handle(req, res) {
    await mongooseConnect();

    const session = await getServerSession(req, res, authOptions);

    if (!session?.user) {
        res.status(401).json({ error: "You must be logged in to use the wishlist" });
        return;
    }

    const { user } = session;

    if (req.method === "POST") {
        const { product } = req.body;
        const wishedDoc = await WishedProduct.findOne({ userEmail: user.email, product });

        if (wishedDoc) {
            await WishedProduct.findByIdAndDelete(wishedDoc._id);
            res.json({ removed: true });
        } else {
            await WishedProduct.create({ userEmail: user.email, product });
            res.json({ created: true });
        }
    }

    if (req.method === "GET") {
        const wishedItems = await WishedProduct.find({ userEmail: user.email }).populate("product");
        res.json(wishedItems);
    }
}
