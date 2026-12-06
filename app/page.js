"use client";

import { useEffect, useMemo, useState } from "react";

const BASE_LEAGUES = [
  ["premier-league", "الدوري الإنجليزي", "legacy"],
  ["la-liga", "الدوري الإسباني", "legacy"],
  ["serie-a", "الدوري الإيطالي", "legacy"],
  ["bundesliga", "الدوري الألماني", "legacy"],
  ["ligue-1", "الدوري الفرنسي", "legacy"],
  ["espn:eng.2", "التشامبيونشيب", "catalog"],
  ["espn:esp.2", "الدوري الإسباني 2", "catalog"],
  ["espn:ger.2", "الدوري الألماني 2", "catalog"],
  ["espn:ita.2", "الدوري الإيطالي 2", "catalog"],
  ["espn:fra.2", "الدوري الفرنسي 2", "catalog"],
  ["espn:ned.1", "الدوري الهولندي", "catalog"],
  ["espn:por.1", "الدوري البرتغالي", "catalog"],
  ["espn:bel.1", "الدوري البلجيكي", "catalog"],
  ["espn:aut.1", "الدوري النمساوي", "catalog"],
  ["espn:gre.1", "الدوري اليوناني", "catalog"],
  ["espn:tur.1", "الدوري التركي", "catalog"],
  ["espn:sco.1", "الدوري الاسكتلندي", "catalog"],
  ["espn:cyp.1", "الدوري القبرصي", "catalog"],
  ["espn:irl.1", "الدوري الأيرلندي", "catalog"],
  ["espn:rus.1", "الدوري الروسي", "catalog"],
];

const LEAGUE_LOGOS = {
  "premier-league": "/leagues/premier-league.svg",
  "la-liga": "/leagues/la-liga.svg",
  "serie-a": "/leagues/serie-a.svg",
  bundesliga: "/leagues/bundesliga.svg",
  "ligue-1": "/leagues/ligue-1.svg",
};

function getArabicLeague(league) {
  const map = {
    "Premier League": "الدوري الإنجليزي",
    "La Liga": "الدوري الإسباني",
    "Serie A": "الدوري الإيطالي",
    Bundesliga: "الدوري الألماني",
    "Ligue 1": "الدوري الفرنسي",
    "Botola Pro": "الدوري المغربي",
    "Botola Pro 1": "الدوري المغربي",
    "Botola Pro2": "الدوري المغربي 2",
    "Botola Pro 2": "الدوري المغربي 2",
  };
  return map[league] || league || "بطولة كرة القدم";
}

const COMPETITION_LOGOS = {
  // Verified current Botola Pro identity; used only when the provider
  // does not return a competition logo. Team logos are never substituted.
  "comp_botola_pro_mar": "https://logowik.com/content/uploads/images/botolapro2288.logowik.com.webp",
};

function getCompetitionLogo(leagueLogo, league) {
  if (leagueLogo) return leagueLogo;
  const id = String(league?.id || "");
  const name = String(league?.name || "").trim();
  return (
    COMPETITION_LOGOS[id] ||
    (/^botola pro(?: 1)?$/i.test(name) ? COMPETITION_LOGOS["comp_botola_pro_mar"] : null)
  );
}

function TeamLogo({ src, alt, size = 48 }) {
  const candidates = Array.from(
    new Set(
      (Array.isArray(src) ? src : [src]).filter(Boolean)
    )
  );
  const [index, setIndex] = useState(0);
  const current = candidates[index];

  if (!current) {
    return <div className="team-logo-fallback" style={{ width: size, height: size }} aria-label={alt}>FC</div>;
  }

  return (
    <img
      src={current}
      alt={alt}
      loading="lazy"
      onError={() => setIndex((value) => value + 1)}
      className="team-logo-img"
      style={{ width: size, height: size }}
    />
  );
}

function CatalogLeagueMark({ name }) {
  const label = String(name || "EU").trim().replace(/[^\p{L}\p{N}]/gu, "").slice(0, 2).toUpperCase();
  return <span className="league-fallback catalog-league-mark">{label || "EU"}</span>;
}

function LeagueLogo({ slug, name }) {
  const [failed, setFailed] = useState(false);
  if (failed) return <span className="league-fallback">LG</span>;
  return (
    <img
      src={LEAGUE_LOGOS[slug]}
      alt={`شعار ${name}`}
      loading="lazy"
      onError={() => setFailed(true)}
      className="league-logo-img"
    />
  );
}

function CompetitionBadge({ src, name }) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) {
    const label = String(name || "كرة").trim().slice(0, 2).toUpperCase();
    return <span className="competition-badge-fallback" aria-hidden="true">{label || "⚽"}</span>;
  }
  return (
    <img
      src={src}
      alt=""
      loading="lazy"
      onError={() => setFailed(true)}
      className="competition-badge"
    />
  );
}

function getStatusType(status) {
  const value = String(status || "").toUpperCase();
  if (["LIVE", "1H", "2H", "HT", "ET", "BT", "P", "INT"].includes(value)) return "live";
  if (["FT", "AET", "PEN", "FINISHED"].includes(value)) return "finished";
  return "upcoming";
}

function getStatusLabel(status) {
  const type = getStatusType(status);
  if (type === "live") return "مباشر";
  if (type === "finished") return "انتهت";
  return "قادمة";
}

function formatTime(date) {
  if (!date) return "--:--";
  try {
    return new Date(date).toLocaleTimeString("ar-MA", { hour: "2-digit", minute: "2-digit" });
  } catch {
    return "--:--";
  }
}

function normalizeMatch(item) {
  return {
    id: item?.fixture?.id,
    time: formatTime(item?.fixture?.date),
    date: item?.fixture?.date,
    home: item?.teams?.home?.name || "الفريق المضيف",
    homeLogo:
      item?.teams?.home?.logoCandidates ||
      [item?.teams?.home?.logo].filter(Boolean),
    away: item?.teams?.away?.name || "الفريق الضيف",
    awayLogo:
      item?.teams?.away?.logoCandidates ||
      [item?.teams?.away?.logo].filter(Boolean),
    status: item?.fixture?.status?.short || "NS",
    homeScore: item?.goals?.home !== undefined ? item.goals.home : null,
    awayScore: item?.goals?.away !== undefined ? item.goals.away : null,
    league: item?.league?.name || "Football",
    country: item?.league?.country || item?.country || "",
    leagueLogo: getCompetitionLogo(item?.league?.logo, item?.league),
    competitionType: item?.competitionType || "domestic",
    arabicLeague: getArabicLeague(item?.league?.name),
  };
}

export default function HomeDesign() {
  const [search, setSearch] = useState("");
  const [selectedLeague, setSelectedLeague] = useState("الكل");
  const [selectedCountry, setSelectedCountry] = useState("كل البلدان");
  const [selectedStatus, setSelectedStatus] = useState("all");
  const [selectedCompetition, setSelectedCompetition] = useState("all");
  const [matches, setMatches] = useState([]);
  const [news, setNews] = useState([]);
  const [loadingMatches, setLoadingMatches] = useState(true);
  const [loadingNews, setLoadingNews] = useState(true);
  const [matchesError, setMatchesError] = useState("");
  const [newsError, setNewsError] = useState("");
  const [visibleNews, setVisibleNews] = useState(6);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [favoriteTeams, setFavoriteTeams] = useState([]);
  const [favoritesOnly, setFavoritesOnly] = useState(false);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("matchzone-favorite-teams") || "[]");
      if (Array.isArray(saved)) setFavoriteTeams(saved);
    } catch {}
  }, []);

  function toggleFavorite(team) {
    setFavoriteTeams((current) => {
      const next = current.includes(team)
        ? current.filter((name) => name !== team)
        : [...current, team];
      try {
        localStorage.setItem("matchzone-favorite-teams", JSON.stringify(next));
        window.dispatchEvent(new Event("matchzone-favorites-updated"));
      } catch {}
      return next;
    });
  }

  async function fetchMatches(showLoader = true) {
    try {
      if (showLoader) setLoadingMatches(true);
      setMatchesError("");
      const res = await fetch("/api/football", { cache: "no-store" });
      if (!res.ok) throw new Error("matches");
      const data = await res.json();
      setMatches((data.response || []).map(normalizeMatch).filter((match) => match.id));
      setLastUpdated(new Date());
    } catch {
      setMatchesError("تعذر تحميل المباريات حاليًا. حاول مرة أخرى.");
    } finally {
      setLoadingMatches(false);
    }
  }

  async function fetchSportsNews() {
    try {
      setLoadingNews(true);
      setNewsError("");
      const res = await fetch("/api/news", { cache: "no-store" });
      if (!res.ok) throw new Error("news");
      const data = await res.json();
      setNews(Array.isArray(data.articles) ? data.articles : []);
    } catch {
      setNewsError("تعذر تحميل الأخبار حاليًا.");
    } finally {
      setLoadingNews(false);
    }
  }

  useEffect(() => {
    fetchMatches();
    fetchSportsNews();
    const timer = setInterval(() => fetchMatches(false), 60000);
    return () => clearInterval(timer);
  }, []);

  async function handleRefresh() {
    setRefreshing(true);
    await fetchMatches(false);
    setRefreshing(false);
  }

  const leagues = useMemo(
    () => ["الكل", ...new Set(matches.map((match) => match.arabicLeague).filter(Boolean))],
    [matches]
  );
  const countries = useMemo(
    () => ["كل البلدان", ...new Set(matches.map((match) => match.country).filter(Boolean).sort((a, b) => a.localeCompare(b, "ar")))],
    [matches]
  );

  const filteredMatches = useMemo(() => {
    const query = search.trim().toLowerCase();
    return matches.filter((match) => {
      const matchesSearch =
        !query ||
        match.home.toLowerCase().includes(query) ||
        match.away.toLowerCase().includes(query) ||
        match.arabicLeague.toLowerCase().includes(query);
      const matchesLeague = selectedLeague === "الكل" || match.arabicLeague === selectedLeague;
      const matchesCountry = selectedCountry === "كل البلدان" || match.country === selectedCountry;
      const matchesStatus = selectedStatus === "all" || getStatusType(match.status) === selectedStatus;
      const matchesCompetition = selectedCompetition === "all" || match.competitionType === selectedCompetition;
      const matchesFavorites =
        !favoritesOnly || favoriteTeams.includes(match.home) || favoriteTeams.includes(match.away);
      return matchesSearch && matchesLeague && matchesCountry && matchesStatus && matchesCompetition && matchesFavorites;
    });
  }, [matches, search, selectedLeague, selectedCountry, selectedStatus, selectedCompetition, favoritesOnly, favoriteTeams]);

  const groupedFilteredMatches = useMemo(() => {
    const groups = new Map();
    for (const match of filteredMatches) {
      const key = match.arabicLeague || "بطولات أخرى";
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(match);
    }
    return Array.from(groups, ([league, leagueMatches]) => ({
      league,
      matches: leagueMatches,
      liveCount: leagueMatches.filter((match) => getStatusType(match.status) === "live").length,
    }));
  }, [filteredMatches]);

  const liveMatches = matches.filter((match) => getStatusType(match.status) === "live");

  const finishedMatches = useMemo(() => {
    const majorLeagueScore = (name = "") => {
      const value = name.toLowerCase();
      if (/premier league|la liga|serie a|bundesliga|ligue 1/.test(value)) return 5;
      if (/champions league|europa league|conference league|libertadores|club world cup/.test(value)) return 6;
      return 0;
    };

    return matches
      .filter((match) => getStatusType(match.status) === "finished")
      .sort((a, b) => {
        const score = (match) => {
          const home = Number(match.homeScore);
          const away = Number(match.awayScore);
          const totalGoals = Number.isFinite(home) && Number.isFinite(away) ? home + away : 0;
          const margin = Number.isFinite(home) && Number.isFinite(away) ? Math.abs(home - away) : 0;
          const date = new Date(match.date || 0).getTime() || 0;
          return (
            majorLeagueScore(match.league) * 1000000000000 +
            (totalGoals >= 5 ? 300000000000 : 0) +
            (margin >= 3 ? 80000000000 : 0) +
            date
          );
        };
        return score(b) - score(a);
      });
  }, [matches]);

  const featuredMatch =
    finishedMatches[0] ||
    matches.find((match) => getStatusType(match.status) === "upcoming") ||
    matches[0];

  const upcomingCalendar = useMemo(() => {
    const now = new Date();
    const start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const tomorrow = new Date(start);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const weekEnd = new Date(start);
    weekEnd.setDate(weekEnd.getDate() + 7);

    const dayKey = (value) => {
      const date = new Date(value);
      return Number.isNaN(date.getTime())
        ? ""
        : `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
    };

    const tomorrowKey = dayKey(tomorrow);
    const startKey = dayKey(start);
    const weekEndKey = dayKey(weekEnd);

    const upcoming = matches
      .filter((match) => getStatusType(match.status) === "upcoming" && match.date)
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    const weekMatches = upcoming.filter((match) => {
      const key = dayKey(match.date);
      return key > startKey && key <= weekEndKey;
    }).slice(0, 24);

    const groupedWeek = [];
    const grouped = new Map();
    for (const match of weekMatches) {
      const key = dayKey(match.date);
      if (!grouped.has(key)) grouped.set(key, []);
      grouped.get(key).push(match);
    }
    for (const [key, dayMatches] of grouped) {
      groupedWeek.push({
        key,
        date: dayMatches[0]?.date,
        matches: dayMatches.slice(0, 8),
      });
    }

    return {
      tomorrow: upcoming.filter((match) => dayKey(match.date) === tomorrowKey).slice(0, 8),
      week: groupedWeek,
    };
  }, [matches]);

  const formatMatchDate = (date) => {
    if (!date) return "";
    try {
      return new Date(date).toLocaleDateString("ar-MA", {
        weekday: "short",
        day: "numeric",
        month: "short",
      });
    } catch {
      return "";
    }
  };

  const internationalMatches = useMemo(
    () => matches.filter((match) => ["international-team", "international-club"].includes(match.competitionType)),
    [matches]
  );

  const favoriteMatches = useMemo(
    () => matches.filter((match) => favoriteTeams.includes(match.home) || favoriteTeams.includes(match.away)).slice(0, 6),
    [matches, favoriteTeams]
  );

  return (
    <main className="mz-home" dir="rtl">
      <header className="mz-header">
        <div className="mz-header-inner">
          <a href="/" className="mz-brand" aria-label="MatchZone">
            <img src="/logo.svg" alt="MatchZone" className="mz-brand-logo" />
            <span>
              <strong>MatchZone</strong>
              <small>كرة القدم كما تحبها</small>
            </span>
          </a>

          <nav className="mz-nav" aria-label="التنقل الرئيسي">
            <a className="active" href="/matches/today">المباريات</a>
            <a href="/results">النتائج</a>
            <a href="/leagues">البطولات</a>
            <a href="/teams">الفرق</a>
            <a href="/international">العالمية</a>
            <a href="/search">بحث</a>
            <a href="/favorites">المفضلة</a>
            <a href="#news-section">الأخبار</a>
          </nav>

          <button className="refresh-btn" onClick={handleRefresh} disabled={refreshing} aria-label="تحديث المباريات">
            {refreshing ? "..." : "↻"} <span>تحديث</span>
          </button>
        </div>
      </header>

      <div className="mz-container">
        <section className="mz-hero">
          <div className="hero-copy">
            <div className="eyebrow"><span className="pulse-dot" /> LATEST FOOTBALL RESULTS</div>
            <h1>أبرز النتائج<br /><span>في مكان واحد.</span></h1>
            <p>أحدث النتائج، مواعيد المباريات، أهم البطولات وآخر الأخبار الرياضية — بتجربة سريعة ومصممة للهاتف.</p>
            <div className="hero-actions">
              <a href="#matches-section" className="primary-btn">استكشف المباريات <span>←</span></a>
              <a href="/leagues" className="ghost-btn">استعرض البطولات</a>
            </div>
          </div>

          {featuredMatch ? (
            <div className="hero-match">
              <div className="hero-match-top">
                <span className="hero-result-badge">
                  {getStatusType(featuredMatch.status) === "finished"
                    ? "FT · أبرز نتيجة"
                    : getStatusType(featuredMatch.status) === "live"
                      ? "LIVE · النتيجة الآن"
                      : "NEXT · المباراة القادمة"}
                </span>
                <small>{featuredMatch.arabicLeague}</small>
              </div>
              <div className="hero-teams">
                <div>
                  <TeamLogo src={featuredMatch.homeLogo} alt={featuredMatch.home} size={58} />
                  <strong>{featuredMatch.home}</strong>
                </div>
                <div className="hero-score">
                  <span className={getStatusType(featuredMatch.status) === "finished" ? "score-finished" : getStatusType(featuredMatch.status) === "live" ? "score-live" : ""}>{featuredMatch.homeScore ?? "-"}</span>
                  <b>-</b>
                  <span>{featuredMatch.awayScore ?? "-"}</span>
                  <small>{getStatusType(featuredMatch.status) === "finished" ? "انتهت المباراة" : featuredMatch.time}</small>
                </div>
                <div>
                  <TeamLogo src={featuredMatch.awayLogo} alt={featuredMatch.away} size={58} />
                  <strong>{featuredMatch.away}</strong>
                </div>
              </div>
              <a href={`/matches/${featuredMatch.id}`} className="hero-details">تفاصيل المباراة <span>←</span></a>
            </div>
          ) : (
            <div className="hero-match empty-hero"><span>FT</span><strong>النتائج قيد التحميل</strong></div>
          )}
        </section>

        <section className="quick-stats">
          <div><span>المباريات</span><strong>{matches.length}</strong><small>اليوم والقادمة</small></div>
          <div><span>مباشر الآن</span><strong className="green">{liveMatches.length}</strong><small>تحديث تلقائي</small></div>
          <div><span>البطولات</span><strong>{Math.max(leagues.length - 1, 0)}</strong><small>متاحة الآن</small></div>
          <div><span>آخر تحديث</span><strong>{lastUpdated ? lastUpdated.toLocaleTimeString("ar-MA", { hour: "2-digit", minute: "2-digit" }) : "--:--"}</strong><small>يتجدد كل دقيقة</small></div>
        </section>

        {liveMatches.length > 0 && (
          <section className="live-now-section" aria-label="المباريات المباشرة الآن">
            <div className="live-now-heading">
              <div><span className="live-now-dot" /><h2>مباشر الآن</h2><small>{liveMatches.length} مباراة</small></div>
              <a href="/matches/today">كل المباريات المباشرة ←</a>
            </div>
            <div className="live-now-track">
              {liveMatches.map((match) => (
                <a className="live-now-card" href={`/matches/${match.id}`} key={match.id}>
                  <div className="live-now-meta"><span>{match.arabicLeague}</span><b>LIVE</b></div>
                  <div className="live-now-team"><TeamLogo src={match.homeLogo} alt={match.home} size={28} /><strong>{match.home}</strong><b>{match.homeScore ?? "-"}</b></div>
                  <div className="live-now-team"><TeamLogo src={match.awayLogo} alt={match.away} size={28} /><strong>{match.away}</strong><b>{match.awayScore ?? "-"}</b></div>
                  <small>متابعة المباراة ←</small>
                </a>
              ))}
            </div>
          </section>
        )}

        <section className="matchzone-pulse" aria-label="نبض MatchZone">
          <div className="pulse-orbit">
            <span className="pulse-orbit-core">MZ</span>
            <span className="pulse-ring pulse-ring-one" />
            <span className="pulse-ring pulse-ring-two" />
          </div>
          <div className="pulse-copy">
            <span className="section-kicker">MATCHZONE PULSE</span>
            <strong>{liveMatches.length > 0 ? "الملاعب تتحرك الآن" : "المشهد جاهز للمباراة التالية"}</strong>
            <small>{liveMatches.length > 0 ? liveMatches.length + " مباراة مباشرة · تحديث تلقائي للنتائج" : matches.length + " مباراة في مركز المتابعة · آخر مزامنة " + (lastUpdated ? lastUpdated.toLocaleTimeString("ar-MA", { hour: "2-digit", minute: "2-digit" }) : "--:--")}</small>
          </div>
          <div className="pulse-metrics">
            <span><b>{internationalMatches.length}</b><small>دولية</small></span>
            <span><b>{favoriteTeams.length}</b><small>مفضلة</small></span>
            <span><b>{finishedMatches.length}</b><small>نتائج</small></span>
          </div>
          <a href="/matches/today" className="pulse-action">مركز المباريات <span>←</span></a>
        </section>
        {internationalMatches.length > 0 && (
          <section className="international-home-section">
            <div className="section-heading">
              <div>
                <span className="section-kicker">GLOBAL FOOTBALL</span>
                <h2>العالمية الآن</h2>
                <p>مباريات المنتخبات والأندية الدولية المتاحة حاليًا.</p>
              </div>
              <a href="/international">كل العالمية ←</a>
            </div>
            <div className="international-home-grid">
              {internationalMatches.slice(0, 3).map((match) => {
                const state = getStatusType(match.status);
                return (
                  <a href={`/matches/${match.id}`} className={`international-home-card ${state === "live" ? "is-live" : ""}`} key={match.id}>
                    <div className="international-home-meta">
                      <span>{match.competitionType === "international-team" ? "منتخبات" : "أندية دولية"}</span>
                      <b>{state === "live" ? "LIVE" : state === "finished" ? "FT" : "NEXT"}</b>
                    </div>
                    <small>{match.arabicLeague}</small>
                    <div className="international-home-teams">
                      <TeamLogo src={match.homeLogo} alt={match.home} size={38} />
                      <strong>{match.homeScore ?? "-"} - {match.awayScore ?? "-"}</strong>
                      <TeamLogo src={match.awayLogo} alt={match.away} size={38} />
                    </div>
                    <div className="international-home-names"><span>{match.home}</span><span>{match.away}</span></div>
                  </a>
                );
              })}
            </div>
          </section>
        )}

        <section className="featured-results-section">
          <div className="section-heading">
            <div>
              <span className="section-kicker">LATEST RESULTS</span>
              <h2>أبرز الأحداث</h2>
              <p>أحدث المباريات المنتهية ونتائجها في نظرة سريعة.</p>
            </div>
            <button
              className="featured-results-link"
              onClick={() => {
                setSelectedStatus("finished");
                document.getElementById("matches-section")?.scrollIntoView({ behavior: "smooth" });
              }}
            >
              كل النتائج ←
            </button>
          </div>
          {finishedMatches.length > 0 ? (
            <div className="featured-results-grid">
              {finishedMatches.slice(0, 4).map((match) => (
                <a href={`/matches/${match.id}`} className="featured-result-card" key={match.id}>
                  <div className="featured-result-meta">
                    <span className="match-competition"><CompetitionBadge src={match.leagueLogo} name={match.league} />{match.arabicLeague}</span>
                    <b>FT</b>
                  </div>
                  <div className="featured-result-teams">
                    <div>
                      <TeamLogo src={match.homeLogo} alt={match.home} size={34} />
                      <strong>{match.home}</strong>
                    </div>
                    <span className="featured-result-score">
                      {match.homeScore ?? "-"} - {match.awayScore ?? "-"}
                    </span>
                    <div>
                      <TeamLogo src={match.awayLogo} alt={match.away} size={34} />
                      <strong>{match.away}</strong>
                    </div>
                  </div>
                  <span className="featured-result-detail">تفاصيل المباراة ←</span>
                </a>
              ))}
            </div>
          ) : (
            <div className="featured-results-empty">لا توجد نتائج منتهية متاحة حاليًا.</div>
          )}
        </section>

        {(upcomingCalendar.tomorrow.length > 0 || upcomingCalendar.week.length > 0) && (
          <section className="upcoming-calendar-section">
            <div className="section-heading">
              <div>
                <span className="section-kicker">FIXTURE CALENDAR</span>
                <h2>المباريات القادمة</h2>
                <p>مواعيد المباريات القادمة من نفس اللقطة المجانية، بدون طلبات إضافية من الزائر.</p>
              </div>
              <a href="/matches/today">كل المواعيد ←</a>
            </div>

            {upcomingCalendar.tomorrow.length > 0 && (
              <div className="upcoming-day-block">
                <div className="upcoming-day-title">
                  <div>
                    <span>غدًا</span>
                    <strong>{formatMatchDate(upcomingCalendar.tomorrow[0].date)}</strong>
                  </div>
                  <b>{upcomingCalendar.tomorrow.length} مباريات</b>
                </div>
                <div className="upcoming-calendar-grid">
                  {upcomingCalendar.tomorrow.map((match) => (
                    <a href={`/matches/${match.id}`} className="upcoming-calendar-card" key={match.id}>
                      <div className="upcoming-calendar-meta">
                        <span>{match.arabicLeague}</span>
                        <time>{formatMatchDate(match.date)} · {match.time}</time>
                      </div>
                      <div className="upcoming-calendar-teams">
                        <span>{match.home}</span>
                        <TeamLogo src={match.homeLogo} alt={match.home} size={34} />
                        <b>VS</b>
                        <TeamLogo src={match.awayLogo} alt={match.away} size={34} />
                        <span>{match.away}</span>
                      </div>
                      <small>تفاصيل المباراة ←</small>
                    </a>
                  ))}
                </div>
              </div>
            )}

            {upcomingCalendar.week.length > 0 && (
              <div className="upcoming-week-list">
                <div className="upcoming-day-title">
                  <div>
                    <span>هذا الأسبوع</span>
                    <strong>مواعيد مجمعة حسب كل يوم</strong>
                  </div>
                  <b>{upcomingCalendar.week.reduce((total, day) => total + day.matches.length, 0)} مباراة</b>
                </div>

                {upcomingCalendar.week.map((day) => (
                  <div className="upcoming-day-block upcoming-week-block" key={day.key}>
                    <div className="upcoming-day-title">
                      <div>
                        <span>{formatMatchDate(day.date)}</span>
                        <strong>{new Date(day.date).toLocaleDateString("ar-MA", { weekday: "long" })}</strong>
                      </div>
                      <b>{day.matches.length} مباريات</b>
                    </div>
                    <div className="upcoming-calendar-grid">
                      {day.matches.map((match) => (
                        <a href={`/matches/${match.id}`} className="upcoming-calendar-card" key={match.id}>
                          <div className="upcoming-calendar-meta">
                            <span>{match.arabicLeague}</span>
                            <time>{formatMatchDate(match.date)} · {match.time}</time>
                          </div>
                          <div className="upcoming-calendar-teams">
                            <span>{match.home}</span>
                            <TeamLogo src={match.homeLogo} alt={match.home} size={34} />
                            <b>VS</b>
                            <TeamLogo src={match.awayLogo} alt={match.away} size={34} />
                            <span>{match.away}</span>
                          </div>
                          <small>تفاصيل المباراة ←</small>
                        </a>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        <section className="league-section">
          <div className="section-heading">
            <div>
              <span className="section-kicker">TOP LEAGUES</span>
              <h2>أهم البطولات</h2>
              <p>تابع أشهر الدوريات الأوروبية المتاحة في MatchZone من مصادر مجانية.</p>
            </div>
            <a href="/leagues">كل البطولات ←</a>
          </div>
          <div className="league-strip">
            {BASE_LEAGUES.map(([slug, name, type]) => {
              const href = type === "legacy"
                ? `/leagues/${slug}`
                : `/leagues/catalog/${encodeURIComponent(slug)}`;
              return (
                <a href={href} key={slug} className="league-card">
                  <span className="league-icon-wrap">
                    {type === "legacy"
                      ? <LeagueLogo slug={slug} name={name} />
                      : <CatalogLeagueMark name={name} />}
                  </span>
                  <strong>{name}</strong>
                  <span className="league-arrow">←</span>
                </a>
              );
            })}
          </div>
        </section>


        {favoriteTeams.length > 0 && favoriteMatches.length > 0 && (
          <section className="favorite-matches-section">
            <div className="section-heading">
              <div>
                <span className="section-kicker">YOUR TEAMS</span>
                <h2>مباريات فرقك المفضلة</h2>
                <p>تظهر هنا تلقائيًا مباريات الفرق التي اخترتها</p>
              </div>
              <button className="favorite-section-filter" onClick={() => {
                setFavoritesOnly(true);
                document.getElementById("matches-section")?.scrollIntoView({ behavior: "smooth" });
              }}>عرض الكل ←</button>
            </div>
            <div className="match-grid favorite-match-grid">
              {favoriteMatches.map((match) => {
                const live = getStatusType(match.status) === "live";
                return (
                  <article key={match.id} className={live ? "match-card live-card favorite-match-card" : "match-card favorite-match-card"}>
                    <div className="match-meta">
                      <span className="match-competition"><CompetitionBadge src={match.leagueLogo} name={match.league} />{match.arabicLeague}</span>
                      <b className={live ? "live-label" : ""}>{live ? "● مباشر" : getStatusLabel(match.status)}</b>
                    </div>
                    <div className="match-teams">
                      <a href={`/teams/${encodeURIComponent(match.home)}`} className="match-team">
                        <TeamLogo src={match.homeLogo} alt={match.home} size={44} />
                        <strong>{match.home}</strong>
                      </a>
                      <div className="match-center">
                        <strong>{match.homeScore ?? "-"} - {match.awayScore ?? "-"}</strong>
                        <span>{match.time}</span>
                      </div>
                      <a href={`/teams/${encodeURIComponent(match.away)}`} className="match-team">
                        <TeamLogo src={match.awayLogo} alt={match.away} size={44} />
                        <strong>{match.away}</strong>
                      </a>
                    </div>
                    <a href={`/matches/${match.id}`} className="match-details">تفاصيل المباراة <span>←</span></a>
                  </article>
                );
              })}
            </div>
          </section>
        )}

        <section id="matches-section" className="matches-section">
          <div className="section-heading matches-heading">
            <div>
              <span className="section-kicker">TODAY + UPCOMING</span>
              <h2>مباريات اليوم والقادمة</h2>
              <p>نتائج اليوم ومواعيد الأيام القادمة من الدوريات المتاحة مجانًا.</p>
            </div>
            <a href="/matches/today">صفحة اليوم ←</a>
          </div>

          <div className="search-box">
            <span>⌕</span>
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="ابحث عن فريق أو بطولة..." aria-label="البحث عن مباراة" />
            {search && <button onClick={() => setSearch("")} aria-label="مسح البحث">×</button>}
          </div>

          <div className="filter-row status-row">
            <button className={favoritesOnly ? "filter-pill selected favorite-pill" : "filter-pill favorite-pill"} onClick={() => setFavoritesOnly((value) => !value)}>
              المفضلة ({favoriteTeams.length})
            </button>
            {[["all", "الكل"], ["live", "LIVE مباشر"], ["upcoming", "قادمة"], ["finished", "منتهية"]].map(([value, label]) => (
              <button key={value} className={selectedStatus === value ? "filter-pill selected" : "filter-pill"} onClick={() => setSelectedStatus(value)}>{label}</button>
            ))}
          </div>

          {countries.length > 1 && (
            <div className="filter-row country-filter" aria-label="تصفية حسب البلد">
              {countries.map((country) => (
                <button key={country} className={selectedCountry === country ? "filter-pill selected" : "filter-pill"} onClick={() => setSelectedCountry(country)}>{country}</button>
              ))}
            </div>
          )}

          <div className="filter-row competition-filter" aria-label="نوع المباريات">
            {[["all", "كل المسابقات"], ["international-team", "المنتخبات"], ["international-club", "الأندية الدولية"], ["domestic", "الدوريات المحلية"]].map(([value, label]) => (
              <button key={value} className={selectedCompetition === value ? "filter-pill selected" : "filter-pill"} onClick={() => setSelectedCompetition(value)}>{label}</button>
            ))}
          </div>

          <div className="filter-row league-filter">
            {leagues.map((league) => (
              <button key={league} className={selectedLeague === league ? "filter-pill selected" : "filter-pill"} onClick={() => setSelectedLeague(league)}>{league}</button>
            ))}
          </div>

          {matchesError && <div className="state-box error"><span className="ui-glyph error-glyph">!</span>{matchesError}</div>}
          {loadingMatches && (
            <div className="match-grid" aria-label="جارٍ تحميل مباريات اليوم" aria-busy="true">
              {[1, 2, 3].map((item) => (
                <div className="match-skeleton" key={item}>
                  <span className="skeleton-line wide" />
                  <div className="skeleton-teams">
                    <span className="skeleton-circle" />
                    <span className="skeleton-score" />
                    <span className="skeleton-circle" />
                  </div>
                  <span className="skeleton-line button" />
                </div>
              ))}
            </div>
          )}
          {!loadingMatches && !matchesError && filteredMatches.length === 0 && (
            <div className="state-box empty-state"><span className="ui-glyph">MZ</span><strong>لا توجد مباريات مطابقة</strong><small>جرّب تغيير الفلتر أو البحث.</small></div>
          )}

          {!loadingMatches && filteredMatches.length > 0 && (
            <div className="match-league-groups">
              {groupedFilteredMatches.map((group) => (
                <section className="match-league-group" key={group.league} aria-label={group.league}>
                  <header className="match-league-heading">
                    <div className="match-league-identity">
                      <span className="match-league-mark"><CompetitionBadge name={group.league} /></span>
                      <div>
                        <h3>{group.league}</h3>
                        <small>{group.matches.length} مباراة في القائمة</small>
                      </div>
                    </div>
                    <div className="match-league-summary">
                      {group.liveCount > 0 && <span className="match-league-live"><i />{group.liveCount} مباشر</span>}
                      <span>{group.matches.length} مباريات</span>
                    </div>
                  </header>
                  <div className="match-grid">
                    {group.matches.map((match) => {
                      const live = getStatusType(match.status) === "live";
                      const finished = getStatusType(match.status) === "finished";
                      return (
                        <article key={match.id} className={live ? "match-card live-card" : "match-card"}>
                          <div className="match-meta">
                            <span className="match-competition"><CompetitionBadge src={match.leagueLogo} name={match.league} />{match.arabicLeague}</span>
                            <b className={live ? "live-label" : finished ? "finished-label" : ""}>{live ? "● مباشر" : getStatusLabel(match.status)}</b>
                          </div>
                          <div className="match-teams">
                            <div className="match-team-wrap">
                              <a href={`/teams/${encodeURIComponent(match.home)}`} className="match-team">
                                <TeamLogo src={match.homeLogo} alt={match.home} size={48} />
                                <strong>{match.home}</strong>
                              </a>
                              <button className={favoriteTeams.includes(match.home) ? "favorite-team active" : "favorite-team"} onClick={() => toggleFavorite(match.home)} aria-label={favoriteTeams.includes(match.home) ? `إزالة ${match.home} من المفضلة` : `إضافة ${match.home} إلى المفضلة`}>
                                {favoriteTeams.includes(match.home) ? "★" : "☆"}
                              </button>
                            </div>
                            <div className="match-center">
                              <strong>{match.homeScore ?? "-"} - {match.awayScore ?? "-"}</strong>
                              <span>{live ? "مباشر الآن" : finished ? "انتهت المباراة" : match.time}</span>
                            </div>
                            <div className="match-team-wrap">
                              <a href={`/teams/${encodeURIComponent(match.away)}`} className="match-team">
                                <TeamLogo src={match.awayLogo} alt={match.away} size={48} />
                                <strong>{match.away}</strong>
                              </a>
                              <button className={favoriteTeams.includes(match.away) ? "favorite-team active" : "favorite-team"} onClick={() => toggleFavorite(match.away)} aria-label={favoriteTeams.includes(match.away) ? `إزالة ${match.away} من المفضلة` : `إضافة ${match.away} إلى المفضلة`}>
                                {favoriteTeams.includes(match.away) ? "★" : "☆"}
                              </button>
                            </div>
                          </div>
                          <a href={`/matches/${match.id}`} className="match-details">تفاصيل المباراة <span>←</span></a>
                        </article>
                      );
                    })}
                  </div>
                </section>
              ))}
            </div>
          )}
        </section>

        <section id="news-section" className="news-section">
          <div className="section-heading">
            <div>
              <span className="section-kicker">SPORTS NEWS</span>
              <h2>آخر الأخبار الرياضية</h2>
              <p>مستجدات مختارة لتبقى قريبًا من عالم الكرة.</p>
            </div>
          </div>

          {newsError && <div className="state-box error"><span className="ui-glyph error-glyph">!</span>{newsError}</div>}
          {loadingNews && <div className="news-grid">{[1, 2, 3].map((item) => <div className="news-skeleton" key={item} />)}</div>}
          {!loadingNews && news.length > 0 && (
            <>
              <div className="news-grid">
                {news.slice(0, visibleNews).map((article, index) => {
                  const image = article.image || article.urlToImage || null;
                  const title = article.title || "خبر رياضي جديد";
                  const description = article.description || "تابع أحدث المستجدات الرياضية عبر MatchZone.";
                  const source = article.source?.name || article.source || "MatchZone";
                  const published = article.publishedAt || article.published_at || null;
                  return (
                    <article className="news-card" key={article.url || `${title}-${index}`}>
                      <div className="news-cover">
                        {image ? <img src={image} alt="" loading="lazy" onError={(e) => { e.currentTarget.style.display = "none"; }} /> : <span>📰</span>}
                      </div>
                      <div className="news-body">
                        <div className="news-source"><span>📰 {source}</span>{published && <time>{new Date(published).toLocaleDateString("ar-MA")}</time>}</div>
                        <h3>{title}</h3>
                        <p>{description.length > 105 ? `${description.slice(0, 105)}...` : description}</p>
                        {article.url && <a href={article.url} target="_blank" rel="noopener noreferrer">قراءة الخبر <span>↗</span></a>}
                      </div>
                    </article>
                  );
                })}
              </div>
              {news.length > visibleNews && <button className="load-more" onClick={() => setVisibleNews((value) => value + 6)}>عرض المزيد من الأخبار</button>}
            </>
          )}
          {!loadingNews && !newsError && news.length === 0 && <div className="state-box empty-state"><span>📰</span><strong>لا توجد أخبار حاليًا</strong><small>سنضيف الأخبار فور توفرها.</small></div>}
        </section>

        <footer className="mz-footer">
          <div>
            <a href="/" className="footer-brand"><img src="/logo.svg" alt="" /> MatchZone</a>
            <p>منصة عصرية للمباريات والنتائج والأخبار الرياضية.</p>
          </div>
          <div className="footer-links">
            <a href="/matches/today">مباريات اليوم</a>
            <a href="/leagues">البطولات</a>
            <a href="#news-section">الأخبار</a>
            <a href="#matches-section">↑ الأعلى</a>
          </div>
          <div className="copyright">© 2026 MatchZone</div>
        </footer>
      </div>

      <nav className="mobile-nav">
        <a className="active" href="#matches-section"><span className="mobile-nav-glyph">◉</span>المباريات</a>
        <a href="/leagues"><span className="mobile-nav-glyph">◇</span>البطولات</a>
        <a href="#news-section"><span className="mobile-nav-glyph">▤</span>الأخبار</a>
        <a href="/matches/today"><span className="mobile-nav-glyph">⌁</span>اليوم</a>
      </nav>
    </main>
  );
}
