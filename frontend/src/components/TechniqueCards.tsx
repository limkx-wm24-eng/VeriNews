import { FileSearch, ScanText } from "lucide-react";
import { StatusBadge } from "./StatusBadge";
import type { ClaimResult, VerificationResponse } from "../api/types";

export function TechniqueCards({
  result,
  response,
}: {
  result?: ClaimResult;
  response: VerificationResponse;
}) {
  const content = result?.content_based;
  const evidence = result?.evidence_based;
  return (
    <div className="technique-grid">
      <section
        className="technique-card"
        aria-label="Content-Based Classification"
      >
        <div className="technique-heading">
          <span className="icon-tile">
            <ScanText size={20} aria-hidden="true" />
          </span>
          <span className="eyebrow">TECHNIQUE 01</span>
        </div>
        <h3>Content-Based Classification</h3>
        <p className="method-label">TF-IDF + SVM</p>
        <StatusBadge
          label={content?.verdict ?? "Content-Based Result Unavailable"}
        />
        <p>
          {content?.explanation ??
            response.components.find(
              (item) => item.component === "classification",
            )?.message}
        </p>
        <div className="technique-footnote">
          Classifies learned textual patterns. Does not independently verify
          external facts.
        </div>
      </section>
      <section
        className="technique-card"
        aria-label="Evidence-Based Verification"
      >
        <div className="technique-heading">
          <span className="icon-tile teal">
            <FileSearch size={20} aria-hidden="true" />
          </span>
          <span className="eyebrow">TECHNIQUE 02</span>
        </div>
        <h3>Evidence-Based Verification</h3>
        <p className="method-label">BM25 + RoBERTa</p>
        <StatusBadge label={evidence?.verdict ?? "Verification Unavailable"} />
        <p>
          {evidence?.explanation ??
            "Evidence discovery, BM25 and RoBERTa are not implemented in Stage 1. No evidence search or verification was performed."}
        </p>
        <div className="technique-footnote">
          Assesses eligible financial evidence. Technical unavailability is
          separate from insufficient evidence.
        </div>
      </section>
    </div>
  );
}
