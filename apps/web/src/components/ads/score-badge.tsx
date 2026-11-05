import { Badge } from "@/components/ui/badge";

export function ScoreBadge({ score }: { score: number }) {
  const variant = score >= 70 ? "success" : score >= 40 ? "warning" : "neutral";
  return (
    <Badge variant={variant} size="sm" className="tabular" aria-label={`Score ${score} de 100`}>
      {score}
    </Badge>
  );
}
