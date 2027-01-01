import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Feedback } from "@/components/feedback";

const TEXT = "The Netflix button has a new name.";
const server = vi.fn<typeof fetch>();

function send() {
  vi.stubGlobal("fetch", server);
  render(<Feedback kind="issue" />);
  fireEvent.click(screen.getByRole("button", { name: "Report an issue" }));
  fireEvent.change(screen.getByLabelText("What changed or went wrong?"), {
    target: { value: TEXT },
  });
  fireEvent.click(screen.getByRole("button", { name: "Send message" }));
}
const box = () => screen.getByLabelText<HTMLTextAreaElement>("What changed or went wrong?");
const button = () => screen.getByRole<HTMLButtonElement>("button", { name: "Send message" });

afterEach(() => {
  vi.unstubAllGlobals();
  server.mockReset();
});

describe("Message form", () => {
  it("says that a message was sent only when the server confirms it", async () => {
    server.mockResolvedValue(Response.json({ ok: true }, { status: 201 }));
    send();
    await waitFor(() => expect(screen.getByRole("status").textContent).toMatch(/^Sent/));
    expect(button().disabled).toBe(true);
    expect(JSON.parse(String(server.mock.calls[0]?.[1]?.body))).toMatchObject({
      kind: "issue",
      page: "/",
      message: TEXT,
      website: "",
    });
  });

  it("shows the reason and keeps the text when it was not delivered", async () => {
    server.mockResolvedValue(
      Response.json({ error: "Please try again tomorrow." }, { status: 429 }),
    );
    send();
    await waitFor(() =>
      expect(screen.getByRole("status").textContent).toBe("Please try again tomorrow."),
    );
    expect(box().value).toBe(TEXT);
    expect(button().disabled).toBe(false);
  });

  it("does not take a page of HTML or a lost connection for a success", async () => {
    server.mockResolvedValue(new Response("<html></html>", { status: 200 }));
    send();
    await waitFor(() =>
      expect(screen.getByRole("status").textContent).toMatch(/could not confirm/),
    );
    server.mockRejectedValue(new TypeError("offline"));
    fireEvent.click(button());
    await waitFor(() => expect(server).toHaveBeenCalledTimes(2));
    await waitFor(() =>
      expect(screen.getByRole("status").textContent).toMatch(/could not confirm/),
    );
    expect(box().value).toBe(TEXT);
  });
});
