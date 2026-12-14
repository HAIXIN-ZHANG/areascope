import { useState, type ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";
import { PriceCard, QuestionRow, QuoteBlock } from "./timeline";
import {
  voidEntry,
  type Preferences,
  today,
  view,
  type Home,
  type Evidence,
  type Check
} from "@/lib/research/book";
import { Source, type Purpose } from "./forms";
import * as s from "./styles";
import { css, cx } from "styled-system/css";
import { useWords } from "./words";

export function Property({
  home,
  open,
  reopen,
  save
}: {
  home: Home;
  open: (type: Purpose | "draft" | "edit" | "question", check?: Check) => void;
  save: (home: Home) => void;
  reopen: (check: Check) => void;
}) {
  const { t, term, date } = useWords();
  const { questions, guide, count, entries } = view(home);
  const done = home.checks.filter((c) => c.status === "resolved");
  const [history, setHistory] = useState(false);
  const [specific, setSpecific] = useState<Evidence>();
  const [filter, setFilter] = useState("");
  function show(entry?: Evidence) {
    setSpecific(entry);
    setHistory(true);
    setFilter("");
    requestAnimationFrame(() =>
      document.getElementById("history")?.scrollIntoView({ block: "nearest" })
    );
  }
  const latest = entries.at(-1);
  const updated = home.updatedAt ?? latest?.day;
  return (
    <div
      className={cx(s.stack, css({ maxW: "1140px", mx: "auto", height: { md: "full" }, minH: 0 }))}
    >
      <div
        className={css({ overflowY: { md: "auto" }, px: { lg: "space4" }, pb: { lg: "space4" } })}
      >
        <section className={cx(s.stack, css({ gap: "space16", mdDown: { gap: "space8" } }))}>
          <div className={s.split}>
            <small className={s.metadata}>
              <span>{term(home.stage)}</span>
              <span>{term(home.kind)}</span>
              {updated && (
                <span>
                  {t("Updated ", "更新于 ") +
                    (updated === today() ? t("today", "今天") : date(updated))}
                </span>
              )}
            </small>
            <div className={s.line}>
              <button className={s.link} onClick={() => open("edit")}>
                {t("Edit", "编辑")}
              </button>
              {home.url && (
                <a className={s.link} target="_blank" rel="noreferrer" href={home.url}>
                  {t("Listing", "房源链接")}
                  <ArrowUpRight size={14} />
                </a>
              )}
            </div>
          </div>
          <h1 className={s.trim}>
            {home.name}, {home.suburb}
          </h1>
          <div className={cx(s.metadata, s.sub)}>
            <span>
              {home.beds ?? "—"} {t("bed", "卧")}
            </span>
            <span>
              {home.baths ?? "—"} {t("bath", "卫")}
            </span>
            <span>
              {home.area ?? "—"} m² {t("land", "土地")}
            </span>
          </div>
          {(home.nextOpen || home.nextAction) && (
            <div
              className={cx(
                s.wrap,
                css({
                  bg: "accent-soft",
                  color: "accent",
                  rounded: "sheet",
                  p: "space12",
                  mdDown: { py: "space8" }
                })
              )}
            >
              {home.nextOpen && (
                <strong>
                  {home.nextOpen.startsWith(today())
                    ? t("Today", "今天")
                    : date(home.nextOpen.slice(0, 10))}{" "}
                  {home.nextOpen.slice(11, 16)}
                </strong>
              )}
              {home.nextAction}
            </div>
          )}
          <div
            className={css({
              display: "grid",
              gridTemplateColumns: { base: "minmax(0,1fr)", lg: "repeat(2,minmax(0,1fr))" },
              gap: "space16"
            })}
          >
            <div className={s.stack}>
              <PriceCard home={home} show={show} update={() => open("price")} />
              {guide && <QuoteBlock entry={guide} />}
              {latest &&
                latest.id !== guide?.id &&
                !latest.observationFor &&
                !questions.some((q) => q.evidenceIds?.includes(latest.id)) && (
                  <QuoteBlock entry={latest} />
                )}
              <div className={s.split}>
                <button className={s.outline} onClick={() => open("inspection")}>
                  {t("Add inspection note", "添加看房记录")}
                </button>
                <button className={s.link} onClick={() => open("evidence")}>
                  {t("Add evidence", "添加证据")}
                </button>
              </div>
            </div>
            <div className={s.stack}>
              <div className={s.split}>
                <h2>{t("Open questions", "待核查问题")}</h2>
                <button className={s.link} onClick={() => open("question")}>
                  {t("Add check", "添加问题")}
                </button>
              </div>
              {!count && <p className={s.sub}>{t("No open questions", "暂无待核查问题")}</p>}
              {questions.map((q) => (
                <div className={s.stack} key={q.id}>
                  <div className={s.card()}>
                    <QuestionRow q={q} />
                    <div className={s.split}>
                      <button className={s.link} onClick={() => open("draft", q)}>
                        {t("Ask", "询问")}
                      </button>
                      <button className={s.link} onClick={() => open("answer", q)}>
                        {q.conflict ? t("Resolve", "解决矛盾") : t("Answer", "记录回答")}
                      </button>
                    </div>
                    {entries
                      .filter((e) => e.observationFor === q.id)
                      .map((e) => (
                        <QuoteBlock key={e.id} entry={e} />
                      ))}
                  </div>
                  {q.evidenceIds?.length ? (
                    <div
                      className={
                        q.evidenceIds.length === 2
                          ? css({
                              display: "grid",
                              gap: "space8",
                              gridTemplateColumns: { base: "1fr", md: "repeat(2,minmax(0,1fr))" }
                            })
                          : undefined
                      }
                    >
                      {q.evidenceIds.map((id) => (
                        <QuoteBlock key={id} entry={home.entries.find((e) => e.id === id)!} />
                      ))}
                    </div>
                  ) : null}
                </div>
              ))}
              {!guide?.guide && (
                <div className={s.card()}>
                  {t("Confirm the current price guide", "确认当前指导价")}
                  <p className={s.sub}>
                    {home.priceAskedAt ? t("Awaiting reply", "待回复") : t("To ask", "待询问")}
                  </p>
                </div>
              )}
              {!!count && (
                <button className={s.outline} onClick={() => open("draft")}>
                  {t("Draft enquiry", "生成询问草稿")}
                </button>
              )}
              {done.length > 0 && (
                <details>
                  <summary>
                    {t("Answered", "已回答")} ({done.length})
                  </summary>
                  {done.map((q) => (
                    <div key={q.id}>
                      <QuestionRow q={q} />
                      <QuoteBlock entry={entries.find((e) => e.id === q.answerId)!} />
                      <button className={s.link} onClick={() => reopen(q)}>
                        {t("Reopen", "重新打开")}
                      </button>
                    </div>
                  ))}
                </details>
              )}
            </div>
          </div>
          <button
            className={s.outline}
            aria-expanded={history}
            onClick={() => (history ? setHistory(false) : show())}
          >
            {t("Evidence", "证据")} ({home.entries.length})
          </button>
          {history && (
            <section id="history" className={cx(s.stack, s.card())}>
              <div className={s.wrap}>
                {["", "Listing", "Agent", "Note", "Inspection", "Document"].map((k) => (
                  <button
                    key={k}
                    className={s.outline}
                    aria-pressed={!specific && filter === k}
                    onClick={() => {
                      setSpecific(undefined);
                      setFilter(k);
                    }}
                  >
                    {k ? term(k) : t("All", "全部")}
                  </button>
                ))}
              </div>
              <History
                home={home}
                save={save}
                entries={home.entries
                  .filter((e) => (specific ? e.id === specific.id : !filter || e.source === filter))
                  .reverse()}
              />
            </section>
          )}
        </section>
      </div>
      <button className={s.fab} onClick={() => open("quick")}>
        <span className={s.desktop}>
          {t("+ Paste an email or add a note…", "＋ 粘贴邮件或添加笔记…")}
        </span>
        <span className={s.mobile}>{t("+ Note", "＋ 笔记")}</span>
      </button>
    </div>
  );
}
function History({
  entries,
  home,
  save
}: {
  entries: Evidence[];
  home: Home;
  save: (home: Home) => void;
}) {
  const { t } = useWords();
  return entries.length ? (
    <>
      {entries.map((e) => (
        <div key={e.id}>
          <Source entry={e} home={home} />
          {!e.voidedAt && (
            <details>
              <summary className={s.link}>{t("Void evidence", "作废证据")}</summary>
              <form
                className={s.stack}
                onSubmit={(event) => {
                  event.preventDefault();
                  save(
                    voidEntry(
                      home,
                      e.id,
                      String(new FormData(event.currentTarget).get("reason")).trim()
                    )
                  );
                }}
              >
                <p>
                  {t(
                    "Keep this in history but exclude it from current results. Linked answers reopen.",
                    "保留历史，排除当前记录，重新打开关联问题。"
                  )}
                </p>
                <input
                  aria-label={t("Reason (optional)", "原因（可选）")}
                  name="reason"
                  maxLength={300}
                />
                <button className={s.outline}>{t("Confirm void", "确认作废")}</button>
              </form>
            </details>
          )}
        </div>
      ))}
    </>
  ) : (
    <p className={s.sub}>{t("No matching evidence yet.", "暂无相应记录。")}</p>
  );
}
export function Comparison({
  homes,
  select,
  prefs,
  update
}: {
  homes: Home[];
  select: (id: string) => void;
  prefs?: Preferences;
  update: (prefs: Preferences) => void;
}) {
  const [ids, setIds] = useState(homes.slice(0, 3).map((h) => h.id));
  const selected = homes.filter((h) => ids.includes(h.id));
  const { t, price, term, date } = useWords();
  const [min, setMin] = useState(String(prefs?.minBeds ?? ""));
  const [budget, setBudget] = useState(String(prefs?.budget ?? ""));
  function change(b: string, m: string) {
    setMin(m);
    setBudget(b);
    if ([b, m].every((v) => /^\d*$/.test(v)) && Number(b) <= 9999999999 && Number(m) <= 100)
      update({ budget: b ? Number(b) : undefined, minBeds: m ? Number(m) : undefined });
  }
  const rows: [string, (home: Home) => ReactNode][] = [
    [
      t("Price guide", "指导价"),
      (h) => {
        const { guide } = view(h);
        return (
          <>
            <strong>{price(guide)}</strong>
            {guide?.basis && <p className={s.sub}>{term(guide.basis)}</p>}
            {guide?.guide && Number(budget) > 0 && guide.guide > Number(budget) && (
              <span className={s.pill({ tone: "amber" })}>{t("Above budget", "超出预算")}</span>
            )}
          </>
        );
      }
    ],
    [
      t("Source", "报价来源"),
      (h) => {
        const { guide } = view(h);
        return guide ? term(guide.source) + " · " + date(guide.day) : "—";
      }
    ],
    [
      t("Bedrooms", "卧室"),
      (h) => (
        <>
          {h.beds ?? "—"}{" "}
          {h.beds !== null && h.beds < Number(min) && (
            <span className={s.pill({ tone: "amber" })}>{t("Below minimum", "低于要求")}</span>
          )}
        </>
      )
    ],
    [t("Bathrooms", "浴室"), (h) => h.baths ?? "—"],
    [t("Land size", "土地面积"), (h) => (h.area === null ? "—" : h.area + " m²")],
    [t("Status", "跟进状态"), (h) => term(h.stage)],
    [
      t("Pending checks", "待核查"),
      (h) => {
        const v = view(h);
        return (
          <>
            {!v.guide?.guide && <p>{t("Confirm price", "确认价格")}</p>}
            {v.questions.map((q) => (
              <QuestionRow key={q.id} q={q} />
            ))}{" "}
            {!v.count && "—"}
          </>
        );
      }
    ],
    [
      t("Last inspection", "看房记录"),
      (h) =>
        view(h)
          .entries.filter((e) => e.source === "Inspection")
          .at(-1)?.quote ?? "—"
    ]
  ];
  return (
    <section className={s.stack}>
      <h1>{t("Compare properties", "对比房源")}</h1>
      <p className={s.sub}>
        {t(
          "Choose two or three homes. Compare recorded guides in AUD. They are not valuations.",
          "选择两到三套房源。金额为记录的澳元指导价，不代表估值。"
        )}
      </p>
      <div className={s.wrap}>
        {homes.map((h) => (
          <label key={h.id} className={s.outline}>
            <input
              type="checkbox"
              checked={ids.includes(h.id)}
              disabled={!ids.includes(h.id) && ids.length >= 3}
              onChange={(e) =>
                setIds(e.target.checked ? [...ids, h.id] : ids.filter((id) => id !== h.id))
              }
            />
            {h.name}
          </label>
        ))}
      </div>
      <div className={s.pair}>
        <label className={s.field}>
          {t("Minimum beds", "最少卧室")}
          <input
            type="number"
            min="0"
            value={min}
            placeholder={t("Any", "不限")}
            onChange={(e) => change(budget, e.target.value)}
          />
        </label>
        <label className={s.field}>
          {t("Budget · AUD", "预算 · 澳元")}
          <input
            type="number"
            min="0"
            value={budget}
            placeholder={t("Any", "不限")}
            onChange={(e) => change(e.target.value, min)}
          />
        </label>
      </div>
      {selected.length < 2 ? (
        <p className={s.source}>
          {t(
            "Select at least two properties from your shortlist.",
            "请先在清单中添加并选择至少两套房。"
          )}
        </p>
      ) : (
        <div className={s.scroll}>
          <table
            style={{ width: "100%", tableLayout: "fixed", minWidth: 120 + selected.length * 193 }}
          >
            <thead>
              <tr>
                <th className={s.cell} scope="col">
                  {t("Property", "房源")}
                </th>
                {selected.map((h) => (
                  <th className={s.cell} key={h.id} scope="col">
                    <button className={s.link} onClick={() => select(h.id)}>
                      {h.name} <ArrowUpRight size={15} />
                    </button>
                    <p className={s.sub}>
                      {h.suburb} · {term(h.kind)}
                    </p>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map(([title, value]) => (
                <tr key={title}>
                  <th className={s.cell} scope="row">
                    {title}
                  </th>
                  {selected.map((h) => (
                    <td className={s.cell} key={h.id}>
                      {value(h)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
