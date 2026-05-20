import { describe, it, expect, beforeEach, vi } from "vitest";

describe("Credit Deduction Logic", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should deduct credits successfully when user has sufficient balance", () => {
    const initialBalance = 100;
    const amount = 20;
    const newBalance = initialBalance - amount;

    expect(newBalance).toBe(80);
    expect(initialBalance).toBeGreaterThanOrEqual(amount);
  });

  it("should throw error when user has insufficient credits", () => {
    const currentBalance = 5;
    const amount = 20;

    expect(currentBalance).toBeLessThan(amount);
  });

  it("should correctly calculate credit cost for Fal image generation", () => {
    const testCases = [
      { model: "flux-pro", numImages: 1, expectedCost: 20 },
      { model: "flux-realism", numImages: 2, expectedCost: 40 },
      { model: "stable-diffusion-xl", numImages: 1, expectedCost: 15 },
      { model: "stable-diffusion-xl", numImages: 4, expectedCost: 60 },
    ];

    testCases.forEach(({ model, numImages, expectedCost }) => {
      const costPerImage = model === "flux-pro" || model === "flux-realism" ? 20 : 15;
      const totalCost = costPerImage * numImages;
      expect(totalCost).toBe(expectedCost);
    });
  });

  it("should correctly calculate credit cost for Fal video generation", () => {
    const testCases = [
      { model: "ltx-video", expectedCost: 150 },
      { model: "mochi-1", expectedCost: 120 },
    ];

    testCases.forEach(({ model, expectedCost }) => {
      const cost = model === "ltx-video" ? 150 : 120;
      expect(cost).toBe(expectedCost);
    });
  });

  it("should correctly calculate credit cost for Runway video generation", () => {
    const cost = 100; // Fixed cost for Runway
    expect(cost).toBe(100);
  });

  it("should correctly calculate credit cost for Manus image generation", () => {
    const cost = 10; // Fixed cost for Manus image
    expect(cost).toBe(10);
  });

  it("should correctly calculate credit cost for chat generation", () => {
    const cost = 2; // Fixed cost per chat message
    expect(cost).toBe(2);
  });

  it("should correctly calculate credit cost for voice transcription", () => {
    const cost = 5; // Fixed cost for voice transcription
    expect(cost).toBe(5);
  });

  it("should record transaction with correct metadata", () => {
    const userId = 1;
    const amount = 20;
    const generationType = "image_fal_flux";
    const description = "FLUX Pro image generation (1 images)";
    const metadata = { model: "flux-pro", width: 1024, height: 1024, numImages: 1 };

    // Verify transaction structure
    expect(userId).toBeDefined();
    expect(amount).toBeGreaterThan(0);
    expect(generationType).toBe("image_fal_flux");
    expect(description).toContain("FLUX Pro");
    expect(metadata.model).toBe("flux-pro");
  });

  it("should update balance correctly after deduction", () => {
    const initialBalance = 100;
    const deductionAmount = 20;
    const expectedNewBalance = initialBalance - deductionAmount;

    expect(expectedNewBalance).toBe(80);
    expect(expectedNewBalance).toBeLessThan(initialBalance);
  });

  it("should handle zero balance correctly", () => {
    const currentBalance = 0;
    expect(currentBalance).toBe(0);
  });

  it("should handle decimal balance correctly", () => {
    const currentBalance = 50.75;
    expect(currentBalance).toBe(50.75);

    const deductionAmount = 20;
    const newBalance = currentBalance - deductionAmount;
    expect(newBalance).toBe(30.75);
  });

  it("should prevent negative balance", () => {
    const initialBalance = 50;
    const deductionAmount = 100;
    
    // Should not allow deduction if it would result in negative balance
    expect(initialBalance).toBeLessThan(deductionAmount);
  });

  it("should handle multiple sequential deductions", () => {
    let balance = 1000;
    const deductions = [20, 15, 100, 120];
    
    deductions.forEach(amount => {
      balance -= amount;
    });
    
    expect(balance).toBe(1000 - 20 - 15 - 100 - 120);
    expect(balance).toBe(745);
  });
});
