"use client";

import { useEffect, useId, useRef, useState } from "react";
import { CheckIcon, ChevronDownIcon } from "@/components/icons";

/** `typeahead` is what a typed letter matches, when the label starts with
 *  something else (a section number, say). */
export type ListboxOption = { value: string; label: string; typeahead?: string };

/**
 * A select of our own: a button that opens our list, never the operating
 * system's menu. A native <select>, styled or not, opens a menu drawn by the
 * OS, which on a phone reads as a control borrowed from another app.
 *
 * It follows the WAI-ARIA "select-only combobox" pattern: focus stays on the
 * button, which owns the list through aria-activedescendant. Keys: Up and
 * Down move (and open), Enter or Space picks, Escape closes, Home and End
 * jump, and typing a letter jumps to the next option starting with it. A
 * press outside closes it, as does leaving it with Tab.
 */
export function Listbox({
  value,
  onChange,
  options,
  labelledBy,
  label,
  name,
  placeholder,
  size = "default",
  className = "",
  buttonClassName,
  renderValue,
  disabled = false,
  align = "start",
}: {
  value: string;
  onChange: (value: string) => void;
  options: ListboxOption[];
  /** The id of a visible label; or give `label` when there is none on screen. */
  labelledBy?: string;
  label?: string;
  /** Submits the value with a form, as a hidden input. */
  name?: string;
  /** Shown while no option is picked (value not among the options). */
  placeholder?: string;
  /** "compact" for dense toolbars. */
  size?: "default" | "compact";
  className?: string;
  /** Replaces the trigger's look (its classes and what it shows), for a
   *  control that has its own design, like the admin's status pill. */
  buttonClassName?: string;
  renderValue?: (option: ListboxOption | undefined) => React.ReactNode;
  disabled?: boolean;
  /** Which edge the menu lines up with; "end" for controls at the right of a row. */
  align?: "start" | "end";
}) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const base = useId();
  const optionId = (i: number) => `${base}-o${i}`;
  const found = options.findIndex((o) => o.value === value);
  const selected = Math.max(0, found);
  const shown = found < 0 && placeholder ? placeholder : options[selected]?.label;

  const show = (at = selected) => {
    setActive(at);
    setOpen(true);
  };
  const pick = (i: number) => {
    onChange(options[i].value);
    setOpen(false);
  };

  // Close on a press anywhere else.
  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [open]);

  // Keep the active option in view as the keys move through a long list.
  useEffect(() => {
    if (open) list.current?.querySelector<HTMLElement>(`#${CSS.escape(optionId(active))}`)?.scrollIntoView({ block: "nearest" });
    // optionId is derived from a stable id.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, active]);

  const onKey = (e: React.KeyboardEvent) => {
    const last = options.length - 1;
    const move = (to: number) => {
      e.preventDefault();
      if (!open) show(Math.min(last, Math.max(0, to)));
      else setActive(Math.min(last, Math.max(0, to)));
    };
    switch (e.key) {
      case "ArrowDown":
        return open ? move(active + 1) : move(selected);
      case "ArrowUp":
        return open ? move(active - 1) : move(selected);
      case "Home":
        return move(0);
      case "End":
        return move(last);
      case "Enter":
      case " ":
        e.preventDefault();
        return open ? pick(active) : show();
      case "Escape":
        if (open) {
          e.preventDefault();
          setOpen(false);
        }
        return;
      case "Tab":
        return setOpen(false);
      default:
        if (e.key.length === 1 && /\S/.test(e.key)) {
          // Type to jump: the next option after the current one whose label
          // starts with the letter typed, wrapping round.
          const from = open ? active : selected;
          const k = e.key.toLowerCase();
          for (let s = 1; s <= options.length; s++) {
            const i = (from + s) % options.length;
            if ((options[i].typeahead ?? options[i].label).toLowerCase().startsWith(k)) return move(i);
          }
        }
    }
  };

  return (
    <div ref={root} className={`relative ${className}`}>
      {name ? <input type="hidden" name={name} value={value} disabled={disabled} /> : null}
      <button
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={`${base}-list`}
        aria-labelledby={labelledBy}
        aria-label={labelledBy ? undefined : label}
        aria-activedescendant={open ? optionId(active) : undefined}
        disabled={disabled}
        onClick={() => (open ? setOpen(false) : show())}
        onKeyDown={onKey}
        className={
          buttonClassName ??
          `flex w-full items-center gap-3 bg-inset text-left text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink disabled:cursor-not-allowed disabled:opacity-60 ${size === "compact" ? "min-h-8 rounded-[0.625rem] px-3 font-mono text-xs" : "min-h-14 rounded-full px-5 text-[1rem]"}`
        }
      >
        {renderValue ? (
          renderValue(found < 0 ? undefined : options[found])
        ) : (
          <>
            <span className={`min-w-0 flex-1 truncate ${found < 0 && placeholder ? "text-subtle" : ""}`}>{shown}</span>
            <ChevronDownIcon aria-hidden className={`size-4 shrink-0 transition-transform motion-reduce:transition-none ${open ? "rotate-180" : ""}`} />
          </>
        )}
      </button>
      <ul
        ref={list}
        id={`${base}-list`}
        role="listbox"
        aria-labelledby={labelledBy}
        aria-label={labelledBy ? undefined : label}
        hidden={!open}
        className={`absolute top-full ${align === "end" ? "right-0" : "left-0"} z-30 mt-2 max-h-80 w-max min-w-full max-w-[min(20rem,calc(100vw-2rem))] overflow-y-auto border border-border bg-paper-white shadow-soft ${size === "compact" ? "rounded-[0.875rem] p-1" : "rounded-[1.25rem] p-1.5"}`}
      >
        {options.map((o, i) => {
          // Nothing is ticked while the placeholder shows.
          const isSelected = found >= 0 && i === found;
          return (
            <li
              key={o.value}
              id={optionId(i)}
              role="option"
              aria-selected={isSelected}
              onPointerMove={() => setActive(i)}
              // Pick on click, and keep focus on the button (no focus move on
              // mouse down) so the keys still work after a mouse pick.
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => pick(i)}
              className={`flex cursor-pointer items-center gap-3 leading-snug text-foreground ${size === "compact" ? "min-h-9 rounded-[0.625rem] px-3 py-1.5 font-mono text-xs" : "min-h-11 rounded-[0.875rem] px-4 py-2 text-[0.9375rem]"} ${i === active ? "bg-inset" : ""} ${isSelected ? "font-semibold" : ""}`}
            >
              <span className="min-w-0 flex-1">{o.label}</span>
              {isSelected ? <CheckIcon aria-hidden className="size-4 shrink-0" /> : null}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
