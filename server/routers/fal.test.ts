import { describe, it, expect } from "vitest";
import { ENV } from "../_core/env";

describe("Fal.ai API Integration", () => {
  it("should have FAL_API_KEY configured", () => {
    expect(ENV.falApiKey).toBeDefined();
    expect(ENV.falApiKey).toMatch(/^[a-f0-9\-:]+$/);
  });

  it("should validate FAL_API_KEY format", () => {
    const key = ENV.falApiKey;
    // Fal.ai keys typically follow UUID:hash format
    expect(key).toContain(":");
    const parts = key.split(":");
    expect(parts.length).toBe(2);
    expect(parts[0]).toMatch(/^[a-f0-9\-]+$/);
    expect(parts[1]).toMatch(/^[a-f0-9]+$/);
  });
});
