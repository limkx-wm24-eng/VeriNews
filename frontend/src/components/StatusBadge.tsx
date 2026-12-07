import { CircleCheck, CircleHelp, CircleX, MinusCircle } from "lucide-react";

export function StatusBadge({ label }: { label: string }) {
  const kind =
    label === "TRUE"
      ? "true"
      : label === "FALSE"
        ? "false"
        : label === "Unable to Verify"
          ? "uncertain"
          : "unavailable";
  const Icon =
    kind === "true"
      ? CircleCheck
      : kind === "false"
        ? CircleX
        : kind === "uncertain"
          ? CircleHelp
          : MinusCircle;
  return (
    <span className={`status-badge ${kind}`}>
      <Icon size={14} aria-hidden="true" />
      {label}
    </span>
  );
}
