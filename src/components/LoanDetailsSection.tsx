import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ReactNode } from "react";

interface DetailItemProps {
  label: string;
  value: ReactNode;
  labelAr?: string;
}

const DetailItem = ({ label, value, labelAr }: DetailItemProps) => (
  <div className="flex flex-col space-y-1 py-3 border-b border-border last:border-0">
    <div className="flex justify-between items-start gap-4">
      <span className="text-sm font-medium text-muted-foreground">{label}</span>
      {labelAr && <span className="text-sm font-medium text-muted-foreground" dir="rtl">{labelAr}</span>}
    </div>
    <div className="text-base font-semibold text-foreground">{value}</div>
  </div>
);

interface LoanDetailsSectionProps {
  title: string;
  children: ReactNode;
  icon?: ReactNode;
}

const LoanDetailsSection = ({ title, children, icon }: LoanDetailsSectionProps) => (
  <Card className="shadow-sm hover:shadow-md transition-shadow">
    <CardHeader className="pb-3">
      <CardTitle className="flex items-center gap-2 text-lg">
        {icon}
        {title}
      </CardTitle>
    </CardHeader>
    <CardContent>{children}</CardContent>
  </Card>
);

export { LoanDetailsSection, DetailItem };
