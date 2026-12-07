import {
  ArrowRight,
  Check,
  FileText,
  Info,
  Link2,
  LoaderCircle,
  Search,
  ShieldCheck,
} from "lucide-react";
import type { FormEvent } from "react";

export function SubmissionScreen({
  text,
  setText,
  url,
  setUrl,
  onSubmit,
  pending,
  errors,
  maxLength,
}: {
  text: string;
  setText: (value: string) => void;
  url: string;
  setUrl: (value: string) => void;
  onSubmit: (event: FormEvent) => void;
  pending: boolean;
  errors: Record<string, string>;
  maxLength: number;
}) {
  const length = Array.from(text).length;
  return (
    <>
      <div className="page-heading">
        <div className="eyebrow accent">
          A CLEARER VIEW OF FINANCIAL INFORMATION
        </div>
        <h1>
          Financial claims.
          <br className="mobile-break" /> Examined independently.
        </h1>
        <p>
          Submit financial news or a factual statement to compare content-based
          <br className="desktop-break" /> classification with evidence-based
          verification.
        </p>
      </div>
      <div className="workflow-strip" aria-label="How verification works">
        <div className="workflow-step current">
          <span>1</span>
          <strong>Submit financial text</strong>
          <small>News, articles or factual statements</small>
        </div>
        <ArrowRight size={17} aria-hidden="true" />
        <div className="workflow-step">
          <span>2</span>
          <strong>Extract factual claims</strong>
          <small>Identify statements to assess</small>
        </div>
        <ArrowRight size={17} aria-hidden="true" />
        <div className="workflow-step">
          <span>3</span>
          <strong>Compare independent results</strong>
          <small>Review outcomes and sources</small>
        </div>
      </div>
      <div className="submission-grid">
        <section
          className="panel submission-panel"
          aria-labelledby="submission-title"
        >
          <div className="panel-header">
            <span className="icon-tile">
              <FileText size={19} aria-hidden="true" />
            </span>
            <div>
              <h2 id="submission-title">What would you like to verify?</h2>
              <p>Start with the original financial text.</p>
            </div>
            <span className="subtle-pill">English text</span>
          </div>
          <form onSubmit={onSubmit} noValidate>
            <div className="field-heading">
              <label htmlFor="financial-text">
                Financial text <span aria-hidden="true">*</span>
              </label>
              <span>Required</span>
            </div>
            <textarea
              id="financial-text"
              value={text}
              onChange={(event) => setText(event.target.value)}
              placeholder="Paste a financial news article, company announcement, investment-related statement or factual claim here…"
              aria-required="true"
              aria-invalid={Boolean(errors.text)}
              aria-describedby={`text-help text-count${errors.text ? " text-error" : ""}`}
              disabled={pending}
            />
            <div className="field-help">
              <span id="text-help">
                Keep the original wording, dates and financial figures.
              </span>
              <span
                id="text-count"
                className={length > maxLength ? "over-limit" : ""}
              >
                {length.toLocaleString()} / {maxLength.toLocaleString()}
              </span>
            </div>
            {errors.text && (
              <p id="text-error" className="field-error" role="alert">
                {errors.text}
              </p>
            )}
            <label className="url-label" htmlFor="article-url">
              Article URL <span>Optional</span>
            </label>
            <div className={`url-input ${errors.article_url ? "invalid" : ""}`}>
              <Link2 size={17} aria-hidden="true" />
              <input
                id="article-url"
                type="url"
                inputMode="url"
                autoComplete="url"
                placeholder="https://example.com/financial-news"
                value={url}
                onChange={(event) => setUrl(event.target.value)}
                disabled={pending}
                aria-invalid={Boolean(errors.article_url)}
                aria-describedby={`url-help${errors.article_url ? " url-error" : ""}`}
              />
            </div>
            <p className="help-text" id="url-help">
              For source context. A URL alone does not establish factual
              accuracy.
            </p>
            {errors.article_url && (
              <p id="url-error" className="field-error" role="alert">
                {errors.article_url}
              </p>
            )}
            {errors.general && (
              <div className="notice error" role="alert">
                <Info size={18} aria-hidden="true" />
                <p>{errors.general}</p>
              </div>
            )}
            <div className="form-actions">
              <span>
                <ShieldCheck size={16} aria-hidden="true" />
                Text-only · No account required
              </span>
              <button
                className="button primary"
                type="submit"
                disabled={pending}
              >
                {pending ? (
                  <>
                    <LoaderCircle
                      className="spin"
                      size={18}
                      aria-hidden="true"
                    />
                    Submitting…
                  </>
                ) : (
                  <>
                    Verify Claims <ArrowRight size={17} aria-hidden="true" />
                  </>
                )}
              </button>
            </div>
            {pending && (
              <p className="processing-message" role="status">
                Submitting your text and checking component availability…
              </p>
            )}
          </form>
        </section>
        <aside className="submission-aside">
          <section className="panel approach-panel">
            <div className="eyebrow">THE VERINEWS APPROACH</div>
            <h2>
              Two methods.
              <br /> A transparent comparison.
            </h2>
            <div className="approach-method">
              <span className="small-number">01</span>
              <div>
                <h3>Content-based classification</h3>
                <span>TF-IDF + SVM</span>
                <p>
                  Identifies textual patterns learned from labelled financial
                  claims.
                </p>
              </div>
            </div>
            <div className="approach-method">
              <span className="small-number teal-text">02</span>
              <div>
                <h3>Evidence-based verification</h3>
                <span>BM25 + RoBERTa</span>
                <p>
                  Compares claims with eligible passages from financial
                  publications.
                </p>
              </div>
            </div>
            <p className="independence-note">
              <Check size={15} aria-hidden="true" />
              Results remain independent.
            </p>
          </section>
          <section className="prototype-note">
            <Info size={19} aria-hidden="true" />
            <div>
              <h3>Prototype availability</h3>
              <p>
                The interface and API are ready for testing. AI extraction,
                classification and evidence services are not yet connected.
                Submissions will show explicit unavailable states.
              </p>
            </div>
          </section>
        </aside>
      </div>
      <section className="scope-note">
        <Search size={18} aria-hidden="true" />
        <p>
          <strong>Designed for financial factual claims.</strong>{" "}
          English-language text only. Company announcements, financial
          performance, regulatory statements and investment-related news.
        </p>
      </section>
    </>
  );
}
