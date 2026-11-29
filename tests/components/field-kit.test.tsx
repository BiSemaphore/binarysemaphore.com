// @vitest-environment jsdom
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { BorderBox, BorderBoxHeader, BorderBoxRow, BorderBoxFooter } from "@/components/field/border-box";
import { Label, Counter } from "@/components/field/label";
import { Tabs } from "@/components/field/tabs";
import { Breadcrumbs } from "@/components/field/breadcrumbs";
import { Blankslate } from "@/components/field/blankslate";
import { Timeline, TimelineItem } from "@/components/field/timeline";
import { ButtonLink, buttonClass } from "@/components/field/button";
import { PageHead } from "@/components/field/page-head";

const html = (el: React.ReactElement) => renderToStaticMarkup(el);

describe("box", () => {
  it("fills its body so text never sits on the leaf light", () => {
    expect(html(<BorderBox>x</BorderBox>)).toContain("bg-card");
  });

  it("renders rows as list items by default and as asked otherwise", () => {
    const out = html(
      <BorderBox as="section">
        <BorderBoxHeader>h</BorderBoxHeader>
        <ul>
          <BorderBoxRow>a</BorderBoxRow>
        </ul>
        <BorderBoxFooter as="footer">f</BorderBoxFooter>
      </BorderBox>,
    );
    expect(out).toMatch(/^<section/);
    expect(out).toContain("<li");
    expect(out).toContain("<footer");
  });
});

describe("label and counter", () => {
  it("never sets a label in the thread red", () => {
    for (const tone of ["default", "accent", "success", "danger"] as const) {
      expect(html(<Label tone={tone}>x</Label>)).not.toContain("text-thread");
    }
  });

  it("gives a counter a sentence a screen reader can say", () => {
    const out = html(<Counter count={12} label="threads" />);
    expect(out).toContain('<span class="sr-only">12 threads</span>');
    expect(out).toContain('aria-hidden="true"');
  });
});

describe("tabs", () => {
  const tabs = [
    { href: "/threads", label: "All", count: 9 },
    { href: "/threads?tag=go", label: "Go" },
  ];
  const out = html(<Tabs tabs={tabs} current="/threads" label="Thread filters" />);

  it("marks exactly the current tab, and draws it with the thread", () => {
    expect(out.match(/aria-current="page"/g)).toHaveLength(1);
    expect(out).toContain("after:bg-thread");
  });

  it("is a named navigation landmark", () => {
    expect(out).toMatch(/^<nav aria-label="Thread filters"/);
  });
});

describe("breadcrumbs", () => {
  const out = html(
    <Breadcrumbs items={[{ label: "threads", href: "/threads" }, { label: "the cache that never invalidated" }]} />,
  );

  it("links every crumb but the last, which is the page", () => {
    expect(out.match(/<a /g)).toHaveLength(1);
    expect(out).toContain('aria-current="page"');
  });

  it("hides the slashes from assistive tech", () => {
    expect(out).toMatch(/<span aria-hidden="true"[^>]*>\/<\/span>/);
  });
});

describe("blankslate", () => {
  it("says why it is empty under a real heading", () => {
    const out = html(<Blankslate title="No threads yet">Nothing tagged go.</Blankslate>);
    expect(out).toContain("<h2");
    expect(out).toContain("Nothing tagged go.");
  });
});

describe("timeline", () => {
  it("is an ordered list on the thread", () => {
    const out = html(
      <Timeline>
        <TimelineItem title="one" meta="2026" />
      </Timeline>,
    );
    expect(out).toMatch(/^<ol/);
    expect(out).toContain("bg-thread");
  });
});

describe("buttons", () => {
  it("open external links safely and say so", () => {
    const out = html(
      <ButtonLink href="https://github.com" external>
        GitHub
      </ButtonLink>,
    );
    expect(out).toContain('rel="noreferrer noopener"');
    expect(out).toContain("opens in a new tab");
  });

  it("keep a 44px target in every variant", () => {
    for (const v of ["primary", "default", "invisible"] as const) expect(buttonClass(v)).toContain("min-h-11");
  });
});

describe("page head", () => {
  const out = html(
    <PageHead
      title="Threads"
      crumbs={[{ label: "home", href: "/" }, { label: "threads" }]}
      tabs={[{ href: "/threads", label: "All" }]}
    />,
  );

  it("is the page's one h1, on an opaque band", () => {
    expect(out.match(/<h1/g)).toHaveLength(1);
    expect(out).toContain("bg-background");
  });

  it("marks the first tab current when none is given", () => {
    expect(out).toMatch(/aria-current="page"[^>]*>All/);
  });
});
