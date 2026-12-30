export async function fetchCurrentsNews(
  language: string,
  pageSize: number
) {
  const apiKey = process.env.CURRENTS_API_KEY;

  if (!apiKey) {
    throw new Error("CURRENTS_API_KEY is missing");
  }

  const params = new URLSearchParams({
    language,
    page_size: String(pageSize),
  });

  const response = await fetch(
    `https://api.currentsapi.services/v1/latest-news?${params}`,
    {
      headers: {
        Authorization: `Bearer ${apiKey}`,
      },
      cache: "no-store",
    }
  );

  if (!response.ok) {
    throw new Error(`Currents API error: ${response.status}`);
  }

  return response.json();
}