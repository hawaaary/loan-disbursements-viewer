import { Card } from "@/components/ui/card";
import { Calendar } from "lucide-react";

interface PaymentDayRule {
  from: number;
  to: number;
  become: number;
}

interface PaymentDayRulesProps {
  rules: PaymentDayRule[];
}

const PaymentDayRules = ({ rules }: PaymentDayRulesProps) => {
  if (!rules || rules.length === 0) {
    return <p className="text-muted-foreground">No payment day rules defined</p>;
  }

  return (
    <div className="space-y-3">
      {rules.map((rule, index) => (
        <Card key={index} className="p-4 border-l-4 border-l-primary bg-gradient-to-r from-primary/5 to-transparent">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 text-primary">
              <Calendar className="h-5 w-5" />
            </div>
            <div className="flex-1">
              <div className="flex flex-wrap items-center gap-2 text-sm">
                <span className="text-muted-foreground">If payment day is between</span>
                <span className="inline-flex items-center justify-center min-w-[32px] h-7 px-2 rounded-md bg-primary text-primary-foreground font-semibold">
                  {rule.from}
                </span>
                <span className="text-muted-foreground">and</span>
                <span className="inline-flex items-center justify-center min-w-[32px] h-7 px-2 rounded-md bg-primary text-primary-foreground font-semibold">
                  {rule.to}
                </span>
                <span className="text-muted-foreground">→ it becomes</span>
                <span className="inline-flex items-center justify-center min-w-[32px] h-7 px-2 rounded-md bg-accent text-accent-foreground font-semibold">
                  {rule.become}
                </span>
              </div>
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
};

export default PaymentDayRules;
