import NextAuth from 'next-auth';
import GoogleProvider from 'next-auth/providers/google';
import { MongoDBAdapter } from '@next-auth/mongodb-adapter';
import clientPromise from '@/lib/mongodb';

export const authOptions = {
    providers: [
        GoogleProvider({
            clientId: process.env.GOOGLE_FRONT_ID,
            clientSecret: process.env.GOOGLE_FRONT_SECRET,
            authorization: {
                params: {
                    prompt: 'select_account'
                }
            },
        }),
    ],
    adapter: MongoDBAdapter(clientPromise),
    cookies: {
        sessionToken: {
            name: process.env.NEXTAUTH_COOKIE_NAME,
            options: { httpOnly: true, sameSite: 'lax', path: '/' },
        },
    },
};

export default NextAuth(authOptions);
