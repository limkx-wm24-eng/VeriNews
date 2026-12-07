import {
  ArrowUpRight,
  BookOpen,
  FileSearch,
  FileText,
  Layers3,
  ShieldCheck,
} from "lucide-react";
import type { ReactNode } from "react";

export type View = "submission" | "results" | "evidence";
const views: {
  id: View;
  label: string;
  icon: typeof FileText;
  number: string;
}[] = [
  { id: "submission", label: "News submission", icon: FileText, number: "01" },
  { id: "results", label: "Verification results", icon: Layers3, number: "02" },
  {
    id: "evidence",
    label: "Evidence & sources",
    icon: FileSearch,
    number: "03",
  },
];

export function Layout({
  view,
  navigate,
  hasResults,
  health,
  children,
}: {
  view: View;
  navigate: (view: View) => void;
  hasResults: boolean;
  health: "checking" | "online" | "offline";
  children: ReactNode;
}) {
  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">
        Skip to main content
      </a>
      <aside className="sidebar">
        <a
          className="brand"
          href="#"
          onClick={(event) => {
            event.preventDefault();
            navigate("submission");
          }}
          aria-label="VeriNews home"
        >
          <span className="brand-mark">
            <ShieldCheck size={25} strokeWidth={1.8} aria-hidden="true" />
          </span>
          <span>
            Veri<span className="brand-light">News</span>
            <small>FINANCIAL CLAIM VERIFICATION</small>
          </span>
        </a>
        <div className="workspace-label">RESEARCH WORKSPACE</div>
        <nav aria-label="Verification workflow">
          {views.map(({ id, label, icon: Icon, number }) => (
            <button
              key={id}
              className={`nav-item ${view === id ? "active" : ""}`}
              aria-current={view === id ? "step" : undefined}
              disabled={id !== "submission" && !hasResults}
              onClick={() => navigate(id)}
            >
              <Icon size={18} aria-hidden="true" />
              <span>{label}</span>
              <span className="nav-number">{number}</span>
            </button>
          ))}
        </nav>
        <div className="sidebar-note">
          <BookOpen size={20} aria-hidden="true" />
          <p>
            Two techniques.
            <br />
            <strong>Independent perspectives.</strong>
          </p>
          <span>
            Compare learned text patterns with evidence from financial sources.
          </span>
        </div>
        <div className="sidebar-footer">
          <span className="version-dot" />
          Academic prototype <span>v0.1</span>
        </div>
      </aside>
      <div className="workspace">
        <header className="topbar">
          <span>
            VeriNews <span className="breadcrumb-divider">/</span>{" "}
            <strong>{views.find((item) => item.id === view)?.label}</strong>
          </span>
          <span className={`api-health ${health}`} role="status">
            <span />
            {health === "online"
              ? "API connected"
              : health === "checking"
                ? "Checking connection"
                : "API offline"}
          </span>
        </header>
        <main id="main-content">{children}</main>
        <footer className="page-footer">
          <span>VeriNews · Final Year Project</span>
          <span>
            Text-based financial claim verification{" "}
            <ArrowUpRight size={13} aria-hidden="true" />
          </span>
        </footer>
      </div>
    </div>
  );
}
