// @ts-ignore
import getTrustedSdk from "@/lib/sharetribe.trustedSdk";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const cookieStore = await cookies();
  try {
    const { searchParams } = new URL(request.url);
    const transactionId = searchParams.get("transactionId");

    if (!transactionId) {
      return NextResponse.json(
        { error: "Missing transactionId" },
        { status: 400 }
      );
    }

    const sdkTrusted = await getTrustedSdk(cookieStore);
    const sdkResponse = await sdkTrusted.transactions.show({
      id: transactionId as any,
      include: [
        "listing",
        "listing.images",
        "provider",
        "provider.profileImage",
        "booking",
        "messages",
        "messages.sender",
        "messages.sender.profileImage",
        "customer",
        "customer.profileImage",
      ],
    });

    return NextResponse.json(sdkResponse.data);
  } catch (e: any) {
    const error = e.data?.errors?.[0];
    console.error("CONFLICT REASON:", error?.code);
    console.error("FULL ERROR DETAILS:", e?.data?.errors);
    return NextResponse.json({ error: e || "Forbidden" }, { status: e?.status || 403 });
  }
}
