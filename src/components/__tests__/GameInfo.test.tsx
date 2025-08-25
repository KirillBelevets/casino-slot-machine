import { render, screen } from "@testing-library/react";
import { GameInfo } from "../GameInfo";
import "@testing-library/jest-dom";

// Mock the SYMBOLS import
jest.mock("@/types/game", () => ({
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

describe("GameInfo Component", () => {
  test("renders the main heading", () => {
    render(<GameInfo />);

    expect(screen.getByText("How to Win")).toBeInTheDocument();
  });

  test("renders all four symbol cards", () => {
    render(<GameInfo />);

    expect(screen.getByText("Cherry")).toBeInTheDocument();
    expect(screen.getByText("Lemon")).toBeInTheDocument();
    expect(screen.getByText("Orange")).toBeInTheDocument();
    expect(screen.getByText("Watermelon")).toBeInTheDocument();
  });

  test("displays correct reward values for each symbol", () => {
    render(<GameInfo />);

    expect(screen.getByText("10 Credits")).toBeInTheDocument();
    expect(screen.getByText("20 Credits")).toBeInTheDocument();
    expect(screen.getByText("30 Credits")).toBeInTheDocument();
    expect(screen.getByText("40 Credits")).toBeInTheDocument();
  });

  test("renders symbol images with correct alt text", () => {
    render(<GameInfo />);

    const cherryImage = screen.getByAltText("Cherry");
    const lemonImage = screen.getByAltText("Lemon");
    const orangeImage = screen.getByAltText("Orange");
    const watermelonImage = screen.getByAltText("Watermelon");

    expect(cherryImage).toBeInTheDocument();
    expect(lemonImage).toBeInTheDocument();
    expect(orangeImage).toBeInTheDocument();
    expect(watermelonImage).toBeInTheDocument();
  });

  test("symbol images have correct src attributes", () => {
    render(<GameInfo />);

    const cherryImage = screen.getByAltText("Cherry");
    const lemonImage = screen.getByAltText("Lemon");
    const orangeImage = screen.getByAltText("Orange");
    const watermelonImage = screen.getByAltText("Watermelon");

    expect(cherryImage).toHaveAttribute("src");
    expect(cherryImage.getAttribute("src")).toContain("cherry.png");
    expect(lemonImage).toHaveAttribute("src");
    expect(lemonImage.getAttribute("src")).toContain("lemon.png");
    expect(orangeImage).toHaveAttribute("src");
    expect(orangeImage.getAttribute("src")).toContain("orange.png");
    expect(watermelonImage).toHaveAttribute("src");
    expect(watermelonImage.getAttribute("src")).toContain("watermelon.png");
  });

  test("applies correct container styling", () => {
    const { container } = render(<GameInfo />);

    const mainContainer = container.firstChild as HTMLElement;
    expect(mainContainer).toHaveClass(
      "bg-gray-800",
      "rounded-2xl",
      "p-6",
      "shadow-2xl"
    );
  });

  test("heading has correct styling", () => {
    render(<GameInfo />);

    const heading = screen.getByText("How to Win");
    expect(heading).toHaveClass(
      "text-2xl",
      "font-bold",
      "text-yellow-400",
      "mb-4"
    );
  });

  test("symbol cards have correct grid layout", () => {
    const { container } = render(<GameInfo />);

    const gridContainer = container.querySelector(".grid");
    expect(gridContainer).toHaveClass(
      "grid",
      "grid-cols-2",
      "md:grid-cols-4",
      "gap-4",
      "text-center"
    );
  });

  test("individual symbol cards have correct styling", () => {
    const { container } = render(<GameInfo />);

    const symbolCards = container.querySelectorAll(
      ".bg-gray-700.rounded-lg.p-4"
    );
    expect(symbolCards).toHaveLength(4);
  });

  test("symbol names have correct styling", () => {
    render(<GameInfo />);

    const cherryName = screen.getByText("Cherry");
    expect(cherryName).toHaveClass("text-sm", "text-gray-300");
  });

  test("reward values have correct styling", () => {
    render(<GameInfo />);

    const cherryReward = screen.getByText("10 Credits");
    expect(cherryReward).toHaveClass(
      "text-lg",
      "font-semibold",
      "text-yellow-400"
    );
  });

  test("renders exactly 4 symbol cards", () => {
    const { container } = render(<GameInfo />);

    const symbolCards = container.querySelectorAll(
      ".bg-gray-700.rounded-lg.p-4"
    );
    expect(symbolCards).toHaveLength(4);
  });

  test("symbol images have correct dimensions", () => {
    render(<GameInfo />);

    const cherryImage = screen.getByAltText("Cherry");
    expect(cherryImage).toHaveAttribute("width", "64");
    expect(cherryImage).toHaveAttribute("height", "64");
    expect(cherryImage).toHaveClass("w-16", "h-16", "object-contain");
  });
});
