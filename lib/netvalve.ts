export type CustomerDetails = {
  customerEmail: string;
  customerName: string;
  customerLastName: string;
  customerAddress: string;
  customerCity: string;
  customerState: string;
  customerZipCode: string;
  customerCountryCode: string;
  customerPhone: string;
};

export type CardDetails = {
  cardNumber: string;
  cardExpireMonth: string;
  cardExpireYear: string;
  cardSecurityCode: string;
  cardHolderName: string;
};

export type CheckoutItem = {
  productId: string;
  name: string;
  quantity: number;
  unitPrice: number;
};

export type ProcessSaleInput = {
  amount: number;
  currency: string;
  orderDesc: string;
  customerDetails: CustomerDetails;
  cardDetails: CardDetails;
};

export type ProcessSaleResult = {
  transactionId: number;
  responseCode: string;
  responseMessage: string;
  responseCodeType: string;
  authCode?: string;
  bankTransactionId?: string;
  cardNumber?: string;
  cardType?: string;
};

type NetvalveConfig = {
  apiKey: string;
  clientId: string;
  paymentApiUrl: string;
  siteId?: string;
  netvalveMidId?: string;
};

function getConfig(): NetvalveConfig {
  const apiKey = process.env.NETVALVE_API_KEY;
  const clientId = process.env.NETVALVE_CLIENT_ID;

  if (!apiKey || !clientId) {
    throw new Error(
      "Missing NETVALVE_API_KEY or NETVALVE_CLIENT_ID environment variables.",
    );
  }

  return {
    apiKey,
    clientId,
    siteId: process.env.NETVALVE_SITE_ID || undefined,
    netvalveMidId: process.env.NETVALVE_NETVALVE_MID_ID || undefined,
    paymentApiUrl:
      process.env.NETVALVE_PAYMENT_API_URL ??
      "https://payment-api.uat.sandbox-netvalve.com",
  };
}

function maskCardNumber(cardNumber: string): string {
  const digits = cardNumber.replace(/\s/g, "");
  if (digits.length <= 4) {
    return "****";
  }
  return `${"*".repeat(Math.max(0, digits.length - 4))}${digits.slice(-4)}`;
}

function logSaleRequest(url: string, body: Record<string, unknown>) {
  const safeBody = {
    ...body,
    cardNumber: maskCardNumber(String(body.cardNumber ?? "")),
    cardSecurityCode: "[redacted]",
  };

  console.log("[netvalve] POST", url, JSON.stringify(safeBody, null, 2));
}

function logSaleResponse(status: number, payload: unknown) {
  console.log("[netvalve] response", status, JSON.stringify(payload, null, 2));
}

export async function processSale(
  input: ProcessSaleInput,
): Promise<ProcessSaleResult> {
  const config = getConfig();

  const body: Record<string, unknown> = {
    amount: Number(input.amount.toFixed(2)),
    currency: input.currency,
    orderDesc: input.orderDesc,
    cardNumber: input.cardDetails.cardNumber.replace(/\s/g, ""),
    cardExpireMonth: input.cardDetails.cardExpireMonth,
    cardExpireYear: input.cardDetails.cardExpireYear,
    cardSecurityCode: input.cardDetails.cardSecurityCode,
    cardHolderName: input.cardDetails.cardHolderName,
    customerFirstName: input.customerDetails.customerName,
    customerLastName: input.customerDetails.customerLastName,
    customerEmail: input.customerDetails.customerEmail,
  };

  if (config.siteId) {
    body.siteId = config.siteId;
  }
  if (config.netvalveMidId) {
    body.netvalveMidId = config.netvalveMidId;
  }

  const saleUrl = `${config.paymentApiUrl}/sale`;
  logSaleRequest(saleUrl, body);

  const response = await fetch(saleUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "netvalve-api-key": config.apiKey,
      "netvalve-client-id": config.clientId,
    },
    body: JSON.stringify(body),
  });

  const payload = (await response.json()) as {
    transactionID?: number;
    responseCode?: string;
    responseMessage?: string;
    responseCodeType?: string;
    authCode?: string;
    bankTransactionId?: string;
    cardNumber?: string;
    cardType?: string;
  };

  logSaleResponse(response.status, payload);

  if (!response.ok || payload.responseCodeType !== "APPROVED") {
    throw new Error(
      payload.responseMessage ??
        `Netvalve sale failed (${response.status}).`,
    );
  }

  if (!payload.transactionID || !payload.responseCode || !payload.responseMessage || !payload.responseCodeType) {
    throw new Error("Netvalve returned an incomplete sale response.");
  }

  return {
    transactionId: payload.transactionID,
    responseCode: payload.responseCode,
    responseMessage: payload.responseMessage,
    responseCodeType: payload.responseCodeType,
    authCode: payload.authCode,
    bankTransactionId: payload.bankTransactionId,
    cardNumber: payload.cardNumber,
    cardType: payload.cardType,
  };
}
