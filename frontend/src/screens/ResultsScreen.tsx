import { ArrowLeft, ArrowRight, FileSearch, Info } from "lucide-react";
import type { VerificationResponse } from "../api/types";
import { TechniqueCards } from "../components/TechniqueCards";

export function ResultsScreen({
  response,
  back,
  viewEvidence,
}: {
  response: VerificationResponse;
  back: () => void;
  viewEvidence: (claimId?: string) => void;
}) {
  return (
    <>
      <button className="text-button" onClick={back}>
        <ArrowLeft size={16} aria-hidden="true" />
        Back to submission
      </button>
      <div className="page-heading compact">
        <div className="eyebrow accent">INDEPENDENT TECHNIQUE OUTPUTS</div>
        <h1>Verification results</h1>
        <p>Review each claim and the outcome from each technique separately.</p>
      </div>
      <div className="result-meta">
        <span>
          {response.claims.length} extracted{" "}
          {response.claims.length === 1 ? "claim" : "claims"}
        </span>
        <span>Live prototype</span>
        <span>API processing: {response.processing_time_ms.toFixed(1)} ms</span>
      </div>
      <div
        className={`notice ${response.extraction.status === "unavailable" ? "warning" : ""}`}
        role="status"
      >
        <Info size={20} aria-hidden="true" />
        <div>
          <strong>
            {response.extraction.status === "unavailable"
              ? "Claim extraction unavailable"
              : "Claim extraction complete"}
          </strong>
          <p>{response.extraction.message}</p>
        </div>
      </div>
      <details className="submitted-text panel">
        <summary>Original submitted text</summary>
        <p>{response.original_text}</p>
      </details>
      {response.claims.length === 0 ? (
        <>
          <div className="section-heading">
            <h2>Technique availability</h2>
            <span>No factual verdicts assigned</span>
          </div>
          <TechniqueCards response={response} />
          <div className="evidence-callout">
            <div>
              <FileSearch size={21} aria-hidden="true" />
              <span>
                <strong>Evidence & source details</strong>
                <small>
                  No claim or evidence records were created for this submission.
                </small>
              </span>
            </div>
            <button className="button secondary" onClick={() => viewEvidence()}>
              View Evidence Details <ArrowRight size={16} aria-hidden="true" />
            </button>
          </div>
        </>
      ) : (
        response.claims.map((result) => (
          <article key={result.claim.claim_id} className="claim-result">
            <div className="section-heading">
              <h2>Claim {result.claim.claim_id}</h2>
              {result.claim.claim_date && (
                <span>Claim date: {result.claim.claim_date}</span>
              )}
            </div>
            <blockquote>{result.claim.claim_text}</blockquote>
            <details className="claim-span">
              <summary>View original text span</summary>
              <p>{result.claim.original_text_span}</p>
              <small>
                Original character positions {result.claim.start_offset}–
                {result.claim.end_offset} (end exclusive)
              </small>
            </details>
            <TechniqueCards result={result} response={response} />
            <button
              className="button secondary evidence-button"
              onClick={() => viewEvidence(result.claim.claim_id)}
            >
              View Evidence Details <ArrowRight size={16} aria-hidden="true" />
            </button>
          </article>
        ))
      )}
      <section className="context-panel panel">
        <h2>Article context</h2>
        <p>{response.context.message}</p>
        <dl>
          <div>
            <dt>Submitted URL</dt>
            <dd>{response.context.article_url ?? "Not provided"}</dd>
          </div>
          <div>
            <dt>Publisher</dt>
            <dd>{response.context.publisher ?? "Unavailable"}</dd>
          </div>
          <div>
            <dt>Source consistency</dt>
            <dd>Not checked</dd>
          </div>
          <div>
            <dt>URL reputation</dt>
            <dd>Not checked</dd>
          </div>
        </dl>
      </section>
      <p className="request-reference">
        Request reference: {response.request_id}
      </p>
    </>
  );
}
