import type { ButtonHTMLAttributes } from "react";
import { css, cx } from "styled-system/css";
import * as s from "./styles";
export function FullWidthButton({
  tone = "primary",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { tone?: "primary" | "secondary" | "danger" }) {
  return (
    <button
      {...props}
      className={s.button({
        size: "full",
        tone: tone === "secondary" ? "outline" : tone === "danger" ? "danger" : "solid"
      })}
    />
  );
}
export function ChoiceCard({
  name,
  label,
  checked,
  onPick
}: {
  name: string;
  label: string;
  checked: boolean;
  onPick: () => void;
}) {
  return (
    <label
      className={cx(
        s.line,
        css({
          p: "12px",
          rounded: "sheet",
          border: "1px solid token(colors.line)",
          cursor: "pointer",
          _checked: { bg: "accent-soft", borderColor: "accent" }
        })
      )}
      data-checked={checked ? "" : undefined}
    >
      <input type="radio" name={name} value={label} checked={checked} onChange={onPick} />
      {label}
    </label>
  );
}
