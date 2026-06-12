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

export type RecurringSchedule = {
  subscriptionName: string;
  recurringPeriod: number;
  startDate: string;
  endDate?: string | null;
  recurringAmount: number;
};

export type ProcessSaleInput = {
  amount: number;
  currency: string;
  orderDesc: string;
  customerDetails: CustomerDetails;
  cardDetails: CardDetails;
  clientOrderId?: number | string;
  customerIp?: string;
  recurringSchedule?: RecurringSchedule;
};

export type ProcessSaleResult = {
  transactionId: number;
  responseCode: string;
  responseMessage: string;
  responseCodeType: string;
  transactionType?: string;
  authCode?: string;
  bankTransactionId?: string;
  cardNumber?: string;
  cardType?: string;
  subscriptionId?: number;
  subscriptionStatus?: string;
  paymentToken?: string;
};

export type ProcessRebillInput = {
  transactionId: number;
  amount: number;
  currency: string;
  orderDesc: string;
};

export type ProcessRebillResult = ProcessSaleResult;

type NetvalveConfig = {
  apiKey: string;
  clientId: string;
  paymentApiUrl: string;
  siteId?: string;
  midId?: number;
  netvalveMidId?: string;
};

type NetvalveHeaders = {
  "Content-Type": "application/json";
  "netvalve-api-key": string;
  "netvalve-client-id": string;
};

type NetvalveTransactionPayload = {
  transactionID?: number;
  responseCode?: string;
  responseMessage?: string;
  responseCodeType?: string;
  transactionType?: string;
  authCode?: string;
  bankTransactionId?: string;
  cardNumber?: string;
  cardType?: string;
  subscriptionId?: number;
  subscriptionStatus?: string;
  paymentToken?: string;
};

function getConfig(): NetvalveConfig {
  const apiKey = process.env.NETVALVE_API_KEY;
  const clientId = process.env.NETVALVE_CLIENT_ID;

  if (!apiKey || !clientId) {
    throw new Error(
      "Missing NETVALVE_API_KEY or NETVALVE_CLIENT_ID environment variables.",
    );
  }

  const midIdRaw = process.env.NETVALVE_MID_ID;
  const midId =
    midIdRaw && !Number.isNaN(Number(midIdRaw)) ? Number(midIdRaw) : undefined;

  return {
    apiKey,
    clientId,
    siteId: process.env.NETVALVE_SITE_ID || undefined,
    midId,
    netvalveMidId: process.env.NETVALVE_NETVALVE_MID_ID || undefined,
    paymentApiUrl:
      process.env.NETVALVE_PAYMENT_API_URL ??
      "https://payment-api.uat.sandbox-netvalve.com",
  };
}

function getHeaders(config: NetvalveConfig): NetvalveHeaders {
  return {
    "Content-Type": "application/json",
    "netvalve-api-key": config.apiKey,
    "netvalve-client-id": config.clientId,
  };
}

function maskCardNumber(cardNumber: string): string {
  const digits = cardNumber.replace(/\s/g, "");
  if (digits.length <= 4) {
    return "****";
  }
  return `${"*".repeat(Math.max(0, digits.length - 4))}${digits.slice(-4)}`;
}

function logRequest(label: string, url: string, body?: Record<string, unknown>) {
  if (!body) {
    console.log(`[netvalve] ${label}`, url);
    return;
  }

  const safeBody = {
    ...body,
    cardNumber: body.cardNumber
      ? maskCardNumber(String(body.cardNumber))
      : undefined,
    cardSecurityCode: body.cardSecurityCode ? "[redacted]" : undefined,
  };

  console.log(`[netvalve] ${label}`, url, JSON.stringify(safeBody, null, 2));
}

function logResponse(status: number, payload: unknown) {
  console.log("[netvalve] response", status, JSON.stringify(payload, null, 2));
}

function appendRoutingFields(
  body: Record<string, unknown>,
  config: NetvalveConfig,
) {
  if (config.siteId) {
    body.siteId = config.siteId;
  }
  if (config.midId != null) {
    body.midId = config.midId;
  }
  if (config.netvalveMidId) {
    body.netvalveMidId = config.netvalveMidId;
  }
}

function appendCustomerFields(
  body: Record<string, unknown>,
  customerDetails: CustomerDetails,
) {
  body.customerName = customerDetails.customerName;
  body.customerLastName = customerDetails.customerLastName;
  body.customerEmail = customerDetails.customerEmail;
  body.customerPhone = customerDetails.customerPhone;
  body.customerAddress = customerDetails.customerAddress;
  body.customerCity = customerDetails.customerCity;
  body.customerState = customerDetails.customerState;
  body.customerZipCode = customerDetails.customerZipCode;
  body.customerCountryCode = customerDetails.customerCountryCode;
}

export function formatNetvalveDate(date: Date): string {
  const pad = (value: number) => String(value).padStart(2, "0");

  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}

export function buildRecurringSchedule(input: {
  subscriptionName: string;
  recurringPeriodDays: number;
  recurringAmount: number;
}): RecurringSchedule {
  const startDate = new Date();
  startDate.setDate(startDate.getDate() + input.recurringPeriodDays);

  return {
    subscriptionName: input.subscriptionName,
    recurringPeriod: input.recurringPeriodDays,
    startDate: formatNetvalveDate(startDate),
    endDate: null,
    recurringAmount: Number(input.recurringAmount.toFixed(2)),
  };
}

function parseTransactionPayload(
  payload: NetvalveTransactionPayload,
): ProcessSaleResult {
  if (
    !payload.transactionID ||
    !payload.responseCode ||
    !payload.responseMessage ||
    !payload.responseCodeType
  ) {
    throw new Error("Netvalve returned an incomplete transaction response.");
  }

  return {
    transactionId: payload.transactionID,
    responseCode: payload.responseCode,
    responseMessage: payload.responseMessage,
    responseCodeType: payload.responseCodeType,
    transactionType: payload.transactionType,
    authCode: payload.authCode,
    bankTransactionId: payload.bankTransactionId,
    cardNumber: payload.cardNumber,
    cardType: payload.cardType,
    subscriptionId: payload.subscriptionId,
    subscriptionStatus: payload.subscriptionStatus,
    paymentToken: payload.paymentToken,
  };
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
  };

  appendCustomerFields(body, input.customerDetails);
  appendRoutingFields(body, config);

  if (input.clientOrderId != null) {
    body.clientOrderId = input.clientOrderId;
  }
  if (input.customerIp) {
    body.customerIp = input.customerIp;
  }
  if (input.recurringSchedule) {
    body.recurringSchedule = input.recurringSchedule;
    body.additionalData = {
      requestTransactionType: "ECOMMERCE",
      recurringScheduleType: "CIT_COF",
      recurrenceMode: "Initial",
    };
  }

  const saleUrl = `${config.paymentApiUrl}/sale`;
  logRequest("POST", saleUrl, body);

  const response = await fetch(saleUrl, {
    method: "POST",
    headers: getHeaders(config),
    body: JSON.stringify(body),
  });

  const payload = (await response.json()) as NetvalveTransactionPayload;
  logResponse(response.status, payload);

  if (!response.ok || payload.responseCodeType !== "APPROVED") {
    throw new Error(
      payload.responseMessage ??
        `Netvalve sale failed (${response.status}).`,
    );
  }

  return parseTransactionPayload(payload);
}

export async function processRebill(
  input: ProcessRebillInput,
): Promise<ProcessRebillResult> {
  const config = getConfig();

  const body: Record<string, unknown> = {
    transactionId: input.transactionId,
    amount: Number(input.amount.toFixed(2)),
    currency: input.currency,
    orderDesc: input.orderDesc,
  };

  appendRoutingFields(body, config);

  const rebillUrl = `${config.paymentApiUrl}/rebill`;
  logRequest("POST", rebillUrl, body);

  const response = await fetch(rebillUrl, {
    method: "POST",
    headers: getHeaders(config),
    body: JSON.stringify(body),
  });

  const payload = (await response.json()) as NetvalveTransactionPayload;
  logResponse(response.status, payload);

  if (!response.ok || payload.responseCodeType !== "APPROVED") {
    throw new Error(
      payload.responseMessage ??
        `Netvalve rebill failed (${response.status}).`,
    );
  }

  return parseTransactionPayload(payload);
}
