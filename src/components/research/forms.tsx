import { useEffect, useRef, useState, type ReactNode, type FormEvent } from "react";
import { ArrowRight, X, ExternalLink } from "lucide-react";
import { amounts, matchesGuide } from "@/lib/research/claims.mjs";
import {
  bases,
  sources,
  stages,
  kinds,
  uid,
  today,
  money,
  safeUrl,
  view,
  addEntry,
  fingerprint,
  type Check,
  type Home,
  type Evidence
} from "@/lib/research/book";
import { ChoiceCard, FullWidthButton } from "./controls";
import * as s from "./styles";
import { css, cx } from "styled-system/css";
import { useWords } from "./words";

type DialogProps = { title: string; close: () => void; error: string };
export function Modal({
  title,
  close,
  children,
  headerAction,
  error
}: DialogProps & { children: ReactNode; headerAction?: ReactNode }) {
  const { t } = useWords();
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current!;
    const opener = document.activeElement;
    dialog.showModal();
    const viewport = window.visualViewport;
    function fit() {
      if (!viewport) return;
      dialog.style.maxHeight = Math.floor(viewport.height * 0.92) + "px";
      dialog.style.top = viewport.offsetTop + "px";
      dialog.style.bottom = window.innerHeight - viewport.height - viewport.offsetTop + "px";
    }
    fit();
    viewport?.addEventListener("resize", fit);
    viewport?.addEventListener("scroll", fit);
    return () => {
      viewport?.removeEventListener("resize", fit);
      viewport?.removeEventListener("scroll", fit);
      dialog.close();
      if (!(opener instanceof HTMLElement) || opener === document.body) return;
      if (opener.isConnected) {
        opener.focus({ preventScroll: true });
      } else {
        const heading = document.querySelector<HTMLElement>("main h1");
        if (heading) {
          heading.tabIndex = -1;
          heading.focus({ preventScroll: true });
        }
      }
    };
  }, []);
  useEffect(() => {
    if (error) ref.current?.querySelector("[role=alert]")?.scrollIntoView({ block: "nearest" });
  }, [error]);
  return (
    <dialog
      className={s.modal}
      ref={ref}
      aria-labelledby="research-modal"
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
    >
      <header
        className={cx(
          s.line,
          css({ flexShrink: 0, justifyContent: "space-between", pb: "space8" })
        )}
      >
        <button
          type="button"
          className={s.button({ tone: "link", size: "touch" })}
          aria-label={t("Close", "关闭")}
          onClick={close}
        >
          <X size={20} />
        </button>
        <h2 id="research-modal" className={css({ flex: 1 })}>
          {title}
        </h2>
        {headerAction}
      </header>
      <div
        className={css({ overflowY: "auto", overscrollBehavior: "contain", minH: 0, p: "space4" })}
      >
        {children}
        {error && (
          <p className={s.error} role="alert">
            {error}
          </p>
        )}
      </div>
    </dialog>
  );
}

export function Source({ entry, home }: { entry: Evidence; home: Home }) {
  const { term, date, price, t } = useWords();
  const related = home.checks.find((q) => q.id === (entry.checkId ?? entry.observationFor));
  return (
    <article className={s.source}>
      <div className={s.split}>
        <strong>{term(entry.source)}</strong>
        <small>{date(entry.day)}</small>
      </div>
      <div className={s.wrap}>
        {entry.guide !== undefined && (
          <span className={s.pill()}>
            {entry.basis ? term(entry.basis) + " " : ""}
            {price(entry)}
          </span>
        )}
        {entry.change === "correction" && <small>{t("Correction", "更正")}</small>}{" "}
      </div>
      {related && <p className={s.sub}>{related.question}</p>}
      {entry.voidedAt ? (
        <p>
          <s>{entry.quote}</s> · {t("Voided", "已作废")} {date(entry.voidedAt)} {entry.voidReason}
        </p>
      ) : (
        <p className={s.sub}>{entry.quote}</p>
      )}
      {entry.url && (
        <a className={s.link} target="_blank" rel="noreferrer" href={entry.url}>
          {new URL(entry.url).hostname}
          <ExternalLink size={14} />
        </a>
      )}
    </article>
  );
}
function Options({ items }: { items: readonly string[] }) {
  const { term } = useWords();
  return items.map((v) => (
    <option value={v} key={v}>
      {term(v)}
    </option>
  ));
}
type Save = (home: Home) => void;
const read = (form: FormData, key: string) => String(form.get(key) ?? "").trim();
function numberValue(form: FormData, key: string) {
  const v = read(form, key);
  return v === "" ? null : Number(v);
}

export function DetailsForm({
  home,
  save,
  remove
}: {
  home?: Home;
  save: Save;
  remove: () => void;
}) {
  const { t } = useWords();
  const [error, setError] = useState("");

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const name = read(data, "name"),
      suburb = read(data, "suburb"),
      url = read(data, "url");
    if (!name || !suburb) return setError(t("Enter a name and suburb.", "请输入名称和区域。"));
    if (!safeUrl(url))
      return setError(t("Use a public http or https link.", "请输入 http 或 https 链接。"));
    const next: Home = {
      ...home,
      id: home?.id ?? uid(),
      nextOpen: read(data, "nextOpen") ? read(data, "nextOpen") + ":00+08:00" : undefined,
      nextAction: read(data, "nextAction") || undefined,
      entries: home?.entries ?? [],
      checks: home?.checks ?? [],
      name,
      suburb,
      url,
      kind: read(data, "kind") as Home["kind"],
      stage: read(data, "stage") as Home["stage"],
      beds: numberValue(data, "beds"),
      baths: numberValue(data, "baths"),
      area: numberValue(data, "area")
    };
    const guide = numberValue(data, "guide");
    const note = read(data, "note");
    if (!home) {
      const basis = read(data, "basis") as Evidence["basis"];
      if (guide)
        next.entries.push({
          id: uid(),
          day: today(),
          source: "Note",
          change: "revision",
          quote: "Manual entry: " + basis + " " + money(guide),
          basis,
          guide,
          url
        });
      if (note) next.entries.push({ id: uid(), day: today(), source: "Note", quote: note, url });
    }
    save(next);
  }
  return (
    <>
      <form className={s.stack} onSubmit={submit}>
        <label className={s.field}>
          {t("Address or nickname", "地址或名称")}
          <input
            name="name"
            placeholder={t("e.g. 12 Example Street", "例如 12 Example Street")}
            required
            maxLength={120}
            defaultValue={home?.name}
          />
        </label>
        <div className={s.pair}>
          <label className={s.field}>
            {t("Suburb", "区域")}
            <input name="suburb" required maxLength={80} defaultValue={home?.suburb} />
          </label>
          <label className={s.field}>
            {t("Property type", "房产类型")}
            <select name="kind" defaultValue={home?.kind}>
              <Options items={kinds} />
            </select>
          </label>
        </div>
        <div className={s.line}>
          {(
            [
              ["beds", t("Beds", "卧室")],
              ["baths", t("Baths", "浴室")],
              ["area", t("Land · m²", "土地 · ㎡")]
            ] as const
          ).map(([key, title]) => (
            <label className={s.field} key={key}>
              {title}
              <input
                type="number"
                inputMode="numeric"
                name={key}
                min="0"
                max={key === "area" ? 1e9 : 100}
                defaultValue={home?.[key] ?? ""}
                placeholder="—"
              />
            </label>
          ))}
        </div>
        <label className={s.field}>
          {t("Listing link (optional)", "房源链接（可选）")}
          <input
            name="url"
            type="url"
            placeholder="https://"
            maxLength={2048}
            defaultValue={home?.url}
          />
        </label>
        <label className={s.field}>
          {t("Status", "跟进状态")}
          <select name="stage" defaultValue={home?.stage}>
            <Options items={stages} />
          </select>
        </label>
        <label className={s.field}>
          {t("Next home open · Perth", "下次看房 · 珀斯时间")}
          <input
            name="nextOpen"
            type="datetime-local"
            defaultValue={home?.nextOpen?.slice(0, 16)}
          />
        </label>
        <label className={s.field}>
          {t("Next action", "下一步")}
          <input name="nextAction" maxLength={120} defaultValue={home?.nextAction} />
        </label>
        {!home && (
          <>
            <div className={s.pair}>
              <label className={s.field}>
                {t("Guide · AUD", "指导价 · 澳元")}
                <input
                  name="guide"
                  min={1}
                  max={9999999999}
                  type="number"
                  inputMode="numeric"
                  placeholder={t("Unknown", "待确认")}
                />
              </label>
              <label className={s.field}>
                {t("Price type", "价格类型")}
                <select name="basis">
                  <Options items={bases} />
                </select>
              </label>
            </div>
            <label className={s.field}>
              {t("Initial note (optional)", "初始笔记（可选）")}
              <textarea name="note" maxLength={6000} />
            </label>
          </>
        )}
        {error && (
          <p role="alert" className={s.error}>
            {error}
          </p>
        )}
        <div className={s.split}>
          {home ? (
            <button type="button" className={s.link} onClick={remove}>
              {t("Remove property", "移除房源")}
            </button>
          ) : (
            <small>{t("Only name and suburb are required.", "仅需填写名称和区域。")}</small>
          )}
          <button className={s.solid}>
            {t("Save property", "保存房源")}
            <ArrowRight size={16} />
          </button>
        </div>
      </form>
    </>
  );
}
export type Purpose = "quick" | "price" | "inspection" | "answer" | "evidence";
export function EntryDialog({
  home,
  purpose,
  check,
  save,
  demo,
  dialog
}: {
  home: Home;
  purpose: Purpose;
  check?: Check;
  save: Save;
  demo: boolean;
  dialog: DialogProps;
}) {
  const { t, price } = useWords();
  const [quote, setQuote] = useState("");
  const [mode, setMode] = useState(purpose === "price" ? "set" : "keep");
  const [amount, setAmount] = useState("");
  const [choice, setChoice] = useState<number>();
  const [change, setChange] = useState<Evidence["change"]>();
  const [error, setError] = useState("");
  const [review, setReview] = useState<Evidence>();
  const current = view(home);
  const values = amounts(quote);
  const selected = values.length === 1 ? values[0] : choice;
  const [day, setDay] = useState(today);
  const [basis, setBasis] = useState(current.guide?.basis ?? bases[0]);
  const older = !!current.guide && day < current.guide.day;
  const sameAmount = selected !== undefined && selected === current.guide?.guide;
  const same = mode === "set" && sameAmount && basis === current.guide?.basis;
  const needsKind = mode === "set" && !!current.guide?.guide && !older && !sameAmount;
  const requiresReview = (mode !== "keep" && !same) || check?.conflict;
  function editQuote(text: string) {
    setQuote(text);
    setChoice(undefined);
    setChange(undefined);
    setAmount("");
    setError("");
  }
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const e: Evidence = {
      id: uid(),
      day: read(data, "day"),
      quote: quote.trim(),
      source: read(data, "source") as Evidence["source"],
      url: read(data, "url")
    };
    if (!e.quote)
      return setError(t("Add the original wording or your observation.", "请填写原文或观察记录。"));
    if (!safeUrl(e.url))
      return setError(t("Enter an http or https link.", "请输入 http 或 https 链接。"));
    if (check) e.checkId = check.id;
    const link = read(data, "link");
    if (link) e.observationFor = link;
    if (mode === "set") {
      if (needsKind && !change)
        return setError(t("Choose correction or new guide.", "请选择更正或新报价。"));
      const n = Number(amount || selected);
      if (!matchesGuide(e.quote, n, choice))
        return setError(t("The price must match the quote.", "价格必须与原文一致。"));
      if (!same) {
        e.guide = n;
        e.change = needsKind && change === "correction" ? "correction" : "revision";
        if (e.change === "correction") e.corrects = current.guide?.id;
        e.basis = basis;
        if (values.length > 1) e.selectedAmount = choice;
      }
    }
    if (mode === "clear") e.guide = null;
    if (home.entries.some((v) => fingerprint(v) === fingerprint(e)))
      return setError(t("This evidence is already recorded.", "已记录这条证据。"));
    setError("");
    if (requiresReview) setReview(e);
    else save(addEntry(home, e));
  }
  const noteInHeader = purpose === "inspection" && mode === "keep" && !review;
  const headerAction = noteInHeader ? (
    <button form="entry-form" type="submit" className={s.button({ tone: "solid", size: "touch" })}>
      {t("Save note", "保存记录")}
    </button>
  ) : null;
  return (
    <Modal {...dialog} headerAction={headerAction}>
      <form id="entry-form" className={s.stack} hidden={!!review} onSubmit={submit}>
        <strong>
          {home.name} · {home.suburb}
        </strong>
        {demo && purpose === "price" && !quote && (
          <button
            type="button"
            className={s.outline}
            onClick={() => {
              const old = current.guide?.guide;
              editQuote(
                old
                  ? "The new guide is " + money(old + 5000) + ", replacing " + money(old) + "."
                  : "Offers from $810,000."
              );
            }}
          >
            {t("Try a sample agent reply", "试用示例中介回复")}
          </button>
        )}
        {check && (
          <>
            <strong>{check.question}</strong>
            {check.evidenceIds?.map((id) => (
              <Source key={id} home={home} entry={home.entries.find((e) => e.id === id)!} />
            ))}
          </>
        )}
        <label className={s.field}>
          {t("Excerpt or observation", "原文或现场记录")}
          <textarea
            required
            maxLength={6000}
            rows={4}
            value={quote}
            onChange={(ev) => editQuote(ev.target.value)}
          />
        </label>
        {purpose === "inspection" && (
          <label className={s.field}>
            {t("Link to a question", "关联问题")}
            <select name="link">
              <option value="">{t("Optional", "可选")}</option>
              {current.questions.map((q) => (
                <option key={q.id} value={q.id}>
                  {q.question}
                </option>
              ))}
            </select>
          </label>
        )}
        <label className={s.field}>
          {t("Source", "来源")}
          <select
            name="source"
            defaultValue={
              purpose === "inspection"
                ? "Inspection"
                : purpose === "price" || check
                  ? "Agent"
                  : "Note"
            }
          >
            <Options items={sources} />
          </select>
        </label>
        {mode === "keep" && values.length > 0 && (
          <button type="button" className={s.outline} onClick={() => setMode("set")}>
            {t("Record as price update?", "记录为报价变动？")}
          </button>
        )}
        <details open={mode !== "keep"}>
          <summary className={s.link}>{t("More", "更多")}</summary>
          <div className={s.stack}>
            <label className={s.field}>
              {t("Source date", "来源日期")}
              <input
                name="day"
                type="date"
                required
                value={day}
                onChange={(ev) => {
                  setDay(ev.target.value);
                  setChange(undefined);
                }}
                max={today()}
              />
            </label>
            <label className={s.field}>
              {t("Source link (optional)", "来源链接（可选）")}
              <input type="url" name="url" maxLength={2048} />
            </label>
            <label className={s.field}>
              {t("Price guide", "指导价")}
              <select
                value={mode}
                onChange={(e) => {
                  setMode(e.target.value);
                  setChange(undefined);
                }}
              >
                <option value="keep">{t("Keep current guide", "保持当前报价")}</option>
                <option value="set">{t("Record a new guide", "记录新报价")}</option>
                <option value="clear">
                  {t("Withdraw guide · mark unknown", "撤回报价，标为未知")}
                </option>
              </select>
            </label>
          </div>
        </details>
        {mode === "set" && (
          <>
            {values.length > 1 ? (
              <fieldset
                role="radiogroup"
                aria-label={t("Select the new guide", "选择报价")}
                className={s.stack}
              >
                <legend>{t("Choose the amount to record", "选择要记录的金额")}</legend>
                <small>
                  {t(
                    "Ranges: choose the figure you want to track; the full range stays in the quote",
                    "若是价格区间，请选择要跟踪的金额，原文将保留完整区间。"
                  )}
                </small>
                {values.map((v) => (
                  <ChoiceCard
                    key={v}
                    name="amount"
                    label={money(v)}
                    checked={choice === v}
                    onPick={() => {
                      setChoice(v);
                      setAmount("");
                      setChange(undefined);
                      setError("");
                    }}
                  />
                ))}
              </fieldset>
            ) : (
              <label className={s.field}>
                {t("Amount · AUD", "金额 · 澳元")}
                <input
                  type="number"
                  min={1}
                  max={9999999999}
                  value={amount || selected || ""}
                  onChange={(ev) => {
                    setAmount(ev.target.value);
                    setError("");
                  }}
                />
              </label>
            )}
            {!values.length && quote && (
              <small>
                {t(
                  "Include a whole AUD amount in the original quote.",
                  "请在原文中提供完整澳元金额。"
                )}
              </small>
            )}
            <label className={s.field}>
              {t("Price type", "价格类型")}
              <select
                name="basis"
                value={basis}
                onChange={(ev) => setBasis(ev.target.value as typeof basis)}
              >
                <Options items={bases} />
              </select>
            </label>
            {same && (
              <p>
                {t(
                  "This matches the current guide. Only the evidence will be added.",
                  "金额和价格类型相同，仅新增证据。"
                )}
              </p>
            )}
            {needsKind && selected !== undefined && (
              <fieldset
                className={s.stack}
                role="radiogroup"
                aria-label={t("Change type", "变更类型")}
              >
                <legend>{t("What changed?", "变更原因")}</legend>
                <ChoiceCard
                  name="change"
                  label={t("This corrects an earlier figure", "更正之前的金额")}
                  checked={change === "correction"}
                  onPick={() => setChange("correction")}
                />
                <ChoiceCard
                  name="change"
                  label={t("This is a new guide", "这是新的报价")}
                  checked={change === "revision"}
                  onPick={() => setChange("revision")}
                />
              </fieldset>
            )}
          </>
        )}
        {error && (
          <p className={s.error} role="alert">
            {error}
          </p>
        )}
        {!noteInHeader && (
          <FullWidthButton disabled={mode === "set" && (!selected || (needsKind && !change))}>
            {same && !check?.conflict
              ? t("Save as evidence · guide unchanged", "保存为证据 · 报价不变")
              : requiresReview
                ? t("Review update", "核对更新")
                : t("Save note", "保存记录")}
          </FullWidthButton>
        )}
        {same && (
          <button
            type="button"
            className={s.outline}
            onClick={() => {
              if (values.length > 1) setChoice(undefined);
              else editQuote("");
            }}
          >
            {t("Choose another amount", "选择其他金额")}
          </button>
        )}
      </form>
      {review && (
        <div className={s.stack}>
          <strong>{home.name}</strong>
          <Source home={home} entry={review} />
          {review.guide !== undefined &&
            (older ? (
              <p>
                {t(
                  "Added to the history. The current guide stays " + price(current.guide) + ".",
                  "已补录到历史记录。当前指导价仍为" + price(current.guide) + "。"
                )}
              </p>
            ) : (
              <p>
                {review.change === "correction" ? t("Corrected from ", "更正前 ") : ""}
                {price(current.guide)} → {price(review)}
              </p>
            ))}
          {check?.conflict && (
            <p>{t("Resolve this conflict using the new answer?", "使用新答复解决这项冲突？")}</p>
          )}
          <FullWidthButton onClick={() => save(addEntry(home, review))}>
            {t("Approve update", "确认更新")}
          </FullWidthButton>
          <button className={s.link} onClick={() => setReview(undefined)}>
            {t("Back", "返回")}
          </button>
        </div>
      )}
    </Modal>
  );
}
