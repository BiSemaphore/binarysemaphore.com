/**
 * @vitest-environment jsdom
 */
import { describe, it, expect, afterEach, vi } from "vitest";
import { render, screen, cleanup, fireEvent, waitFor } from "@testing-library/react";
import { ContactForm } from "@/components/contact/contact-form";
import { site } from "@/lib/site";

const t = site.contactPage.form;

function fill() {
  fireEvent.change(screen.getByLabelText(t.name), { target: { value: "Ada" } });
  fireEvent.change(screen.getByLabelText(t.email), { target: { value: "ada@example.com" } });
  fireEvent.change(document.querySelector("textarea[name=message]")!, { target: { value: "Hello" } });
  fireEvent.submit(screen.getByRole("button", { name: t.send }).closest("form")!);
}

function respond(status: number, body: unknown = {}) {
  vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify(body), { status })));
}

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("contact form", () => {
  it("says thanks once the message is stored", async () => {
    respond(201, { ok: true });
    render(<ContactForm />);
    fill();
    const thanks = await screen.findByRole("status");
    expect(thanks.textContent).toContain(t.sent.title);
    // The focused button is gone, so focus moves to the thanks.
    await waitFor(() => expect(document.activeElement).toBe(thanks));
  });

  it("falls back to email when a refusal is not our route's plain sentence", async () => {
    respond(429, { error: { code: "rate_limited" } });
    render(<ContactForm />);
    fill();
    expect((await screen.findByRole("alert")).textContent).toContain(t.failed);
  });

  it("shows the route's own reason when it refuses a message", async () => {
    respond(429, { error: "That address has sent several messages today." });
    render(<ContactForm />);
    fill();
    expect((await screen.findByRole("alert")).textContent).toBe("That address has sent several messages today.");
  });

  it("offers the email address when the failure is ours", async () => {
    respond(500, { error: "Could not save your message." });
    render(<ContactForm />);
    fill();
    const alert = await screen.findByRole("alert");
    expect(alert.textContent).toContain(t.failed);
    await waitFor(() => expect(alert.querySelector(`a[href="mailto:${site.email}"]`)).not.toBeNull());
  });
});
