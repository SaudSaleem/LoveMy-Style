import { NextResponse, type NextRequest } from "next/server";

const PUBLIC_PATHS = new Set(["/", "/login", "/signup", "/verify-email", "/coming-soon"]);

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (
    PUBLIC_PATHS.has(pathname) ||
    pathname.startsWith("/api") ||
    pathname.startsWith("/_next")
  ) {
    return NextResponse.next();
  }

  const response = await fetch(new URL("/api/current-user", request.url), {
    headers: {
      cookie: request.headers.get("cookie") ?? "",
    },
  });

  if (!response.ok) {
    console.log("Not authenticated, redirecting to login", response)
    return NextResponse.redirect(new URL("/login", request.url));
  }

  const data = (await response.json()) as {
    attributes?: {
      emailVerified?: boolean;
      profile?: { publicData?: { userType?: string } };
    };
  };

  if (!data?.attributes?.emailVerified) {
    return NextResponse.redirect(new URL("/verify-email", request.url));
  }

  const userType = data?.attributes?.profile?.publicData?.userType;

  if (userType === "client" && pathname.startsWith("/post-listing")) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  if (userType === "expert" && pathname.startsWith("/search")) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
