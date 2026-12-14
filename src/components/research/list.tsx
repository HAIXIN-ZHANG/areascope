import { Timeline } from "./timeline";
import { css, cx } from "styled-system/css";
import { type Home, view, money } from "@/lib/research/book";
import { useWords } from "./words";
import * as s from "./styles";

export function ListRow({
  home: h,
  chosen,
  pick
}: {
  home: Home;
  chosen: boolean;
  pick: () => void;
}) {
  const { t, term, date } = useWords();
  const { guide, history, conflict, count } = view(h);
  const changed = h.entries.at(-1)?.day;
  return (
    <button data-home={h.id} className={s.row} aria-current={chosen} onClick={pick}>
      <span className={s.line}>
        <span title={term(h.stage)} className={s.dot({ stage: h.stage })} />
        <strong className={s.trim}>{h.name}</strong>
        <strong>{guide?.guide ? money(guide.guide) : t("No guide", "暂无报价")}</strong>
      </span>
      <span
        className={cx(
          s.line,
          css({ mt: "3px", fontSize: "caption", color: "ink-2", minH: "20px" })
        )}
      >
        <span className={s.trim}>
          {h.suburb}
          {changed && " · " + date(changed)}
        </span>
        <Timeline compact history={history} />
        {conflict ? (
          <span className={s.pill({ tone: "red" })}>{t("Conflict", "矛盾")}</span>
        ) : !guide?.guide ? (
          <span className={s.pill({ tone: "amber" })}>{t("Ask price", "询价")}</span>
        ) : count ? (
          count + t(" open", " 项待处理")
        ) : (
          term(h.stage)
        )}
      </span>
    </button>
  );
}
export function Segments({ value, change }: { value: string; change: (v: string) => void }) {
  const { t } = useWords();
  return (
    <div className={css({ display: "flex", gap: "space4", rounded: "7px", p: "2px" })}>
      {["active", "all", "passed"].map((v, i) => (
        <button
          key={v}
          className={css({
            flex: 1,
            minH: { base: "44px", md: "24px" },
            minW: { base: "44px", md: "24px" },
            bg: "bg",
            p: "8px",
            fontSize: "caption",
            rounded: "6px",
            color: "ink-2",
            "&[aria-pressed=true]": { color: "panel", bg: "ink", shadow: "hairline" }
          })}
          aria-pressed={value === v}
          onClick={() => change(v)}
        >
          {[t("Active", "跟进中"), t("All", "全部"), t("Passed", "已排除")][i]}
        </button>
      ))}
    </div>
  );
}
