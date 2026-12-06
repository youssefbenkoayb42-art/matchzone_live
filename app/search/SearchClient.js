"use client";

import { useEffect, useMemo, useState } from "react";

function statusLabel(status) {
  const value = String(status || "").toUpperCase();
  if (["LIVE", "1H", "2H", "HT", "ET", "BT", "P", "INT"].includes(value)) return "مباشر";
  if (["FT", "AET", "PEN", "FINISHED"].includes(value)) return "انتهت";
  return "قادمة";
}

function teamId(team) {
  return team?.identity || team?.id || team?.name || "";
}

export default function SearchClient() {
  const [query, setQuery] = useState("");
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/api/football")
      .then((response) => {
        if (!response.ok) throw new Error("تعذر تحميل البيانات");
        return response.json();
      })
      .then((data) => {
        if (active) setMatches(Array.isArray(data?.response) ? data.response : []);
      })
      .catch(() => {
        if (active) setError(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, []);

  const normalizedQuery = query.trim().toLocaleLowerCase("ar");
  const results = useMemo(() => {
    if (!normalizedQuery) return [];
    return matches.filter((match) => {
      const haystack = [
        match?.teams?.home?.name,
        match?.teams?.away?.name,
        match?.league?.name,
        match?.arabicLeague,
        match?.league?.country,
      ].filter(Boolean).join(" ").toLocaleLowerCase("ar");
      return haystack.includes(normalizedQuery);
    }).slice(0, 60);
  }, [matches, normalizedQuery]);

  const teamResults = useMemo(() => {
    if (!normalizedQuery) return [];
    const teams = new Map();
    matches.forEach((match) => {
      [match?.teams?.home, match?.teams?.away].filter(Boolean).forEach((team) => {
        const name = String(team?.name || "");
        if (name.toLocaleLowerCase("ar").includes(normalizedQuery)) {
          const id = String(teamId(team));
          if (!teams.has(id)) teams.set(id, team);
        }
      });
    });
    return [...teams.values()].slice(0, 24);
  }, [matches, normalizedQuery]);

  return (
    <main className="mz-search-page" dir="rtl">
      <div className="mz-search-shell">
        <header className="mz-search-hero">
          <span className="mz-catalog-kicker">MATCHZONE • UNIVERSAL SEARCH</span>
          <h1>ابحث عن فريقك أو مباراتك</h1>
          <p>ابحث في الفرق والبطولات والمباريات المتاحة في لقطة البيانات الحالية.</p>
          <label className="mz-search-input-wrap">
            <span aria-hidden="true">⌕</span>
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="مثال: ريال مدريد، الوداد، الدوري الإنجليزي..."
              aria-label="ابحث عن فريق أو بطولة أو مباراة"
            />
            {query ? <button type="button" onClick={() => setQuery("")}>مسح</button> : null}
          </label>
          <small>{loading ? "جارٍ تجهيز فهرس البحث..." : `${matches.length} مباراة ضمن الفهرس الحالي`}</small>
        </header>

        {!query.trim() ? (
          <section className="mz-search-empty">
            <strong>ابدأ بكتابة اسم فريق أو بطولة</strong>
            <span>ستظهر النتائج المطابقة مباشرة دون إرسال طلب جديد مع كل حرف.</span>
          </section>
        ) : error ? (
          <section className="mz-search-empty">تعذر تحميل بيانات البحث. حاول تحديث الصفحة.</section>
        ) : (
          <>
            <section className="mz-search-section">
              <div className="mz-search-section-head"><h2>الفرق</h2><span>{teamResults.length}</span></div>
              {teamResults.length ? <div className="mz-search-team-grid">
                {teamResults.map((team) => <a key={String(teamId(team))} href={`/teams/${encodeURIComponent(String(teamId(team)))}`} className="mz-search-team">
                  {team.logo ? <img src={team.logo} alt="" loading="lazy"/> : <span>FC</span>}
                  <strong>{team.name}</strong>
                </a>)}
              </div> : <p className="mz-search-muted">لا توجد فرق مطابقة.</p>}
            </section>

            <section className="mz-search-section">
              <div className="mz-search-section-head"><h2>المباريات والبطولات</h2><span>{results.length}</span></div>
              {results.length ? <div className="mz-search-match-list">
                {results.map((match) => {
                  const home = match?.teams?.home || {};
                  const away = match?.teams?.away || {};
                  const status = String(match?.fixture?.status?.short || "NS").toUpperCase();
                  const live = ["LIVE", "1H", "2H", "HT", "ET", "BT", "P", "INT"].includes(status);
                  const finished = ["FT", "AET", "PEN", "FINISHED"].includes(status);
                  const id = match?.fixture?.id;
                  return <a key={String(id)} href={`/matches/${encodeURIComponent(String(id))}`} className="mz-search-match">
                    <div className="mz-search-match-meta"><span>{match?.arabicLeague || match?.league?.name || "كرة القدم"}</span><b className={live ? "live" : finished ? "finished" : ""}>{statusLabel(status)}</b></div>
                    <div className="mz-search-match-teams">
                      <span>{home.name || "المضيف"}</span>
                      <strong>{match?.goals?.home ?? "–"} : {match?.goals?.away ?? "–"}</strong>
                      <span>{away.name || "الضيف"}</span>
                    </div>
                    <small>{match?.fixture?.date ? new Date(match.fixture.date).toLocaleString("ar-MA", {dateStyle:"medium",timeStyle:"short"}) : "الموعد غير متاح"}</small>
                  </a>;
                })}
              </div> : <p className="mz-search-muted">لا توجد مباريات أو بطولات مطابقة.</p>}
            </section>
          </>
        )}
      </div>
    </main>
  );
}
