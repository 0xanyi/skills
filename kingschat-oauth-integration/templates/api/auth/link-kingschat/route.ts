import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { z } from "zod";

// /api/auth/link-kingschat
// Lets an already-signed-in user link or unlink their KingsChat account without re-auth.
// Linking is typically called after a successful KingsChat OAuth flow that the client kicks
// off in a popup. Unlinking requires a password to be set so the user can still log in.

const schema = z.object({
  action: z.enum(["link", "unlink"]),
  kingschatId: z.string().optional(),
  kingschatUsername: z.string().optional(),
});

export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { action, kingschatId, kingschatUsername } = schema.parse(await request.json());
    const user = await db.user.findUnique({ where: { id: session.user.id } });
    if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });

    if (action === "link") {
      if (!kingschatId) {
        return NextResponse.json({ error: "Kingschat ID is required for linking" }, { status: 400 });
      }
      const conflict = await db.user.findFirst({
        where: { kingsChatId: kingschatId, NOT: { id: session.user.id } },
      });
      if (conflict) {
        return NextResponse.json(
          { error: "This KingsChat account is already linked to another user" },
          { status: 409 }
        );
      }
      const updated = await db.user.update({
        where: { id: session.user.id },
        data: { kingsChatId: kingschatId, kingsChatUsername: kingschatUsername ?? undefined },
      });
      return NextResponse.json({
        message: "KingsChat account linked",
        user: { id: updated.id, kingsChatId: updated.kingsChatId },
      });
    }

    // unlink
    if (!user.kingsChatId) {
      return NextResponse.json({ error: "No KingsChat account linked" }, { status: 400 });
    }
    if (!user.passwordHash) {
      return NextResponse.json(
        { error: "Set a password before unlinking your KingsChat account" },
        { status: 400 }
      );
    }
    const updated = await db.user.update({
      where: { id: session.user.id },
      data: { kingsChatId: null, kingsChatUsername: null },
    });
    return NextResponse.json({
      message: "KingsChat account unlinked",
      user: { id: updated.id, kingsChatId: updated.kingsChatId },
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: "Invalid request", details: error.issues }, { status: 400 });
    }
    console.error("link-kingschat error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

// GET — return current link status for the signed-in user.
export async function GET() {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const user = await db.user.findUnique({
    where: { id: session.user.id },
    select: { id: true, email: true, firstName: true, lastName: true, kingsChatId: true },
  });
  if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });

  return NextResponse.json({
    user: { ...user, kingsChatConnected: !!user.kingsChatId },
  });
}
