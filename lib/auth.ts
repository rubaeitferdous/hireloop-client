import { betterAuth } from "better-auth"
import { MongoClient } from "mongodb"
import { mongodbAdapter } from "@better-auth/mongo-adapter"

const DEFAULT_DB_URI =
  "mongodb+srv://hireloopdbAdmin:4fBXKjzIufvDDHbd@cluster0.lldqhrj.mongodb.net/"
const uri = process.env.BETTER_AUTH_DB_URI || process.env.MONGODB_URI || DEFAULT_DB_URI

const DEFAULT_SECRET = "76Enki7Aed8GGlP5TV8iJAgCIVLCqTGj"
const secret = process.env.BETTER_AUTH_SECRET || process.env.AUTH_SECRET || DEFAULT_SECRET

// Prevent multiple MongoClient instances in serverless/development
declare global {
  var _mongoClient: MongoClient | undefined
}

let client: MongoClient
if (!global._mongoClient) {
  global._mongoClient = new MongoClient(uri)
}
client = global._mongoClient

const db = client.db("hireloopdb")

const googleClientId =
  process.env.GOOGLE_CLIENT_ID || process.env.GOOGLE_OAUTH_CLIENT_ID
const googleClientSecret =
  process.env.GOOGLE_CLIENT_SECRET || process.env.GOOGLE_OAUTH_CLIENT_SECRET

const PRODUCTION_CLIENT_URL = "https://hireloop-client-ivory.vercel.app"

const baseURL =
  process.env.BETTER_AUTH_URL ||
  process.env.NEXT_PUBLIC_APP_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : undefined) ||
  (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : undefined) ||
  (process.env.NODE_ENV === "production" ? PRODUCTION_CLIENT_URL : undefined) ||
  "http://localhost:3000"

export const auth = betterAuth({
  secret,
  baseURL,
  trustedOrigins: [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
    "https://hireloop-client-ivory.vercel.app",
    "https://*.vercel.app",
    ...(process.env.NEXT_PUBLIC_APP_URL ? [process.env.NEXT_PUBLIC_APP_URL] : []),
    ...(process.env.BETTER_AUTH_URL ? [process.env.BETTER_AUTH_URL] : []),
    ...(process.env.VERCEL_URL ? [`https://${process.env.VERCEL_URL}`] : []),
    ...(process.env.VERCEL_PROJECT_PRODUCTION_URL ? [`https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`] : []),
  ],
  database: mongodbAdapter(db, {
    client,
  }),
  emailAndPassword: {
    enabled: true,
  },
  user: {
    additionalFields: {
      role: {
        type: ["seeker", "recruiter", "employer", "admin"],
        required: false,
        defaultValue: "seeker",
        input: true,
        returned: true,
      },
    },
  },
  ...(googleClientId && googleClientSecret
    ? {
        socialProviders: {
          google: {
            clientId: googleClientId,
            clientSecret: googleClientSecret,
          },
        },
      }
    : {}),
})
