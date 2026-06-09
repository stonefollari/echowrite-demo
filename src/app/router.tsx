import { BrowserRouter, HashRouter } from "react-router-dom";
import { App } from "./App";
import { isPortfolioDemo } from "../lib/demoEnv";

export function AppRouter() {
  if (isPortfolioDemo) {
    return (
      <HashRouter>
        <App />
      </HashRouter>
    );
  }

  return (
    <BrowserRouter>
      <App />
    </BrowserRouter>
  );
}
