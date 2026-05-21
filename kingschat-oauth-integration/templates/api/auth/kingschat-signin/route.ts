import { NextRequest, NextResponse } from "next/server";

// GET /api/auth/kingschat-signin
// Kicks off the KingsChat OAuth flow by redirecting the user to accounts.kingsch.at
// with the params KingsChat's hosted UI expects.
export async function GET(_request: NextRequest) {
  try {
    const baseUrl = (process.env.NEXTAUTH_URL || "http://localhost:3000").replace(/\/$/, "");
    const redirectUri = `${baseUrl}/api/auth/kingschat-signin/callback`;

    const authUrl = new URL("https://accounts.kingsch.at/");
    authUrl.searchParams.set("client_id", "com.kingschat"); // shared web SDK client id
    authUrl.searchParams.set("post_redirect", "true");      // direct token delivery via POST
    authUrl.searchParams.set("scopes", '["kingschat"]');    // JSON-array string, not space-separated
    authUrl.searchParams.set("redirect_uri", redirectUri);

    return NextResponse.redirect(authUrl.toString());
  } catch (error) {
    console.error("KingsChat signin error:", error);
    const baseUrl = (process.env.NEXTAUTH_URL || "http://localhost:3000").replace(/\/$/, "");
    return NextResponse.redirect(`${baseUrl}/login?error=KingsChatError`);
  }
}
