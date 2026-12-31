import { NextResponse, type NextRequest } from "next/server";
import { getSearchIndex } from "@/lib/data/search";

export async function GET(request: NextRequest) {
  const group = request.nextUrl.searchParams.get("group") || undefined;
  const index = getSearchIndex(group);
  return NextResponse.json(index, {
    headers: {
      "Cache-Control":
        "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800",
    },
  });
}
