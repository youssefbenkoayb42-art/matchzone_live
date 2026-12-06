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
  const detail = String(event?.strTimelineDetail || event?.strTimeline || event?.type || "حدث");
  const labels = {
    "normal goal": "هدف",
    "own goal": "هدف عكسي",
    "penalty goal": "هدف من ركلة جزاء",
    "yellow card": "بطاقة صفراء",
    "red card": "بطاقة حمراء",
    "second yellow": "بطاقة صفراء ثانية",
    "substitution 1": "تبديل",
    "substitution": "تبديل",
    "missed penalty": "ركلة جزاء ضائعة",
    "goal": "هدف",
    "card": "بطاقة",
    "subst": "تبديل",
  };
  const comments = { foul: "مخالفة", handball: "لمسة يد", offside: "تسلل" };

  return {
    id: event?.idTimeline || event?.idEvent || null,
    time: minute === null || minute === "" ? "—" : `${minute}'`,
    minute: Number.parseInt(minute, 10) || 0,
    team: side,
    teamName: rawTeam || (side === "home" ? homeName : side === "away" ? awayName : ""),
    type: labels[detail.toLowerCase()] || detail,
    category: String(event?.strTimeline || event?.type || "").toLowerCase(),
    player: event?.strPlayer || event?.player || "",
    assist: event?.strAssist || event?.assist || "",
    comment: event?.strComment && event.strComment !== "NULL"
      ? (comments[String(event.strComment).toLowerCase()] || event.strComment)
      : "",
    playerImage: event?.strCutout || null,
  };
}

export function normalizeMatchStatistic(stat) {
  const rawName = String(stat?.strStat || stat?.name || "إحصائية");
  const labels = {
    expected_goals: "الأهداف المتوقعة",
    "passes accurate": "التمريرات الناجحة",
    "total passes": "إجمالي التمريرات",
    "shots insidebox": "تسديدات داخل منطقة الجزاء",
    "shots outsidebox": "تسديدات خارج منطقة الجزاء",
    "blocked shots": "التسديدات المحجوبة",
    "shots on target": "التسديدات على المرمى",
    "shots off target": "التسديدات خارج المرمى",
    "ball possession": "الاستحواذ",
    corners: "الركنيات",
    fouls: "الأخطاء",
    offsides: "التسلل",
    "yellow cards": "البطاقات الصفراء",
    "red cards": "البطاقات الحمراء",
  };

  return {
    name: labels[rawName.toLowerCase()] || rawName,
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
