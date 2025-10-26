import NextAuth, {getServerSession} from 'next-auth'
import GoogleProvider from 'next-auth/providers/google'
import {MongoDBAdapter} from "@next-auth/mongodb-adapter";
import clientPromise from "@/lib/mongodb";
import {Admin} from "@/models/Admin";
import {mongooseConnect} from '@/lib/mongoose';

async function isAdminEmail(email) {
  mongooseConnect();
  return !! (await Admin.findOne({email}));
}

export const authOptions = {
    providers: [
        GoogleProvider({
            clientId: process.env.GOOGLE_ADMIN_ID,
            clientSecret: process.env.GOOGLE_ADMIN_SECRET,
            authorization: {
                params: {
                    prompt: "select_account"
                }
            },
        })

    ],
    adapter: MongoDBAdapter(clientPromise),
    cookies: {
        sessionToken: {
            name: process.env.NEXTAUTH_COOKIE_NAME,
            options: { httpOnly: true, sameSite: 'lax', path: '/' },
        },
    },
    callbacks: {
        async signIn({ user }) {
            const isAdmin = await isAdminEmail(user?.email);
            if (!isAdmin) return false;
            return true;
        },
        async session({ session }) {
            session.user.isAdmin = await isAdminEmail(session?.user?.email);
            return session;
        },
    },

};

export default NextAuth(authOptions);

export async function isAdminRequest(req,res) {
  const session = await getServerSession(req,res,authOptions);
  if (!(await isAdminEmail(session?.user?.email))) {
    res.status(401);
    res.end();
    throw 'not an admin';
  }
}
