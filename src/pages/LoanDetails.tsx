import { Badge } from "@/components/ui/badge";
import { LoanDetailsSection, DetailItem } from "@/components/LoanDetailsSection";
import PaymentDayRules from "@/components/PaymentDayRules";
import { 
  FileText, 
  DollarSign, 
  Calendar, 
  CreditCard, 
  Settings,
  TrendingUp
} from "lucide-react";

// Mock data - replace with actual data fetching
const loanData = {
  id: 82,
  loanId: 162,
  nationalId: "29605050100594",
  disbursementCode: "91d935ea-bf27-4531-a30f-8b4e94b0eca5",
  disbursementAmount: 10000000,
  tenor: 12,
  interestRate: 0.01,
  transactionId: "12,423,675,654,321",
  disbursementDate: "2025-11-05",
  paymentDate: "2025-12-25",
  status: "Standard",
  program: {
    code: "a9c4540c-523d-45e1-914d-207dc284f87a",
    nameEn: "example for hawary",
    nameAr: "هواري تست",
    descriptionEn: "hawary test",
    descriptionAr: "هواري تست",
    mobileDescriptionEn: "hawary test",
    mobileDescriptionAr: "هواري تست",
    minAmount: 1,
    maxAmount: 10000000,
    tenorFrom: 1,
    tenorTo: 36,
    interestRateCalculation: "Fixed decreasing Annuity Rate",
    settlementFrequency: "monthly",
    paymentOption: "Equal Monthly Installments (EMI)",
    neglectVacation: "consider",
    earlyPaymentRate: 0.12,
    limitations: "general",
    reschedulingOptions: "Payment Day",
  },
  paymentDayRules: [
    {
      from: 1,
      to: 20,
      become: 25,
    },
  ],
};

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat("en-US").format(amount);
};

const formatDate = (date: string) => {
  return new Date(date).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
};

const getStatusVariant = (status: string) => {
  switch (status.toLowerCase()) {
    case "standard":
      return "success";
    case "overdue":
      return "destructive";
    case "pending":
      return "warning";
    default:
      return "default";
  }
};

const LoanDetails = () => {
  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-foreground mb-2">
              Loan Disbursement Details
            </h1>
            <p className="text-muted-foreground">
              Complete information about loan ID #{loanData.loanId}
            </p>
          </div>
          <Badge variant={getStatusVariant(loanData.status)} className="text-sm px-4 py-2 w-fit">
            {loanData.status}
          </Badge>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Disbursement Information */}
          <LoanDetailsSection 
            title="Disbursement Information" 
            icon={<FileText className="h-5 w-5 text-primary" />}
          >
            <DetailItem label="ID" value={loanData.id} />
            <DetailItem label="Loan ID" value={loanData.loanId} />
            <DetailItem label="National ID" value={loanData.nationalId} />
            <DetailItem 
              label="Disbursement Code" 
              value={<span className="font-mono text-sm break-all">{loanData.disbursementCode}</span>} 
            />
            <DetailItem label="Transaction ID" value={loanData.transactionId} />
          </LoanDetailsSection>

          {/* Financial Details */}
          <LoanDetailsSection 
            title="Financial Details" 
            icon={<DollarSign className="h-5 w-5 text-primary" />}
          >
            <DetailItem 
              label="Disbursement Amount" 
              value={<span className="text-primary">{formatCurrency(loanData.disbursementAmount)}</span>} 
            />
            <DetailItem 
              label="Tenor (months)" 
              value={loanData.tenor} 
            />
            <DetailItem 
              label="Interest Rate" 
              value={`${(loanData.interestRate * 100).toFixed(2)}%`} 
            />
          </LoanDetailsSection>

          {/* Timeline */}
          <LoanDetailsSection 
            title="Timeline" 
            icon={<Calendar className="h-5 w-5 text-primary" />}
          >
            <DetailItem 
              label="Disbursement Date" 
              value={formatDate(loanData.disbursementDate)} 
            />
            <DetailItem 
              label="Payment Date" 
              value={formatDate(loanData.paymentDate)} 
            />
          </LoanDetailsSection>

          {/* Program Information */}
          <LoanDetailsSection 
            title="Program Information" 
            icon={<CreditCard className="h-5 w-5 text-primary" />}
          >
            <DetailItem 
              label="Program Code" 
              value={<span className="font-mono text-sm break-all">{loanData.program.code}</span>} 
            />
            <DetailItem 
              label="Program Name" 
              labelAr="اسم البرنامج"
              value={
                <div className="space-y-1">
                  <div>{loanData.program.nameEn}</div>
                  <div dir="rtl" className="text-muted-foreground">{loanData.program.nameAr}</div>
                </div>
              } 
            />
            <DetailItem 
              label="Description" 
              labelAr="الوصف"
              value={
                <div className="space-y-1">
                  <div>{loanData.program.descriptionEn}</div>
                  <div dir="rtl" className="text-muted-foreground">{loanData.program.descriptionAr}</div>
                </div>
              } 
            />
          </LoanDetailsSection>
        </div>

        {/* Full Width Sections */}
        <div className="space-y-6">
          {/* Program Configuration */}
          <LoanDetailsSection 
            title="Program Configuration" 
            icon={<Settings className="h-5 w-5 text-primary" />}
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8">
              <DetailItem 
                label="Amount Range" 
                value={`${formatCurrency(loanData.program.minAmount)} - ${formatCurrency(loanData.program.maxAmount)}`} 
              />
              <DetailItem 
                label="Tenor Range" 
                value={`${loanData.program.tenorFrom} - ${loanData.program.tenorTo} months`} 
              />
              <DetailItem 
                label="Interest Rate Calculation" 
                value={loanData.program.interestRateCalculation} 
              />
              <DetailItem 
                label="Settlement Frequency" 
                value={loanData.program.settlementFrequency} 
              />
              <DetailItem 
                label="Payment Option" 
                value={loanData.program.paymentOption} 
              />
              <DetailItem 
                label="Neglect Vacation" 
                value={loanData.program.neglectVacation} 
              />
              <DetailItem 
                label="Early Payment Rate" 
                value={`${(loanData.program.earlyPaymentRate * 100).toFixed(2)}%`} 
              />
              <DetailItem 
                label="Limitations" 
                value={loanData.program.limitations} 
              />
            </div>
          </LoanDetailsSection>

          {/* Payment Day Rules */}
          <LoanDetailsSection 
            title="Payment Day Rules" 
            icon={<TrendingUp className="h-5 w-5 text-primary" />}
          >
            <PaymentDayRules rules={loanData.paymentDayRules} />
          </LoanDetailsSection>
        </div>
      </div>
    </div>
  );
};

export default LoanDetails;
