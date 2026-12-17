import type { ReactNode } from "react";
import { Nav } from "./Nav";
import { Footer } from "./Footer";
import { SmoothScroll } from "./SmoothScroll";

export function DetailShell({ children }: { children: ReactNode }) {
  return (
    <>
      <SmoothScroll enabled />
      <Nav show home={false} />
      <main id="main-content" className="ota-detail-page">
        {children}
      </main>
      <Footer home={false} />
    </>
  );
}
