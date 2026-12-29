import { render, screen } from "@testing-library/react";
import App from "./App";

test("renders QuickQuant home tabs and header brand", async () => {
  window.history.pushState({}, "Home", "/quickquant/");
  render(<App />);
  expect(screen.getByRole("heading", { name: /quickquant/i })).toBeInTheDocument();
  expect(screen.getByRole("tab", { name: /speed-up calculation/i })).toBeInTheDocument();
  expect(screen.getByRole("tab", { name: /quantitative aptitude/i })).toBeInTheDocument();
});
