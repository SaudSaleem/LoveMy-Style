// @ts-ignore
import getTrustedSdk from "@/lib/sharetribe.trustedSdk";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export async function GET() {
  const cookieStore = await cookies();
  try {
    const sdkTrusted = await getTrustedSdk(cookieStore);
    const response = await sdkTrusted.currentUser.show();
    const user = response.data?.data;
    const attributes = user?.attributes || {};
    const profile = attributes.profile || {};
    const publicData = profile.publicData || {};

    return NextResponse.json({
      id: user?.id,
      type: user?.type || "currentUser",
      attributes: {
        banned: Boolean(attributes.banned),
        deleted: Boolean(attributes.deleted),
        email: attributes.email ?? null,
        emailVerified: Boolean(attributes.emailVerified),
        state: attributes.state ?? null,
        profile: {
          displayName: profile.displayName ?? null,
          publicData: {
            userType: publicData.userType ?? null,
          },
        },
      },
    });
  } catch (e: any) {
    return NextResponse.json(
      { error: e?.message || "Unauthorized" },
      { status: e?.status || 401 }
    );
  }
}
