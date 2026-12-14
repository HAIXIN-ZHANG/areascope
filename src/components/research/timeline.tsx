import { css, cx } from "styled-system/css";
import {
  type priceHistory,
  money,
  view,
  today,
  type Home,
  type Check,
  type Evidence
} from "@/lib/research/book";
import { useWords } from "./words";
import * as s from "./styles";

export function Timeline({
  history,
  compact = false,
  show
}: {
  history: ReturnType<typeof priceHistory>;
  compact?: boolean;
  show?: (entry: Evidence) => void;
}) {
  const { t, date, price } = useWords();
  if (history.points.length < 2 || (compact && history.changes < 2)) return null;
  const points = history.points.slice(-3);
  return (
    <span className={cx(s.line, css({ alignItems: "flex-start" }))}>
      {points.map(({ entry: e, correctedBy }) => {
        const corrected = !!correctedBy;
        const label =
          (correctedBy
            ? price(e) + t(" corrected to ", " 更正为 ") + price(correctedBy)
            : price(e)) +
          t(", ", "，") +
          date(e.day);
        const dot = (
          <span
            aria-hidden
            className={cx(
              css({ display: "block", rounded: "full", border: "1px solid currentColor" }),
              compact ? css({ boxSize: "7px" }) : css({ boxSize: "9px" }),
              !corrected && css({ bg: "currentColor" }),
              compact &&
                corrected &&
                css({
                  position: "relative",
                  _after: {
                    content: '""',
                    height: "1px",
                    position: "absolute",
                    top: "2px",
                    left: "-2px",
                    right: "-2px",
                    bg: "currentColor"
                  }
                })
            )}
          />
        );
        return compact ? (
          <span key={e.id} role="img" aria-label={label} title={label}>
            {dot}
          </span>
        ) : (
          <button
            key={e.id}
            aria-label={label}
            onClick={() => show?.(e)}
            className={css({
              flex: 1,
              minW: 0,
              textAlign: "left",
              display: "grid",
              gap: "space4",
              fontSize: "meta"
            })}
          >
            {dot}
            {corrected ? <s>{price(e)}</s> : <strong>{price(e)}</strong>}
            <small>{date(e.day)}</small>
          </button>
        );
      })}
    </span>
  );
}

export function PriceCard({
  home,
  update,
  show
}: {
  home: Home;
  update: () => void;
  show: (entry: Evidence) => void;
}) {
  const { guide, history, delta } = view(home);
  const point = history.current;
  const { t, price, term, date } = useWords();
  return (
    <section className={cx(s.card(), s.stack)}>
      <div className={s.split}>
        <span className={s.sub}>
          {guide?.basis ? term(guide.basis) : t("Price guide", "指导价")} · AUD
        </span>
        <button className={s.link} onClick={update}>
          {t("Update price", "更新报价")}
        </button>
      </div>
      <div>
        <strong className={cx("guide", s.price)}>{price(guide)}</strong>
        {point?.range && (
          <p className={s.sub} data-testid="guide-range">
            {point.range}
          </p>
        )}
        <div className={cx(s.wrap, s.sub)}>
          {point?.corrects ? (
            <span>
              {t("Corrected from ", "更正前 ")}
              {price(point.corrects)}
            </span>
          ) : delta ? (
            <span className={s.pill()} data-testid="delta">
              {delta < 0 ? "−" : "+"}
              {money(Math.abs(delta))}
            </span>
          ) : null}
          {guide && (
            <span>
              {term(guide.source)} · {date(guide.day)}
            </span>
          )}
        </div>
      </div>
      <Timeline history={history} show={show} />
    </section>
  );
}
export function QuoteBlock({ entry }: { entry: Evidence }) {
  const { term, date, t } = useWords();
  return (
    <blockquote className={css({ px: "space8", py: "space4", minW: 0, fontSize: "meta" })}>
      <small>
        {term(entry.source)} · {date(entry.day)}
      </small>
      <p className={css({ mt: "space4", whiteSpace: "pre-wrap" })}>
        {entry.voidedAt ? (
          <>
            <s>{entry.quote}</s> {t("Voided", "已作废")}
          </>
        ) : (
          entry.quote
        )}
      </p>
    </blockquote>
  );
}
export function QuestionRow({ q }: { q: Check }) {
  const { t, date } = useWords();
  return (
    <div data-question={q.id}>
      <strong>{q.question}</strong>
      <div
        className={cx(
          s.metadata,
          s.sub,
          q.conflict && q.status !== "resolved" && css({ color: "red" })
        )}
      >
        {q.conflict && <span>{t("⚠ Conflict", "⚠ 矛盾")}</span>}
        <span>
          {q.status === "resolved"
            ? t("Resolved", "已解决")
            : q.status === "awaiting"
              ? t("Awaiting reply", "待回复")
              : t("To ask", "待询问")}
        </span>
        {q.askedAt && (
          <span>
            {q.askedAt === today()
              ? t("Asked today", "今天已问")
              : t("Asked ", "已问 ") + date(q.askedAt)}
          </span>
        )}
      </div>
    </div>
  );
}
