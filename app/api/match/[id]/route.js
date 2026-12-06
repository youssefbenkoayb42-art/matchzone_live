import { getMatchSnapshot } from "../../../../lib/match-snapshot";

function longStatus(short) {
  const value = String(short || "NS").toUpperCase();
  if (["LIVE", "1H", "2H", "HT", "ET", "BT", "P", "INT"].includes(value)) return "Match Live";
  if (value === "NS") return "Not Started";
  if (value === "POSTPONED") return "Postponed";
  if (value === "AET") return "After Extra Time";
  if (value === "PEN") return "After Penalties";
  return "Match Finished";
}

function normalizeEvent(event, match) {
  const minute = event?.intTime ?? event?.time ?? null;
  const rawTeam = String(event?.strTeam || "");
  const homeName = String(match?.teams?.home?.name || "");
  const awayName = String(match?.teams?.away?.name || "");
  const side = String(event?.strHome || "").toLowerCase() === "yes"
    ? "home"
    : String(event?.strHome || "").toLowerCase() === "no"
      ? "away"
      : rawTeam === homeName
        ? "home"
        : rawTeam === awayName
          ? "away"
          : "unknown";
  const detail = event?.strTimelineDetail || event?.strTimeline || event?.type || "حدث";
  return {
    id: event?.idTimeline || event?.idEvent || null,
    time: minute === null || minute === "" ? "—" : `${minute}'`,
    minute: Number.parseInt(minute, 10) || 0,
    team: side,
    teamName: rawTeam || (side === "home" ? homeName : side === "away" ? awayName : ""),
    type: detail,
    category: String(event?.strTimeline || event?.type || "").toLowerCase(),
    player: event?.strPlayer || event?.player || "",
    assist: event?.strAssist || event?.assist || "",
    comment: event?.strComment && event.strComment !== "NULL" ? event.strComment : "",
    playerImage: event?.strCutout || null,
  };
}

function normalizeStatistic(stat) {
  return {
    name: stat?.strStat || stat?.name || "إحصائية",
    home: stat?.intHome ?? stat?.home ?? null,
    away: stat?.intAway ?? stat?.away ?? null,
  };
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

  const rawEvents = Array.isArray(match.details?.events) ? match.details.events : [];
  const rawStats = Array.isArray(match.details?.statistics) ? match.details.statistics : [];
  const events = rawEvents
    .map((event) => normalizeEvent(event, match))
    .sort((a, b) => a.minute - b.minute);

  const stats = rawStats.map(normalizeStatistic);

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
        lineup: [],
        timeline: events,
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
