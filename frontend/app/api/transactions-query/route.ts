// @ts-ignore
import getTrustedSdk from "@/lib/sharetribe.trustedSdk";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

const ALLOWED_ONLY = new Set(["order", "sale"]);

export async function GET(request: Request) {
  const cookieStore = await cookies();
  try {
    const { searchParams } = new URL(request.url);
    const only = searchParams.get("only") || "order";

    if (!ALLOWED_ONLY.has(only)) {
      return NextResponse.json({ error: "Invalid only parameter" }, { status: 400 });
    }

    const page = searchParams.get("page");
    const perPage = searchParams.get("perPage");
    const sort = searchParams.get("sort") || undefined;

    const sdkTrusted = await getTrustedSdk(cookieStore);
    const sdkResponse = await sdkTrusted.transactions.query({
      only,
      include: [
        "listing",
        "listing.images",
        "provider",
        "provider.profileImage",
        "customer",
        "customer.profileImage",
        "booking",
      ],
      ...(page ? { page: Number(page) } : {}),
      ...(perPage ? { perPage: Number(perPage) } : {}),
      ...(sort ? { sort } : {}),
    });

    return NextResponse.json(sdkResponse.data);
  } catch (e: any) {
    const error = e.data?.errors?.[0];
    console.error("CONFLICT REASON:", error?.code);
    console.error("FULL ERROR DETAILS:", e?.data?.errors);
    return NextResponse.json({ error: e || "Forbidden" }, { status: e?.status || 403 });
  }
}
