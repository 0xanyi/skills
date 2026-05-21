import { NextResponse } from "next/server";

// GET /api/test/kingschat-debug
// Sanity-check endpoint while wiring up KingsChat. Returns the computed callback URL and a
// pre-built authorization URL. DELETE THIS BEFORE PRODUCTION.
export async function GET() {
  const baseUrl = (process.env.NEXTAUTH_URL || "http://localhost:3000").replace(/\/$/, "");
  const callbackUrl = `${baseUrl}/api/auth/kingschat-signin/callback`;
  const authUrl = new URL("https://accounts.kingsch.at/");
  authUrl.searchParams.set("client_id", "com.kingschat");
  authUrl.searchParams.set("post_redirect", "true");
  authUrl.searchParams.set("scopes", '["kingschat"]');
  authUrl.searchParams.set("redirect_uri", callbackUrl);

  return NextResponse.json({
    NEXTAUTH_URL: process.env.NEXTAUTH_URL,
    baseUrl,
    callbackUrl,
    authUrl: authUrl.toString(),
    profileApi: "https://connect.kingsch.at/developer/api/profile",
  });
}
