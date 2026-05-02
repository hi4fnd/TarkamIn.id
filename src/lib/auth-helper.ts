import { auth } from "@/lib/auth";
import { NextResponse } from "next/server";

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: string;
}

export async function requireAuth(): Promise<{ user: AuthUser } | { error: NextResponse }> {
  const session = await auth();
  if (!session?.user?.id) {
    return { error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }) };
  }
  return {
    user: {
      id: session.user.id,
      email: session.user.email || "",
      name: session.user.name || "",
      role: (session.user as any).role || "",
    },
  };
}
