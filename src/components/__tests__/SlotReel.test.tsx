import { render, screen } from "@testing-library/react";
import { SlotReel } from "../SlotReel";
import { Symbol } from "@/types/game";
import "@testing-library/jest-dom";

jest.mock("@/types/game", () => ({
  Symbol: { C: "C", L: "L", O: "O", W: "W" },
  SYMBOLS: {
    C: { symbol: "C", name: "Cherry", reward: 10, image: "/images/cherry.png" },
    L: { symbol: "L", name: "Lemon", reward: 20, image: "/images/lemon.png" },
    O: { symbol: "O", name: "Orange", reward: 30, image: "/images/orange.png" },
    W: {
      symbol: "W",
      name: "Watermelon",
      reward: 40,
      image: "/images/watermelon.png",
    },
  },
}));

describe("SlotReel Component", () => {
  const defaultProps = { isRolling: false, displaySymbol: "X" as Symbol | "X" };

  test("renders empty state correctly", () => {
    render(<SlotReel {...defaultProps} />);
    expect(screen.getByText("?")).toBeInTheDocument();
  });

  test("renders rolling state with GIF", () => {
    render(<SlotReel {...defaultProps} isRolling={true} />);
    const gif = screen.getByAltText("Rolling");
    expect(gif).toBeInTheDocument();
    expect(gif).toHaveAttribute("src");
    expect(gif.getAttribute("src")).toContain("slot-reel-rolling.gif");
  });

  test("renders final result with symbol", () => {
    render(<SlotReel {...defaultProps} displaySymbol="C" />);
    const image = screen.getByAltText("Cherry");
    expect(image).toBeInTheDocument();
    expect(image).toHaveAttribute("src");
    expect(image.getAttribute("src")).toContain("cherry.png");
  });

  test("has correct container structure", () => {
    const { container } = render(<SlotReel {...defaultProps} />);
    expect(container.querySelector(".w-28.h-28")).toBeInTheDocument();
    expect(
      container.querySelector(".border-2.border-yellow-400")
    ).toBeInTheDocument();
  });
});
