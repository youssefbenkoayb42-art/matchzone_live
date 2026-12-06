export function normalizeMatchEvent(event, match) {
  const minute = event?.intTime ?? event?.time ?? null;
  const rawTeam = String(event?.strTeam || "");
  const homeName = String(match?.teams?.home?.name || "");
  const awayName = String(match?.teams?.away?.name || "");
  const homeFlag = String(event?.strHome || "").toLowerCase();
  const side = homeFlag === "yes"
    ? "home"
    : homeFlag === "no"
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

export function normalizeMatchStatistic(stat) {
  return {
    name: stat?.strStat || stat?.name || "إحصائية",
    home: stat?.intHome ?? stat?.home ?? null,
    away: stat?.intAway ?? stat?.away ?? null,
  };
}

export function normalizeMatchDetails(match) {
  const rawEvents = Array.isArray(match?.details?.events) ? match.details.events : [];
  const rawStats = Array.isArray(match?.details?.statistics) ? match.details.statistics : [];
  const events = rawEvents
    .map((event) => normalizeMatchEvent(event, match))
    .sort((a, b) => a.minute - b.minute);
  const stats = rawStats.map(normalizeMatchStatistic);

  return { events, stats, timeline: events, lineup: [] };
}
