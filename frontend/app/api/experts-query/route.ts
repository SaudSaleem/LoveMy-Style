import { NextResponse } from "next/server";
import { serverSdk } from "@/lib/sharetribe.server";

type SharetribeImage = {
  type: string;
  id?: { uuid?: string };
  attributes?: {
    variants?: {
      default?: { url?: string };
      squareSmall?: { url?: string };
      squareSmall2x?: { url?: string };
    };
  };
};

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const pageParam = Number(searchParams.get("page") || "1");
    const perPageParam = Number(searchParams.get("perPage") || "24");

    const page = Number.isFinite(pageParam) && pageParam > 0 ? pageParam : 1;
    const perPage = Number.isFinite(perPageParam) && perPageParam > 0 ? perPageParam : 24;

    const response = await serverSdk.users.query(
      {
        page,
        perPage,
        // Uses Integration API extended data filtering when schema exists.
        pub_userType: "expert",
        include: ["profileImage"],
      } as any,
      // @ts-ignore
      {
        expand: true,
      }
    );

    const users = response.data?.data || [];
    const included = (response.data?.included || []) as SharetribeImage[];

    const experts = users
      .filter((user: any) => {
        const userType = user?.attributes?.profile?.publicData?.userType;
        return userType === "expert";
      })
      .map((user: any) => {
        const profile = user?.attributes?.profile || {};
        const profileImageId = user?.relationships?.profileImage?.data?.id?.uuid;
        const imageData = included.find(
          (item) => item.type === "image" && item.id?.uuid === profileImageId
        );

        const variants = imageData?.attributes?.variants;
        const imageUrl =
          variants?.squareSmall2x?.url ||
          variants?.squareSmall?.url ||
          variants?.default?.url ||
          "/images/expert/default.jpg";

        return {
          id: user?.id?.uuid || user?.id || profile?.displayName || "expert",
          name:
            profile?.displayName ||
            `${profile?.firstName || ""} ${profile?.lastName || ""}`.trim() ||
            "Expert",
          title: profile?.publicData?.title || profile?.publicData?.position || "",
          company: profile?.publicData?.company || "LoveMy Network",
          location: profile?.publicData?.location || "",
          image: imageUrl,
          verified: true,
        };
      });

    return NextResponse.json({
      data: experts,
      meta: response.data?.meta || null,
    });
  } catch (e: any) {
    return NextResponse.json(
      { error: e?.message || "Failed to fetch experts" },
      { status: e?.status || 500 }
    );
  }
}
