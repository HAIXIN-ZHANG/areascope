import Link from "next/link";
import { css } from "styled-system/css";
export function PrototypeNotice() {
  return (
    <div
      className={css({
        p: "12px",
        textAlign: "center",
        bg: "amber-soft",
        color: "ink",
        fontSize: "body"
      })}
    >
      Earlier area-research prototype, not maintained ·{" "}
      <Link className={css({ textDecoration: "underline" })} href="/">
        Back to Shortlist
      </Link>
    </div>
  );
}
