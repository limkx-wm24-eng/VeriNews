import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { ApiError, getHealth, verifyClaims } from "./api/client";
import type { VerificationResponse } from "./api/types";
import { Layout } from "./components/Layout";
import type { View } from "./components/Layout";
import { SubmissionScreen } from "./screens/SubmissionScreen";
import { ResultsScreen } from "./screens/ResultsScreen";
import { EvidenceScreen } from "./screens/EvidenceScreen";

export function App() {
  const [view, setView] = useState<View>("submission");
  const [text, setText] = useState("");
  const [url, setUrl] = useState("");
  const [pending, setPending] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [response, setResponse] = useState<VerificationResponse>();
  const [claimId, setClaimId] = useState<string>();
  const [health, setHealth] = useState<"checking" | "online" | "offline">(
    "checking",
  );
  const [maxLength, setMaxLength] = useState(20_000);

  useEffect(() => {
    let active = true;
    getHealth()
      .then((value) => {
        if (active) {
          setHealth("online");
          setMaxLength(value.max_text_length ?? 20_000);
        }
      })
      .catch(() => {
        if (active) setHealth("offline");
      });
    return () => {
      active = false;
    };
  }, []);

  function navigate(next: View) {
    setView(next);
  }

  useEffect(() => {
    document.title = `VeriNews · ${view === "submission" ? "Financial Claim Verification" : view === "results" ? "Verification Results" : "Evidence & Sources"}`;
    const heading = document.querySelector<HTMLHeadingElement>("h1");
    if (heading) {
      heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
    }
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [view]);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (pending) return;
    const nextErrors: Record<string, string> = {};
    if (!text.trim())
      nextErrors.text = "Enter English-language financial text to verify.";
    if (Array.from(text).length > maxLength)
      nextErrors.text = `Use no more than ${maxLength.toLocaleString()} characters.`;
    if (url.trim()) {
      try {
        const parsed = new URL(url.trim());
        if (!["https:", "http:"].includes(parsed.protocol) || !parsed.hostname)
          throw new Error();
      } catch {
        nextErrors.article_url = "Enter a valid HTTP or HTTPS article URL.";
      }
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) {
      document
        .getElementById(nextErrors.text ? "financial-text" : "article-url")
        ?.focus();
      return;
    }
    setPending(true);
    try {
      const result = await verifyClaims({
        text,
        article_url: url.trim() || null,
      });
      setResponse(result);
      setClaimId(undefined);
      setHealth("online");
      navigate("results");
    } catch (error) {
      const apiError =
        error instanceof ApiError
          ? error
          : new ApiError("The request could not be completed.");
      setErrors({ general: apiError.message, ...apiError.fields });
      document
        .getElementById(
          apiError.fields.article_url ? "article-url" : "financial-text",
        )
        ?.focus();
    } finally {
      setPending(false);
    }
  }

  return (
    <Layout
      view={view}
      navigate={navigate}
      hasResults={Boolean(response)}
      health={health}
    >
      {view === "submission" && (
        <SubmissionScreen
          text={text}
          setText={setText}
          url={url}
          setUrl={setUrl}
          onSubmit={submit}
          pending={pending}
          errors={errors}
          maxLength={maxLength}
        />
      )}
      {view === "results" && response && (
        <ResultsScreen
          response={response}
          back={() => navigate("submission")}
          viewEvidence={(id) => {
            setClaimId(id);
            navigate("evidence");
          }}
        />
      )}
      {view === "evidence" && response && (
        <EvidenceScreen
          response={response}
          claimId={claimId}
          selectClaim={setClaimId}
          back={() => navigate("results")}
        />
      )}
    </Layout>
  );
}
