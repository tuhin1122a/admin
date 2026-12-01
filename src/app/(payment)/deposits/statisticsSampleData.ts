export interface SampleDeposit {
  id: string;
  trackingId: string;
  userId: string;
  amount: number;
  paymentGateway: string;
  timestamp: string;
  status: "pending" | "approved" | "rejected";
  userEmail: string;
  userName: string;
  userPhone: string;
  notes: string;
  paymentMethod: string;
  accountDetails: string;
}

export const sampleDeposits: SampleDeposit[] = [
  {
    id: "TRX-78945612",
    trackingId: "PAY-123456",
    userId: "USER-7890",
    amount: 250.0,
    paymentGateway: "PayPal",
    timestamp: "2025-05-19 14:30:22",
    status: "pending",
    userEmail: "john.doe@example.com",
    userName: "John Doe",
    userPhone: "+1 (555) 123-4567",
    notes: "First deposit",
    paymentMethod: "Credit Card",
    accountDetails: "XXXX-XXXX-XXXX-4567",
  },
  {
    id: "TRX-78945613",
    trackingId: "PAY-123457",
    userId: "USER-7891",
    amount: 500.0,
    paymentGateway: "Stripe",
    timestamp: "2025-05-19 13:15:45",
    status: "pending",
    userEmail: "jane.smith@example.com",
    userName: "Jane Smith",
    userPhone: "+1 (555) 987-6543",
    notes: "VIP customer",
    paymentMethod: "Debit Card",
    accountDetails: "XXXX-XXXX-XXXX-9876",
  },
  {
    id: "TRX-78945614",
    trackingId: "PAY-123458",
    userId: "USER-7892",
    amount: 100.0,
    paymentGateway: "Skrill",
    timestamp: "2025-05-19 12:05:33",
    status: "approved",
    userEmail: "robert.johnson@example.com",
    userName: "Robert Johnson",
    userPhone: "+1 (555) 456-7890",
    notes: "Regular customer",
    paymentMethod: "E-Wallet",
    accountDetails: "robert.j@skrill.com",
  },
  {
    id: "TRX-78945615",
    trackingId: "PAY-123459",
    userId: "USER-7893",
    amount: 750.0,
    paymentGateway: "Neteller",
    timestamp: "2025-05-19 10:45:18",
    status: "rejected",
    userEmail: "emily.wilson@example.com",
    userName: "Emily Wilson",
    userPhone: "+1 (555) 789-0123",
    notes: "Payment verification failed",
    paymentMethod: "E-Wallet",
    accountDetails: "emily.w@neteller.com",
  },
  {
    id: "TRX-78945616",
    trackingId: "PAY-123460",
    userId: "USER-7894",
    amount: 300.0,
    paymentGateway: "Bitcoin",
    timestamp: "2025-05-19 09:30:55",
    status: "pending",
    userEmail: "michael.brown@example.com",
    userName: "Michael Brown",
    userPhone: "+1 (555) 234-5678",
    notes: "Crypto deposit",
    paymentMethod: "Cryptocurrency",
    accountDetails: "3FZbgi29cpjq2GjdwV8eyHuJJnkLtktZc5",
  },
  {
    id: "TRX-78945617",
    trackingId: "PAY-123461",
    userId: "USER-7895",
    amount: 450.0,
    paymentGateway: "Visa",
    timestamp: "2025-05-18 16:20:10",
    status: "approved",
    userEmail: "sarah.davis@example.com",
    userName: "Sarah Davis",
    userPhone: "+1 (555) 345-6789",
    notes: "Premium account",
    paymentMethod: "Credit Card",
    accountDetails: "XXXX-XXXX-XXXX-1234",
  },
  {
    id: "TRX-78945618",
    trackingId: "PAY-123462",
    userId: "USER-7896",
    amount: 200.0,
    paymentGateway: "MasterCard",
    timestamp: "2025-05-18 15:10:42",
    status: "rejected",
    userEmail: "david.miller@example.com",
    userName: "David Miller",
    userPhone: "+1 (555) 456-7890",
    notes: "Insufficient funds",
    paymentMethod: "Credit Card",
    accountDetails: "XXXX-XXXX-XXXX-5678",
  },
];
