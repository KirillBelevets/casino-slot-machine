import { render, screen, fireEvent } from "@testing-library/react";
import { GameControls } from "../GameControls";
import "@testing-library/jest-dom";

const mockSession = {
  id: "test-session",
  userId: "test-user",
  credits: 15,
  isActive: true,
  createdAt: new Date(),
  totalRolls: 5,
  totalWins: 2,
  totalLosses: 3,
};

const defaultProps = {
  session: mockSession,
  isRolling: false,
  onRoll: jest.fn(),
  onCashout: jest.fn(),
  onNewGame: jest.fn(),
};

describe("GameControls Component", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("renders all three buttons", () => {
    render(<GameControls {...defaultProps} />);

    expect(screen.getByText("PULL (1 Credit)")).toBeInTheDocument();
    expect(screen.getByText("CASH OUT")).toBeInTheDocument();
    expect(screen.getByText("NEW GAME")).toBeInTheDocument();
  });

  test("PULL button is enabled when not rolling and has credits", () => {
    render(<GameControls {...defaultProps} />);

    const pullButton = screen.getByText("PULL (1 Credit)");
    expect(pullButton).toBeEnabled();
    expect(pullButton).not.toHaveClass("cursor-not-allowed");
  });

  test("PULL button is disabled when rolling", () => {
    render(<GameControls {...defaultProps} isRolling={true} />);

    const pullButton = screen.getByText("SPINNING...");
    expect(pullButton).toBeDisabled();
    expect(pullButton).toHaveClass("cursor-not-allowed");
  });

  test("PULL button is disabled when no credits", () => {
    const sessionWithNoCredits = { ...mockSession, credits: 0 };
    render(<GameControls {...defaultProps} session={sessionWithNoCredits} />);

    const pullButton = screen.getByText("PULL (1 Credit)");
    expect(pullButton).toBeDisabled();
    expect(pullButton).toHaveClass("cursor-not-allowed");
  });

  test("CASH OUT button is enabled when not rolling", () => {
    render(<GameControls {...defaultProps} />);

    const cashoutButton = screen.getByText("CASH OUT");
    expect(cashoutButton).toBeEnabled();
  });

  test("CASH OUT button is disabled when rolling", () => {
    render(<GameControls {...defaultProps} isRolling={true} />);

    const cashoutButton = screen.getByText("CASH OUT");
    expect(cashoutButton).toBeDisabled();
  });

  test("NEW GAME button is enabled when not rolling", () => {
    render(<GameControls {...defaultProps} />);

    const newGameButton = screen.getByText("NEW GAME");
    expect(newGameButton).toBeEnabled();
  });

  test("NEW GAME button is disabled when rolling", () => {
    render(<GameControls {...defaultProps} isRolling={true} />);

    const newGameButton = screen.getByText("NEW GAME");
    expect(newGameButton).toBeDisabled();
  });

  test("calls onRoll when PULL button is clicked", () => {
    render(<GameControls {...defaultProps} />);

    fireEvent.click(screen.getByText("PULL (1 Credit)"));
    expect(defaultProps.onRoll).toHaveBeenCalledTimes(1);
  });

  test("calls onCashout when CASH OUT button is clicked", () => {
    render(<GameControls {...defaultProps} />);

    fireEvent.click(screen.getByText("CASH OUT"));
    expect(defaultProps.onCashout).toHaveBeenCalledTimes(1);
  });

  test("calls onNewGame when NEW GAME button is clicked", () => {
    render(<GameControls {...defaultProps} />);

    fireEvent.click(screen.getByText("NEW GAME"));
    expect(defaultProps.onNewGame).toHaveBeenCalledTimes(1);
  });

  test("shows correct button text when rolling", () => {
    render(<GameControls {...defaultProps} isRolling={true} />);

    expect(screen.getByText("SPINNING...")).toBeInTheDocument();
    expect(screen.queryByText("PULL (1 Credit)")).not.toBeInTheDocument();
  });

  test("applies correct styling classes", () => {
    const { container } = render(<GameControls {...defaultProps} />);

    const pullButton = screen.getByText("PULL (1 Credit)");
    const cashoutButton = screen.getByText("CASH OUT");
    const newGameButton = screen.getByText("NEW GAME");

    expect(pullButton).toHaveClass(
      "bg-gradient-to-r",
      "from-green-500",
      "to-green-600"
    );
    expect(cashoutButton).toHaveClass(
      "bg-gradient-to-r",
      "from-red-500",
      "to-red-600"
    );
    expect(newGameButton).toHaveClass(
      "bg-gradient-to-r",
      "from-blue-500",
      "to-blue-600"
    );
  });

  test("applies disabled styling when rolling", () => {
    render(<GameControls {...defaultProps} isRolling={true} />);

    const pullButton = screen.getByText("SPINNING...");
    const newGameButton = screen.getByText("NEW GAME");

    expect(pullButton).toHaveClass("bg-gray-600", "text-gray-400");
    expect(newGameButton).toHaveClass("bg-gray-600", "text-gray-400");
  });
});
