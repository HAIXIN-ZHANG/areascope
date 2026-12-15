import { Bookmark, CalendarDays, Columns2, ListChecks } from "lucide-react";
import { css, cx } from "styled-system/css";
import { today, upcoming, view, type Home } from "@/lib/research/book";
import { QuestionRow } from "./timeline";
import { useWords } from "./words";
import * as s from "./styles";

type Navigation = { page: string; go: (page: string) => void };
function NavigationItems({ page, go, mobile }: { mobile: boolean } & Navigation) {
  const { t } = useWords();
  const items = [
    ["today", t("Today", "今天"), CalendarDays],
    ["shortlist", t("Shortlist", "清单"), Bookmark],
    ["checks", t("Checks", "待核查"), ListChecks],
    ["opens", t("Home opens", "看房日程"), CalendarDays],
    ["compare", t("Compare", "对比"), Columns2]
  ] as const;
  return (
    <nav className={s.nav} aria-label={t("Main", "主菜单")}>
      {items
        .filter(([id]) => id === "shortlist" || mobile === ["today", "checks"].includes(id))
        .map(([id, title, Icon]) => (
          <button
            key={id}
            className={s.item}
            aria-current={page === id ? "page" : undefined}
            onClick={() => go(id)}
          >
            {mobile && <Icon size={18} />}
            {title}
          </button>
        ))}
    </nav>
  );
}
export function TopNav(props: Navigation) {
  return (
    <div className={s.desktop}>
      <NavigationItems {...props} mobile={false} />
    </div>
  );
}
export function TabBar(props: Navigation) {
  return (
    <div className={s.mobile}>
      <NavigationItems {...props} mobile />
    </div>
  );
}

function week(day: string) {
  const start = Date.parse(day);
  const offset = (new Date(start).getUTCDay() + 6) % 7;
  return Array.from({ length: 7 }, (_, i) =>
    new Date(start + (i - offset) * 86400000).toISOString().slice(0, 10)
  );
}
export function Visits({
  day,
  moveVisits,
  setDay,
  page,
  homes,
  select
}: {
  day: string;
  moveVisits?: () => void;
  setDay: (day: string) => void;
  page: string;
  homes: Home[];
  select: (id: string) => void;
}) {
  const { t, date, price } = useWords();
  const now = today();
  const days = week(now);
  const scheduled = homes
    .filter((h) => h.nextOpen)
    .sort((a, b) => a.nextOpen!.localeCompare(b.nextOpen!));
  const visits = scheduled.filter((h) =>
    page === "opens" ? upcoming(h) : h.nextOpen!.startsWith(day)
  );
  const pending = homes
    .filter((h) => view(h).count)
    .sort((a, b) => Number(view(b).conflict) - Number(view(a).conflict));
  const later = scheduled.filter(
    (h) => h.nextOpen!.slice(0, 10) > day && days.includes(h.nextOpen!.slice(0, 10))
  );
  const checks = page === "checks";
  const schedule = page === "opens";
  const weekdays = t("Mon Tue Wed Thu Fri Sat Sun", "一 二 三 四 五 六 日").split(" ");
  return (
    <section className={cx(s.stack, css({ w: "100%", maxW: "700px", mx: "auto", gap: "space16" }))}>
      <div className={s.split}>
        <h1>
          {checks
            ? t("Checks", "待核查")
            : schedule
              ? t("Home opens", "看房日程")
              : day === now
                ? t("Today", "今天")
                : date(day)}
        </h1>
        <span className={s.sub}>
          {day === now && !checks && !schedule && date(day) + " · "}Perth
        </span>
      </div>
      {!checks && !schedule && (
        <div
          className={css({
            display: "grid",
            gridTemplateColumns: "repeat(7,minmax(0,1fr))",
            gap: "space4"
          })}
        >
          {days.map((d, i) => (
            <button
              key={d}
              aria-label={weekdays[i] + " " + date(d)}
              aria-pressed={day === d}
              onClick={() => setDay(d)}
              className={css({
                p: "8px 0",
                fontSize: "caption",
                rounded: "sheet",
                bg: "panel",
                "&[aria-pressed=true]": { bg: "ink", color: "panel" }
              })}
            >
              {weekdays[i]}
              <strong className={css({ display: "block", fontSize: "emphasis" })}>
                {Number(d.slice(-2))}
              </strong>
              <span aria-hidden className={css({ display: "block", height: "12px" })}>
                {scheduled.some((h) => h.nextOpen!.startsWith(d)) && "•"}
              </span>
            </button>
          ))}
        </div>
      )}
      {!checks &&
        visits.map((h) => {
          const { questions, guide, toAsk, awaiting } = view(h);
          return (
            <article key={h.id} className={cx(s.stack, s.card())}>
              <div className={s.split}>
                <strong className={css({ color: "accent" })}>
                  {schedule && date(h.nextOpen!.slice(0, 10))} {h.nextOpen!.slice(11, 16)}
                </strong>
                <span className={s.sub}>{price(guide)}</span>
              </div>
              <h2 className={s.trim}>
                {h.name}, {h.suburb}
              </h2>
              <span className={s.sub}>
                {toAsk}
                {t(" to ask", " 待询问")} · {awaiting}
                {t(" awaiting reply", " 待回复")}
              </span>
              {questions[0] ? (
                <QuestionRow q={questions[0]} />
              ) : (
                <p>{h.nextAction || (!guide?.guide ? t("Confirm price", "确认价格") : "")}</p>
              )}
              <button
                className={s.button({ tone: "solid", size: "full" })}
                onClick={() => select(h.id)}
              >
                {t("Open visit", "查看房源")}
              </button>
            </article>
          );
        })}
      {!checks && !visits.length && (
        <>
          <p className={s.sub}>
            {schedule
              ? t("No upcoming home opens", "暂无看房日程")
              : t("No visits on this day", "当天没有看房")}
          </p>
          {moveVisits && day === now && !schedule && (
            <div className={cx(s.card(), s.stack)}>
              <p>
                {t(
                  "The sample visits have passed. Keep your notes and move just the visits.",
                  "示例看房日期已过。只调整看房日期，保留你的笔记。"
                )}
              </p>
              <button className={s.button({ tone: "outline", size: "full" })} onClick={moveVisits}>
                {t("Move demo visits to today", "将示例看房移至今天")}
              </button>
            </div>
          )}
          {!schedule && later.length > 0 && (
            <>
              <h2>{t("Later this week", "本周后续看房")}</h2>
              {later.map((h) => (
                <button key={h.id} className={s.outline} onClick={() => select(h.id)}>
                  {date(h.nextOpen!.slice(0, 10))} {h.nextOpen!.slice(11, 16)} · {h.name}
                </button>
              ))}
            </>
          )}
        </>
      )}
      {(checks || !visits.length) && (
        <>
          <h2>{t("Needs attention", "需要处理")}</h2>
          {!pending.length && <p>{t("No open questions", "暂无待核查问题")}</p>}
          {pending.map((h) => (
            <article key={h.id} className={cx(s.card(), s.stack)}>
              <button className={s.link} onClick={() => select(h.id)}>
                {h.name}, {h.suburb} ›
              </button>
              {view(h).questions.map((q) => (
                <QuestionRow key={q.id} q={q} />
              ))}
              {!view(h).guide?.guide && (
                <p>
                  {t("Confirm price", "确认价格")} ·{" "}
                  {h.priceAskedAt ? t("Awaiting reply", "待回复") : t("To ask", "待询问")}
                </p>
              )}
            </article>
          ))}
        </>
      )}
    </section>
  );
}
