import { getMatchSnapshot } from "../../../../lib/match-snapshot";
import { normalizeMatchDetails } from "../../../../lib/match-details";

function longStatus(short) {
  const value = String(short || "NS").toUpperCase();
  if (["LIVE", "1H", "2H", "HT", "ET", "BT", "P", "INT"].includes(value)) return "Match Live";
  if (value === "NS") return "Not Started";
  if (value === "POSTPONED") return "Postponed";
  if (value === "AET") return "After Extra Time";
  if (value === "PEN") return "After Penalties";
  return "Match Finished";
}

export async function GET(request, { params }) {
  const { id } = await params;
  const matches = await getMatchSnapshot();
  const match = matches.find(
    (item) => String(item?.fixture?.id) === String(id)
  );

  if (!match) {
    return Response.json(
      { response: [], errors: { message: "لم يتم العثور على المباراة" } },
      { status: 404 }
    );
  }

  const { events, stats, timeline, lineup } = normalizeMatchDetails(match);

  return Response.json({
    response: [
      {
        ...match,
        fixture: {
          ...match.fixture,
          status: {
            ...(match.fixture?.status || {}),
            long: longStatus(match.fixture?.status?.short),
          },
        },
        events,
        stats,
        lineup,
        timeline,
        video: null,
        eventId: match.externalId || match.fixture?.id,
        details: {
          ...(match.details || {}),
          events,
          statistics: stats,
        },
      },
    ],
  }, {
    headers: {
      "Cache-Control": "public, s-maxage=30, stale-while-revalidate=60",
    },
  });
}
