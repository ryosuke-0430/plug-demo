/** アプリ 2 (業務ポータル) の起動点。portal.html から読み込まれる。 */
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import Portal from "./Portal.tsx";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Portal />
  </StrictMode>,
);
