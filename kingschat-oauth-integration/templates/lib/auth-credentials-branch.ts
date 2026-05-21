// This is NOT a standalone file — it's a snippet to paste into the top of your
// CredentialsProvider's authorize() in src/lib/auth.ts. The branch detects the
// "KINGSCHAT_TEMP_AUTH_" prefixed password produced by the session bridge, validates
// the embedded user id + timestamp (5-minute TTL), and returns the user object.
//
// If the prefix is not present, fall through to your normal email + password handling.
//
// Required imports already in your auth.ts:
//   import { db } from "./db";

/* eslint-disable @typescript-eslint/no-explicit-any */

async function kingsChatTempAuthBranch(credentials: any) {
  if (
    typeof credentials?.password !== "string" ||
    !credentials.password.startsWith("KINGSCHAT_TEMP_AUTH_")
  ) {
    return null; // fall through to normal credentials flow
  }

  const tempToken = credentials.password.replace("KINGSCHAT_TEMP_AUTH_", "");
  let data: { userId: string; email: string; timestamp: number };
  try {
    data = JSON.parse(Buffer.from(tempToken, "base64url").toString());
  } catch {
    return null;
  }

  // 5-minute TTL — prevents replay of a leaked bridge URL.
  if (Date.now() - data.timestamp > 5 * 60 * 1000) return null;

  // Lazy import to keep this snippet copy-pasteable.
  const { db } = await import("./db");
  const user = await db.user.findUnique({
    where: { id: data.userId, email: credentials.email as string },
  });
  if (!user || !user.kingsChatId) return null;

  return {
    id: user.id,
    email: user.email,
    name: `${user.firstName} ${user.lastName}`.trim(),
    firstName: user.firstName,
    lastName: user.lastName,
    role: user.role,
    isVerified: user.isVerified,
    avatar: user.avatar,
    kingsChatId: user.kingsChatId,
  };
}

// Example usage inside CredentialsProvider.authorize():
//
//   async authorize(credentials) {
//     const kc = await kingsChatTempAuthBranch(credentials);
//     if (kc) return kc;
//
//     // ... your existing email+password logic ...
//   }
