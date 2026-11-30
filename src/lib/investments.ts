import { z } from "zod";
export const investmentSchema = z.object({ principal: z.number().min(0).max(1e9), contribution: z.number().min(0).max(1e7), months: z.number().int().min(1).max(600), annualRate: z.number().min(-99).max(1000), taxPercent: z.number().min(0).max(100), fees: z.number().min(0).max(1e9) });
export type InvestmentInput = z.infer<typeof investmentSchema>;
export function simulateInvestment(raw: InvestmentInput) {
  const input = investmentSchema.parse(raw); const monthlyRate = (1 + input.annualRate / 100) ** (1 / 12) - 1;
  let balance = input.principal; const points = [{ month: 0, balance, invested: balance }];
  for (let month = 1; month <= input.months; month++) { balance = balance * (1 + monthlyRate) + input.contribution; points.push({ month, balance, invested: input.principal + input.contribution * month }); }
  const invested = input.principal + input.contribution * input.months; const profit = balance - invested; const tax = Math.max(0, profit) * input.taxPercent / 100;
  return { invested, gross: balance, profit, tax, net: balance - tax - input.fees, points };
}
export function effectiveRate(mode: string, rate: number, benchmark: number) {
  return mode === "cdi" ? benchmark * rate / 100 : mode === "ipca" ? ((1 + benchmark / 100) * (1 + rate / 100) - 1) * 100 : rate;
}