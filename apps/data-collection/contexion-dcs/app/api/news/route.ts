import { fetchCurrentsNews } from "@/lib/providers/currents";
import { getErrorMessage } from "@/lib/utils/errors";

export async function GET(request: Request) {
  // 1. Security
  const accessToken = process.env.DCS_ACCESS_TOKEN;
  const requestToken = request.headers.get("x-dcs-token");

  if (!accessToken) {
    return Response.json(
      { error: "DCS access token is not configured" },
      { status: 500 }
    );
  }

  if (requestToken !== accessToken) {
    return Response.json(
      { error: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    // 2. Read query parameters
    const { searchParams } = new URL(request.url);

    const language = searchParams.get("language") || "en";

    const requestedPageSize = Number(
      searchParams.get("pageSize") || 5
    );

    const pageSize = Math.min(
      Math.max(
        Number.isInteger(requestedPageSize) ? requestedPageSize : 5,
        1
      ),
      20
    );

    // 3. Fetch provider data
    const data = await fetchCurrentsNews(
      language,
      pageSize
    );

    // 4. Normalize data
    if (!Array.isArray(data.news)) {
      throw new Error("Invalid response structure from Currents");
    }

    const articles = data.news.map((item: any) => ({
      title: item.title,
      description: item.description,
      url: item.url,
      source: item.author,
      publishedAt: item.published,
      language: item.language,
    }));

    // 5. Return unified response
    return Response.json({
      provider: "currents",
      count: articles.length,
      articles,
    });

  } catch (error) {
    console.error("DCS Error:", error);

    return Response.json(
      {
        error: "Failed to collect news",
        message: getErrorMessage(error),
      },
      { status: 502 }
    );
  }
}