import { describe, it, expect } from "vitest";
import { canTransition } from "../src/lib/transitions";

describe("canTransition", () => {
  it("allows submitted → in_progress", () => {
    expect(canTransition("submitted", "in_progress")).toBe(true);
  });

  it("allows submitted → rejected", () => {
    expect(canTransition("submitted", "rejected")).toBe(true);
  });

  it("allows in_progress → resolved", () => {
    expect(canTransition("in_progress", "resolved")).toBe(true);
  });

  it("allows in_progress → rejected", () => {
    expect(canTransition("in_progress", "rejected")).toBe(true);
  });

  it("allows resolved → closed", () => {
    expect(canTransition("resolved", "closed")).toBe(true);
  });

  it("blocks submitted → closed", () => {
    expect(canTransition("submitted", "closed")).toBe(false);
  });

  it("blocks submitted → resolved", () => {
    expect(canTransition("submitted", "resolved")).toBe(false);
  });

  it("blocks resolved → submitted", () => {
    expect(canTransition("resolved", "submitted")).toBe(false);
  });

  it("blocks closed → anything", () => {
    expect(canTransition("closed", "in_progress")).toBe(false);
  });

  it("blocks rejected → anything", () => {
    expect(canTransition("rejected", "resolved")).toBe(false);
  });
});