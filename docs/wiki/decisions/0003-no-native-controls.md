# 0003. No native selects, dropdowns or date pickers

- Status: accepted (owner's rule)
- Area: every page, the admin, the resume app

## Problem

A native `<select>` or date picker opens the operating system's menu, which
looks different on every device and breaks the look of the page around it.

## Decision

Use our own components. `<Listbox>` (`src/components/listbox.tsx`) is the
WAI-ARIA select-only combobox; it replaced the last native select in #145. No
new dependency for a control without asking.

## How it works

`Listbox` takes `value`, `onChange`, `options`, and optionally `label`, `name`
(a hidden input, for forms), `placeholder`, `size` and `align`. Keyboard:
arrows, Home and End, typeahead, Escape.

## Trade-offs

We own the accessibility of every control. Tests cover the Listbox, and the
thread index test asserts no `<select>` renders.
