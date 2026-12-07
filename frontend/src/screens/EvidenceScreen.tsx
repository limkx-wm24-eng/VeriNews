import { ArrowLeft, ExternalLink, FileSearch, Info } from "lucide-react";
import type { EvidencePassage, VerificationResponse } from "../api/types";
import { StatusBadge } from "../components/StatusBadge";

function EvidenceRecord({ passage }: { passage: EvidencePassage }) {
  // Defense in depth: never create active links with non-web URL schemes.
  const sourceUrl =
    passage.original_url && /^https?:\/\//i.test(passage.original_url)
      ? passage.original_url
      : null;
  return (
    <article className="panel evidence-record">
      <div className="section-heading">
        <span className="eyebrow">EVIDENCE {passage.evidence_id}</span>
        <span className={`relationship ${passage.relationship}`}>
          {passage.relationship}
        </span>
      </div>
      <h2>{passage.source_title ?? "Source title unavailable"}</h2>
      <blockquote>{passage.passage_text}</blockquote>
      <dl>
        <div>
          <dt>Publisher</dt>
          <dd>{passage.publisher ?? "Unavailable"}</dd>
        </div>
        <div>
          <dt>Publication date</dt>
          <dd>{passage.publication_date ?? "Unavailable"}</dd>
        </div>
        <div>
          <dt>Retrieved</dt>
          <dd>{new Date(passage.retrieval_date).toLocaleString()}</dd>
        </div>
        <div>
          <dt>Original URL</dt>
          <dd>
            {sourceUrl ? (
              <a
                href={sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                referrerPolicy="no-referrer"
              >
                {sourceUrl}
                <ExternalLink size={13} aria-label="opens in new tab" />
              </a>
            ) : (
              "Unavailable"
            )}
          </dd>
        </div>
      </dl>
      {passage.nli_scores && (
        <div className="nli-scores">
          <strong>NLI relationship scores</strong>
          <div>
            <span>Entailment {passage.nli_scores.entailment.toFixed(3)}</span>
            <span>
              Contradiction {passage.nli_scores.contradiction.toFixed(3)}
            </span>
            <span>Neutral {passage.nli_scores.neutral.toFixed(3)}</span>
          </div>
          <p>
            These model scores describe textual relationships; they are not
            calibrated probabilities of factual truth.
          </p>
        </div>
      )}
    </article>
  );
}

export function EvidenceScreen({
  response,
  claimId,
  back,
  selectClaim,
}: {
  response: VerificationResponse;
  claimId?: string;
  back: () => void;
  selectClaim: (id: string) => void;
}) {
  const result =
    response.claims.find((item) => item.claim.claim_id === claimId) ??
    response.claims[0];
  const passages = result?.evidence_based.passages ?? [];
  return (
    <>
      <button className="text-button" onClick={back}>
        <ArrowLeft size={16} aria-hidden="true" />
        Back to Results
      </button>
      <div className="page-heading compact">
        <div className="eyebrow accent">TRACEABLE EVIDENCE</div>
        <h1>Evidence & source details</h1>
        <p>Inspect the passages and source records associated with a claim.</p>
      </div>
      {response.claims.length > 1 && (
        <div className="claim-selector">
          <label htmlFor="claim-select">Evaluated claim</label>
          <select
            id="claim-select"
            value={result?.claim.claim_id}
            onChange={(event) => selectClaim(event.target.value)}
          >
            {response.claims.map((item) => (
              <option key={item.claim.claim_id} value={item.claim.claim_id}>
                Claim {item.claim.claim_id}: {item.claim.claim_text}
              </option>
            ))}
          </select>
        </div>
      )}
      <section className="panel evaluated-claim">
        <div className="section-heading">
          <h2>Evaluated claim</h2>
          <StatusBadge
            label={result?.evidence_based.verdict ?? "Verification Unavailable"}
          />
        </div>
        {result ? (
          <>
            <blockquote>{result.claim.claim_text}</blockquote>
            <p>{result.evidence_based.explanation}</p>
          </>
        ) : (
          <p>
            {response.extraction.status === "unavailable"
              ? "No evaluated claim is available because claim extraction did not complete."
              : "No verifiable factual claim was identified in this submission."}
          </p>
        )}
      </section>
      {passages.length ? (
        passages.map((passage) => (
          <EvidenceRecord key={passage.evidence_id} passage={passage} />
        ))
      ) : (
        <section className="panel empty-evidence">
          <span className="empty-icon">
            <FileSearch size={32} strokeWidth={1.5} aria-hidden="true" />
          </span>
          <h2>
            {result?.evidence_based.status === "completed"
              ? "No eligible evidence passages"
              : "Evidence retrieval unavailable"}
          </h2>
          <p>
            {result?.evidence_based.status === "completed"
              ? result.evidence_based.explanation
              : "No evidence search or assessment was completed. There are no source records or passages to display."}
          </p>
          <span className="subtle-pill">0 evidence passages</span>
        </section>
      )}
      <div className="notice">
        <Info size={19} aria-hidden="true" />
        <p>
          Missing source information is shown as unavailable. Supporting,
          contradicting and inconclusive relationships are assigned only after
          eligible evidence has been assessed.
        </p>
      </div>
    </>
  );
}
