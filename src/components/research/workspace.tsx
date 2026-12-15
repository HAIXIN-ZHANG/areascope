"use client";

import { useEffect, useRef, useState } from "react";
import { Database, Download, FileDown, Plus, RotateCcw, House } from "lucide-react";
import {
  type Mode,
  type Home,
  type Book,
  type Check,
  group,
  today,
  view,
  parseBook,
  uid,
  enquiry,
  maxBytes
} from "@/lib/research/book";
import { expiredDemoVisits, initial } from "@/lib/research/demo";
import { TopNav, TabBar, Visits } from "./visits";
import { useBook } from "./use-book";
import { FullWidthButton } from "./controls";
import { ListRow, Segments } from "./list";
import { LanguageToggle } from "../language-toggle";
import { DetailsForm, EntryDialog, Modal, type Purpose } from "./forms";
import { Comparison, Property } from "./property";

import { report } from "./report";
import * as s from "./styles";
import { css, cx } from "styled-system/css";
import { useWords } from "./words";

type Panel =
  | Purpose
  | "new"
  | "edit"
  | "delete"
  | "reset"
  | "data"
  | "restore"
  | "warning"
  | "draft"
  | "question";

function download(text: string, name: string, type = "application/json") {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 2000);
}
function Draft({ home, only, mark }: { home: Home; only?: Check; mark: () => void }) {
  const { t, date } = useWords();
  const { questions, guide } = view(home);
  const dates = only ? [only.askedAt] : questions.map((q) => q.askedAt);
  if (!only && !guide?.guide) dates.push(home.priceAskedAt);
  const since = dates.every(Boolean) ? dates.sort()[0] : undefined;
  const [message, setMessage] = useState(() => enquiry(home, only));
  const [status, setStatus] = useState("");
  const field = useRef<HTMLTextAreaElement>(null);
  async function copy() {
    try {
      await navigator.clipboard.writeText(message);
      setStatus(t("Copied", "已复制"));
    } catch {
      field.current?.select();
      setStatus(t("Selected. Use your device’s Copy command.", "已选中，请使用设备的复制功能。"));
    }
  }
  return (
    <div className={s.stack}>
      <p className={s.sub}>
        {t("Review before sharing. Nothing is sent automatically.", "请先审阅，不会自动发送。")}
      </p>
      <textarea
        aria-label={t("Enquiry", "询问内容")}
        ref={field}
        rows={10}
        value={message}
        onChange={(e) => {
          setMessage(e.target.value);
          setStatus("");
        }}
      />
      <div className={s.split}>
        <small role="status">{status}</small>
        <button className={s.solid} onClick={copy}>
          {t("Copy draft", "复制草稿")}
        </button>
      </div>
      {status && since && (
        <p className={s.sub}>
          {t("Awaiting reply since " + date(since), "自" + date(since) + "起等待回复")}
        </p>
      )}
      {status && !since && (
        <>
          <strong>{t("Mark these questions as asked?", "将这些问题标为已问？")}</strong>
          {!only && questions.map((q) => <span key={q.id}>{q.question}</span>)}
          {!only && !guide?.guide && <span>{t("Confirm price", "确认价格")}</span>}
          <button className={s.outline} onClick={mark}>
            {t("Mark as asked", "标为已问")}
          </button>
        </>
      )}
    </div>
  );
}

export function Workspace({
  mode,
  portable = false,
  demoOnly = false
}: {
  mode: Mode;
  portable?: boolean;
  demoOnly?: boolean;
}) {
  const { t } = useWords();
  const demo = mode === "demo";
  const { book, ready, problem, raw, write } = useBook(mode);
  const [selected, setSelected] = useState("");
  const [focus, setFocus] = useState(false);
  const [returnPage, setReturnPage] = useState("shortlist");
  const [visitDay, setVisitDay] = useState(today);
  const [page, setPage] = useState("shortlist");
  const [segment, setSegment] = useState("active");
  const comparison = page === "compare";
  const [panel, setPanel] = useState<Panel>();
  const [check, setCheck] = useState<Check>();
  const [pending, setPending] = useState<Book>();
  const [exporting, setExporting] = useState<{ snapshot: Book; exportedAt: string }>();
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [query, setQuery] = useState("");

  const [busy, setBusy] = useState(false);

  const { homes } = book;
  const matches = homes.filter(
    (h) =>
      (segment === "all" || (segment === "passed") === (h.stage === "Passed")) &&
      [h.name, h.suburb, ...h.entries.map((e) => e.quote)]
        .join(" ")
        .toLowerCase()
        .includes(query.toLowerCase().trim())
  );
  const home = matches.find((h) => h.id === selected) ?? matches[0];
  const titles: Record<Panel, string> = {
    new: t("Add property", "添加房源"),
    edit: t("Edit property", "编辑房源"),
    delete: t("Remove property?", "移除房源？"),
    evidence: t("Add evidence", "添加证据"),
    price: t("Update price guide", "更新指导价"),
    quick: t("Quick note", "快速记录"),
    warning: t("Export before restoring?", "恢复前先导出？"),
    answer: t("Record an answer", "记录答复"),
    inspection: t("Inspection note", "看房记录"),
    question: t("Add check", "添加问题"),
    draft: t("Enquiry draft", "询问草稿"),
    reset: t("Reset demo?", "重置示例？"),
    data: t("Data & backup", "数据与备份"),
    restore: t("Replace this shortlist?", "替换当前清单？")
  };
  useEffect(() => {
    const mobile = matchMedia("(max-width: 767px)");
    const adapt = () => {
      setVisitDay(today());
      setReturnPage("shortlist");
      setPage(mobile.matches ? "today" : "shortlist");
      setFocus(false);
    };
    adapt();
    mobile.addEventListener("change", adapt);
    return () => mobile.removeEventListener("change", adapt);
  }, []);
  useEffect(() => {
    if (notice) {
      const timer = setTimeout(() => setNotice(""), 3000);
      return () => clearTimeout(timer);
    }
  }, [notice]);
  function open(target: Panel, task?: Check) {
    setCheck(task);
    setPanel(target);
    setError("");
    setNotice("");
  }
  function close() {
    if (!busy) {
      setPanel(undefined);
      setExporting(undefined);
      setError("");
      setPending(undefined);
    }
  }
  function clear() {
    setQuery("");
    setSegment("active");
  }
  function select(id: string) {
    setReturnPage(page === "today" || page === "checks" ? page : "shortlist");
    clear();
    setSelected(id);
    setPage("shortlist");
    setFocus(!!id);
  }
  function fail(msg: string) {
    if (panel) setError(msg);
    else setNotice(msg);
  }
  async function commit(next: Book, focus: string, message: string) {
    if (
      busy ||
      problem === "stale" ||
      (problem === "invalid" && panel !== "restore" && panel !== "reset")
    )
      return;
    setBusy(true);
    try {
      const replace = panel === "restore" || panel === "reset";
      await write(
        (prev) => (replace ? next : { ...prev, homes: next.homes }),
        replace ? "replace" : "edit"
      );
      if (panel === "reset" && matchMedia("(max-width: 767px)").matches) go("today");
      else if (replace || !focus || !next.homes.some((h) => h.id === focus)) select("");
      else if (
        panel === "new" ||
        !matches.some((h) => h.id === focus) ||
        next.homes.find((h) => h.id === focus)?.stage === "Passed"
      ) {
        select(focus);
        if (next.homes.find((h) => h.id === focus)?.stage === "Passed") setSegment("all");
      } else {
        setSelected(focus);
        setFocus(true);
      }
      setPanel(undefined);
      setPending(undefined);
      setError("");
      setNotice(
        problem === "blocked"
          ? t("Temporary change only. Export before leaving.", "仅临时更改，请在离开前导出。")
          : message
      );
    } catch (e) {
      if (!(e instanceof Error && e.message === "stale"))
        fail(
          t(
            "Unable to save. Check the fields and available browser storage. Your previous data is unchanged.",
            "保存失败。请检查字段和浏览器剩余空间，原数据未变。"
          )
        );
    } finally {
      setBusy(false);
    }
  }
  function save(home: Home) {
    const next = { ...home, updatedAt: today() };
    const updated = homes.some((h) => h.id === next.id)
      ? homes.map((h) => (h.id === next.id ? next : h))
      : [next, ...homes];
    void commit({ ...book, homes: updated }, next.id, t("Changes saved", "更改已保存"));
  }
  async function loadFile(file: File) {
    setError("");
    try {
      if (file.size > maxBytes * 4) throw Error();
      const incoming = parseBook(await file.text(), mode);
      setPending(incoming);
      open(book.changesSinceExport || problem === "invalid" ? "warning" : "restore");
    } catch {
      setError(
        t(
          "Invalid backup, incompatible version or different workspace. No changes made.",
          "备份无效、版本不兼容或工作区不一致。未更改数据。"
        )
      );
    }
  }
  const disabled = problem === "invalid" || problem === "stale";
  const locationName = demo ? t("Demo workspace", "演示工作区") : t("My workspace", "我的工作区");
  const add = (
    <button
      className={s.button({ tone: "solid", size: "navigation" })}
      aria-label={titles.new}
      disabled={disabled}
      onClick={() => open("new")}
    >
      <Plus size={14} />
      {t("Add", "添加")}
    </button>
  );
  const toggle = portable ? (demo ? "#personal" : "#demo") : demo ? "/" : "/demo";
  const alert =
    problem === "stale"
      ? t(
          "Changed in another tab. Reload before editing.",
          "另一标签页已修改清单，请刷新后再编辑。"
        )
      : problem === "invalid"
        ? t(
            "Saved data could not be read. Download a recovery copy before restoring a backup.",
            "无法读取已保存的数据。请先下载恢复副本再导入备份。"
          )
        : t(
            "Storage unavailable. Changes last until you reload. Export a backup before closing.",
            "本地存储不可用，刷新后更改会丢失。关闭前请导出备份。"
          );

  function exportBackup() {
    try {
      const exportedAt = new Date().toISOString();
      const json = JSON.stringify({ ...book, exportedAt, changesSinceExport: 0 });
      parseBook(json, mode);
      download(json, "areascope-" + mode + "-" + Date.now() + ".json");
      setError("");
      setExporting({ snapshot: book, exportedAt });
    } catch {
      fail(
        t("Could not prepare this backup. Check the file size.", "无法生成备份，请检查文件大小。")
      );
    }
  }
  async function confirmExport() {
    if (!exporting || busy) return;
    setBusy(true);
    try {
      await write((prev) => {
        // Never mark edits made after the download as backed up.
        if (prev !== exporting.snapshot) throw Error("changed");
        return { ...prev, exportedAt: exporting.exportedAt, changesSinceExport: 0 };
      }, "export");
      if (panel === "warning") open("restore");
    } catch {
      fail(
        t(
          "Backup status was not updated. Check the latest changes and export again.",
          "备份状态未更新，请核对最新更改并重新导出。"
        )
      );
    } finally {
      setExporting(undefined);
      setBusy(false);
    }
  }
  const go = (v: string) => {
    if (v === "today") setVisitDay(today());
    setReturnPage("shortlist");
    setFocus(false);
    setPage(v);
    clear();
  };
  const active = homes.filter((h) => h.stage !== "Passed");
  const expired = expiredDemoVisits(book, today());
  async function moveVisits() {
    const day = today();
    try {
      await write((prev) => {
        const slots = expiredDemoVisits(prev, day);
        return {
          ...prev,
          homes: prev.homes.map((h) =>
            slots.includes(h) ? { ...h, nextOpen: day + h.nextOpen!.slice(10) } : h
          )
        };
      });
      setVisitDay(day);
      setNotice(t("Demo visits moved to today", "示例看房已移至今天"));
    } catch {
      fail(t("Could not update demo visits", "无法更新示例看房日程"));
    }
  }
  const due =
    (book.changesSinceExport ?? 0) >= (book.exportedAt ? 10 : 5) ||
    !!(book.exportedAt && Date.now() - Date.parse(book.exportedAt) > 7 * 86400000);
  const groups = [
    t("Needs attention", "需要处理"),
    t("This week’s home opens", "本周看房"),
    t("Others", "其他"),
    t("Passed", "已排除")
  ];
  const entry =
    panel === "quick" ||
    panel === "evidence" ||
    panel === "answer" ||
    panel === "price" ||
    panel === "inspection"
      ? panel
      : null;
  const dialog = panel
    ? { title: titles[panel], close, error: problem === "stale" ? alert : error }
    : null;
  const tools = (
    <>
      <LanguageToggle />
      <button
        className={s.navigation}
        aria-label={titles.data}
        onClick={() => open("data")}
        disabled={!ready}
      >
        <Database size={15} />
        <span className={s.desktop}>{titles.data}</span>
      </button>
    </>
  );
  const session = (
    <>
      {demo && (
        <button className={s.navigation} onClick={() => open("reset")}>
          <RotateCcw size={13} />
          {t("Reset", "重置")}
        </button>
      )}
      {!demoOnly && (
        <a href={toggle} className={s.navigation}>
          {demo ? t("My workspace", "我的工作区") : t("Try the demo", "体验示例")}
        </a>
      )}
    </>
  );

  return (
    <div className={s.root}>
      {problem && (
        <div className={s.error} role="alert">
          {alert}{" "}
          {problem === "stale" && (
            <button className={s.link} onClick={() => window.location.reload()}>
              {t("Reload", "刷新")}
            </button>
          )}
          {problem === "invalid" && (
            <button
              className={s.link}
              onClick={() => download(raw.current!, "areascope-recovery.txt", "text/plain")}
            >
              {t("Download raw copy", "下载原始数据")}
            </button>
          )}
        </div>
      )}
      <header
        className={cx(
          s.split,
          css({
            bg: "panel",
            p: { base: "8px 12px", md: "12px 16px" },
            borderBottom: "1px solid token(colors.line)"
          })
        )}
      >
        <div className={s.line}>
          <House size={19} />
          <strong>AreaScope</strong>
          <TopNav page={page} go={go} />
        </div>
        <div className={s.wrap}>{tools}</div>
      </header>
      <div
        className={cx(
          s.split,
          css({
            px: "space16",
            fontSize: "caption",
            bg: "panel",
            borderBottom: "1px solid token(colors.line)"
          })
        )}
      >
        <span className={s.sub}>
          {demo ? t("Fictional demo", "虚构示例") : t("Local only", "仅保存在本机")}
        </span>
        {due && (
          <button className={s.navigation} onClick={() => open("data")}>
            {t("Backup due", "建议备份")}
          </button>
        )}
        <div className={s.wrap}>{session}</div>
      </div>
      {ready && problem !== "invalid" && (
        <main className={cx(s.body, css({ position: "relative" }))}>
          {!homes.length ? (
            <section
              className={cx(
                s.stack,
                css({ m: "auto", alignItems: "center", p: "space24", textAlign: "center" })
              )}
            >
              <House size={32} />
              <h1>{t("Start your shortlist", "建立你的购房清单")}</h1>
              <p className={s.sub}>
                {t(
                  "Save a home, plan a visit and keep your questions together.",
                  "添加房源、安排看房并记录要确认的问题。"
                )}
              </p>
              {add}
              <button className={s.navigation} onClick={() => open("data")}>
                {t("Restore from a file", "从文件恢复")}
              </button>
            </section>
          ) : comparison ? (
            <div className={s.detail}>
              <Comparison
                homes={active}
                prefs={book.prefs}
                update={(prefs) =>
                  void write((prev) => ({ ...prev, prefs })).catch(() =>
                    fail(t("Cannot save preferences", "无法保存偏好"))
                  )
                }
                select={select}
              />
            </div>
          ) : page !== "shortlist" ? (
            <div className={s.detail}>
              <Visits
                day={visitDay}
                moveVisits={expired.length && !problem ? moveVisits : undefined}
                setDay={setVisitDay}
                page={page}
                homes={active}
                select={select}
              />
            </div>
          ) : (
            <>
              <aside className={cx(s.column, focus && css({ hideBelow: "lg" }))}>
                <div className={cx(s.stack, css({ p: "space12" }))}>
                  <div className={s.split}>
                    <h2>{t("Shortlist", "清单")}</h2>
                    {add}
                  </div>
                  <Segments
                    value={segment}
                    change={(v) => {
                      setSegment(v);
                      setFocus(false);
                    }}
                  />
                  <input
                    type="search"
                    aria-label={t("Search homes", "搜索房源")}
                    placeholder={t("Search homes", "搜索房源")}
                    value={query}
                    onChange={(e) => {
                      setFocus(false);
                      setQuery(e.target.value);
                    }}
                  />
                </div>
                <div className={css({ overflowY: "auto" })}>
                  {groups.map((name, i) => {
                    const rows = matches
                      .filter((h) => group(h) === i)
                      .map((h) => (
                        <ListRow
                          key={h.id}
                          home={h}
                          chosen={home?.id === h.id}
                          pick={() => {
                            setReturnPage("shortlist");
                            setFocus(true);
                            setSelected(h.id);
                          }}
                        />
                      ));
                    if (!rows.length) return null;
                    return i === 3 && segment === "all" ? (
                      <details key={i}>
                        <summary className={s.label}>
                          {name} ({rows.length})
                        </summary>
                        {rows}
                      </details>
                    ) : (
                      <div key={i}>
                        <h3 className={s.label}>{name}</h3>
                        {rows}
                      </div>
                    );
                  })}
                  {!matches.length && (
                    <div className={s.stack}>
                      <p className={s.sub}>{t("No matching properties", "没有匹配的房源")}</p>
                      <button className={s.link} onClick={clear}>
                        {t("Clear filters", "清除筛选")}
                      </button>
                    </div>
                  )}
                </div>
              </aside>
              {home && (
                <div
                  key={home.id}
                  className={cx(
                    s.detail,
                    !focus && css({ hideBelow: "lg" }),
                    focus &&
                      css({
                        mb: { base: "72px", md: 0 },
                        // Inserting the latest note above the questions must not shift the scroll offset.
                        mdDown: { overflowAnchor: "none" },
                        mdOnly: { display: "flex", flexDir: "column" }
                      })
                  )}
                >
                  <button
                    className={cx(s.link, css({ hideFrom: "lg", mb: "space8" }))}
                    onClick={() => {
                      setFocus(false);
                      setPage(returnPage);
                    }}
                  >
                    {returnPage === "today"
                      ? t("‹ Today", "‹ 今天")
                      : returnPage === "checks"
                        ? t("‹ Checks", "‹ 待核查")
                        : t("‹ Shortlist", "‹ 清单")}
                  </button>
                  <Property
                    home={home}
                    open={open}
                    save={save}
                    reopen={(q) =>
                      save({
                        ...home,
                        checks: home.checks.map((c) =>
                          c.id === q.id
                            ? {
                                ...c,
                                status: c.askedAt ? "awaiting" : "toAsk",
                                answerId: undefined
                              }
                            : c
                        )
                      })
                    }
                  />
                </div>
              )}
            </>
          )}
        </main>
      )}
      <TabBar go={go} page={focus ? returnPage : page} />
      {notice && (
        <div
          role="status"
          className={css({
            position: "fixed",
            bottom: "76px",
            left: "50%",
            transform: "translateX(-50%)",
            bg: "ink",
            color: "panel",
            rounded: "sheet",
            p: "space12",
            pointerEvents: "none"
          })}
        >
          {notice}
        </div>
      )}
      {entry && home && dialog && (
        <EntryDialog
          key={entry}
          dialog={dialog}
          home={home}
          purpose={entry}
          check={check}
          save={save}
          demo={demo}
        />
      )}
      {panel && dialog && !entry && (
        <Modal key={panel} {...dialog}>
          {exporting && (
            <div className={s.stack}>
              <strong>{t("Did the file save?", "文件保存成功了吗？")}</strong>
              <p className={s.sub}>
                {t("Check your downloads before confirming.", "确认前请检查下载的文件。")}
              </p>
              <FullWidthButton disabled={busy} onClick={confirmExport}>
                {t("Saved", "已保存")}
              </FullWidthButton>
              <FullWidthButton
                disabled={busy}
                tone="secondary"
                onClick={() => setExporting(undefined)}
              >
                {t("Not saved", "未保存")}
              </FullWidthButton>
            </div>
          )}
          {!exporting && panel === "data" && (
            <div className={s.stack}>
              <strong>
                {locationName} · {homes.length} {t("properties", "套房源")}
              </strong>
              <p className={s.sub}>
                {t(
                  "Only this browser profile holds your data. Clearing site data or moving an offline file can break access. Backups are unencrypted and include notes and links. Keep them private.",
                  "数据仅保存在当前浏览器中。清理站点数据或移动离线文件后可能无法访问。备份包含笔记和链接，未加密，请妥善保管。"
                )}
              </p>
              <button className={s.solid} disabled={problem === "invalid"} onClick={exportBackup}>
                <Download size={16} />
                {t("Export JSON backup", "导出 JSON 备份")}
              </button>
              <small>
                {t("Last export", "上次导出")} ·{" "}
                {book.exportedAt
                  ? new Date(book.exportedAt).toLocaleString()
                  : t("Never", "尚未导出")}{" "}
                · {book.changesSinceExport ?? 0}
                {t(" changes", " 次更改")}
              </small>
              <label className={s.field}>
                {t("Restore from a file", "从文件恢复")}
                <input
                  type="file"
                  accept=".json,application/json"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    e.target.value = "";
                    if (f) void loadFile(f);
                  }}
                />
              </label>
              {home && !comparison && !disabled && (
                <button
                  className={s.outline}
                  onClick={() =>
                    download(report(home, mode), "areascope-record.txt", "text/plain;charset=utf-8")
                  }
                >
                  <FileDown size={16} />
                  {t("Export current property report", "导出当前房源报告")}
                </button>
              )}
            </div>
          )}
          {!exporting && panel === "warning" && pending && (
            <div className={s.stack}>
              <p>
                {t(
                  "Replacing your shortlist discards changes you have not exported.",
                  "替换清单会丢失尚未导出的修改。"
                )}
              </p>
              <FullWidthButton
                onClick={
                  problem === "invalid"
                    ? () => {
                        download(raw.current!, "areascope-recovery.txt", "text/plain");
                        open("restore");
                      }
                    : exportBackup
                }
              >
                {problem === "invalid"
                  ? t("Download raw copy", "下载原始数据")
                  : t("Export and continue", "导出并继续")}
              </FullWidthButton>
              <FullWidthButton tone="secondary" onClick={() => open("restore")}>
                {t("Continue without exporting", "不导出，继续")}
              </FullWidthButton>
              <button className={s.link} onClick={close}>
                {t("Cancel", "取消")}
              </button>
            </div>
          )}
          {panel === "restore" && pending && (
            <div className={s.stack}>
              <p>
                {t(
                  "Replace all current records with the following backup? This cannot be undone.",
                  "用以下备份替换当前全部记录？此操作无法撤销。"
                )}
              </p>
              <strong>
                {homes.length} → {pending.homes.length} {t("properties", "套房源")}
              </strong>
              <p>
                {pending.homes
                  .slice(0, 5)
                  .map((h) => h.name)
                  .join(", ")}
              </p>
              <small>
                {pending.exportedAt
                  ? new Date(pending.exportedAt).toLocaleString()
                  : t("Export date unavailable", "无导出时间")}
              </small>
              <FullWidthButton
                tone="danger"
                onClick={() => commit(pending, "", t("Backup restored", "已恢复备份"))}
              >
                {t("Replace and restore", "替换并恢复")}
              </FullWidthButton>
              <FullWidthButton tone="secondary" onClick={close}>
                {t("Cancel", "取消")}
              </FullWidthButton>{" "}
            </div>
          )}
          {panel === "reset" && demo && (
            <div className={s.stack}>
              <p>
                {t(
                  "Discard changes to the fictional example. Your personal shortlist stays untouched.",
                  "丢弃示例更改，个人清单不受影响。"
                )}
              </p>
              <button
                className={s.solid}
                onClick={() => commit(initial(mode), "", t("Demo reset", "已重置示例"))}
              >
                {t("Reset demo", "重置示例")}
              </button>
            </div>
          )}
          {(panel === "new" || panel === "edit") && (
            <DetailsForm
              home={panel === "edit" ? home : undefined}
              save={save}
              remove={() => open("delete")}
            />
          )}
          {panel === "delete" && home && (
            <div className={s.stack}>
              <p>
                {t(
                  "Permanently remove this property, all checks and evidence?",
                  "永久移除该房源及其全部问题、证据？"
                )}{" "}
                <strong>{home.name}</strong>
              </p>
              <button
                className={s.outline}
                onClick={() =>
                  commit(
                    { ...book, homes: homes.filter((h) => h.id !== home.id) },
                    "",
                    t("Property removed", "房源已移除")
                  )
                }
              >
                {t("Remove permanently", "永久移除")}
              </button>
            </div>
          )}
          {panel === "draft" && home && (
            <Draft
              home={home}
              only={check}
              mark={() =>
                save({
                  ...home,
                  priceAskedAt:
                    !check && !view(home).guide?.guide
                      ? (home.priceAskedAt ?? today())
                      : home.priceAskedAt,
                  checks: home.checks.map((q) =>
                    q.status !== "toAsk" || (check && check.id !== q.id)
                      ? q
                      : { ...q, status: "awaiting", askedAt: today() }
                  )
                })
              }
            />
          )}
          {panel === "question" && home && (
            <form
              className={s.stack}
              onSubmit={(e) => {
                e.preventDefault();
                const question = String(new FormData(e.currentTarget).get("question")).trim();
                if (!question) return setError(t("Enter a question.", "请输入问题。"));
                const evidenceIds = new FormData(e.currentTarget).getAll("ref").map(String);
                if (evidenceIds.length > 2)
                  return setError(t("Select up to two sources.", "最多选择两条证据。"));
                save({
                  ...home,
                  checks: [
                    ...home.checks,
                    {
                      id: uid(),
                      question,
                      status: "toAsk",
                      conflict: evidenceIds.length === 2,
                      evidenceIds
                    }
                  ]
                });
              }}
            >
              <label className={s.field}>
                {t("Question to check", "待核查问题")}
                <textarea name="question" maxLength={300} required />
              </label>
              <small>
                {t(
                  "Open questions appear in your editable enquiry draft.",
                  "未解决的问题会列在可编辑的询问草稿中。"
                )}
              </small>
              {view(home).entries.length > 0 && (
                <details open>
                  <summary>{t("Link evidence", "关联证据")}</summary>
                  <p>{t("Choose two sources to flag a conflict.", "选择两条证据将标记为矛盾。")}</p>
                  {view(home).entries.map((e) => (
                    <label key={e.id} className={s.line}>
                      <input type="checkbox" name="ref" value={e.id} />
                      {e.quote}
                    </label>
                  ))}
                </details>
              )}
              <button className={s.solid}>{t("Save check", "保存问题")}</button>
            </form>
          )}
        </Modal>
      )}
    </div>
  );
}
