import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { TechniqueCards } from "../components/TechniqueCards";
import { ResultsScreen } from "../screens/ResultsScreen";
import { EvidenceScreen } from "../screens/EvidenceScreen";
import { claimResult, unavailableResponse } from "./fixtures";
import type { VerificationResponse } from "../api/types";

describe("results and evidence contracts", () => {
  it("preserves an available content prediction beside an unavailable evidence result", () => {
    render(
      <TechniqueCards result={claimResult} response={unavailableResponse} />,
    );
    const content = screen.getByRole("region", {
      name: "Content-Based Classification",
    });
    const evidence = screen.getByRole("region", {
      name: "Evidence-Based Verification",
    });
    expect(within(content).getByText("FALSE")).toBeVisible();
    expect(
      within(evidence).getByText("Verification Unavailable"),
    ).toBeVisible();
    expect(within(evidence).queryByText("FALSE")).not.toBeInTheDocument();
    expect(screen.queryByText("Unable to Verify")).not.toBeInTheDocument();
  });

  it("shows no fabricated claim when extraction is unavailable and opens evidence details", async () => {
    const viewEvidence = vi.fn();
    render(
      <ResultsScreen
        response={unavailableResponse}
        back={vi.fn()}
        viewEvidence={viewEvidence}
      />,
    );
    expect(screen.getByText("0 extracted claims")).toBeVisible();
    expect(screen.getByText("Claim extraction unavailable")).toBeVisible();
    expect(screen.queryByRole("blockquote")).not.toBeInTheDocument();
    await userEvent.click(
      screen.getByRole("button", { name: "View Evidence Details" }),
    );
    expect(viewEvidence).toHaveBeenCalledWith();
  });

  it("shows actual evidence metadata and model relationships, with missing fields labelled", () => {
    const response: VerificationResponse = {
      ...unavailableResponse,
      status: "completed",
      claims: [
        {
          ...claimResult,
          evidence_based: {
            status: "completed",
            verdict: "Unable to Verify",
            reason_code: "inconclusive",
            explanation: "This test passage does not resolve the claim.",
            passages: [
              {
                evidence_id: "fixture-1",
                passage_text:
                  "A controlled passage used only to test rendering.",
                source_title: "Fixture document",
                publisher: null,
                original_url: "https://example.com/source",
                publication_date: null,
                retrieval_date: "2026-01-01T00:00:00Z",
                relationship: "inconclusive",
                bm25_score: 1,
                nli_scores: {
                  entailment: 0.2,
                  contradiction: 0.1,
                  neutral: 0.7,
                },
              },
            ],
          },
        },
      ],
    };
    render(
      <EvidenceScreen
        response={response}
        back={vi.fn()}
        selectClaim={vi.fn()}
      />,
    );
    expect(screen.getByText("Fixture document")).toBeVisible();
    expect(screen.getByText("inconclusive")).toBeVisible();
    expect(screen.getAllByText("Unavailable")).toHaveLength(2);
    const link = screen.getByRole("link");
    expect(link).toHaveAttribute("href", "https://example.com/source");
    expect(link).toHaveAttribute("rel", "noopener noreferrer");
    expect(
      screen.getByText(/not calibrated probabilities of factual truth/),
    ).toBeVisible();
  });

  it("distinguishes completed empty retrieval from technical unavailability", () => {
    const response: VerificationResponse = {
      ...unavailableResponse,
      claims: [
        {
          ...claimResult,
          evidence_based: {
            status: "completed",
            verdict: "Unable to Verify",
            reason_code: "insufficient_evidence",
            explanation: "No eligible passages.",
            passages: [],
          },
        },
      ],
    };
    render(
      <EvidenceScreen
        response={response}
        back={vi.fn()}
        selectClaim={vi.fn()}
      />,
    );
    expect(screen.getByText("Unable to Verify")).toBeVisible();
    expect(screen.getByText("No eligible evidence passages")).toBeVisible();
    expect(
      screen.queryByText("Evidence retrieval unavailable"),
    ).not.toBeInTheDocument();
  });

  it("renders untrusted passage text as text, not HTML", () => {
    render(
      <ResultsScreen
        response={{
          ...unavailableResponse,
          original_text: "<img src=x onerror=alert(1)>",
        }}
        back={vi.fn()}
        viewEvidence={vi.fn()}
      />,
    );
    expect(
      screen.getByText("<img src=x onerror=alert(1)>"),
    ).toBeInTheDocument();
    expect(document.querySelector("img")).toBeNull();
  });
});
