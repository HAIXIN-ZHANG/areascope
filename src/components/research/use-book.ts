import { useEffect, useRef, useState } from "react";
import { keyFor, parseBook, persist, type Mode, type Book } from "@/lib/research/book";
import { initial } from "@/lib/research/demo";

type Problem = "blocked" | "invalid" | "stale";
export function useBook(mode: Mode) {
  const key = keyFor(mode);
  const [book, setBook] = useState(() => initial(mode));
  const [problem, setProblem] = useState<Problem>();
  const [ready, setReady] = useState(false);
  const raw = useRef<string | null>(null);
  const current = useRef(book);
  const queue = useRef(Promise.resolve());
  useEffect(() => {
    function onChange(e: StorageEvent) {
      if ((e.key === key || e.key === null) && localStorage.getItem(key) !== raw.current)
        setProblem("stale");
    }
    window.addEventListener("storage", onChange);
    try {
      raw.current = localStorage.getItem(key);
      if (raw.current !== null) {
        current.current = parseBook(raw.current, mode);
        setBook(current.current);
      }
    } catch {
      setProblem(raw.current === null ? "blocked" : "invalid");
    }
    setReady(true);
    return () => window.removeEventListener("storage", onChange);
  }, [key, mode]);
  // Serialise rapid preference changes and check the snapshot inside the cross-tab lock.
  function write(update: (prev: Book) => Book, kind: "edit" | "replace" | "export" = "edit") {
    const run = async () => {
      if (problem === "stale") throw Error("stale");
      if (problem === "invalid" && kind !== "replace") throw Error("invalid");
      const prev = current.current;
      const next = update(prev);
      if (kind === "edit") next.changesSinceExport = (prev.changesSinceExport ?? 0) + 1;
      if (problem === "blocked") parseBook(JSON.stringify(next), mode);
      else {
        const save = () => {
          raw.current = persist(next, raw.current);
        };
        if (navigator.locks) await navigator.locks.request(key, save);
        else save();
        setProblem(undefined);
      }
      current.current = next;
      setBook(next);
      return next;
    };
    const result = queue.current.then(run);
    queue.current = result
      .then(() => {})
      .catch((e) => {
        if (e instanceof Error && e.message === "stale") setProblem("stale");
      });
    return result;
  }
  return { book, problem, ready, raw, write };
}
