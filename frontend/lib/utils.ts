import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import { COMMISSION_PERCENTAGE, CURRENCY, CURRENCY_SYMBOL } from "@/constants/listing.constants"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}


type HourlyLineItemsInput = {
  hourlyRate: number;
  hours: number;
  seats?: number;
  currency?: string;
  commissionPercentage?: number;
};

const toMinorUnits = (amount: number) => Math.round(amount * 100);

export const hourlyLineItems = ({
  hourlyRate,
  hours,
  seats,
  currency = CURRENCY,
  commissionPercentage = COMMISSION_PERCENTAGE,
}: HourlyLineItemsInput) => {
  const unitAmount = toMinorUnits(hourlyRate);
  const lineTotalAmount = unitAmount * hours;
  const commissionAmount = Math.round(
    (lineTotalAmount * commissionPercentage) / 100
  );

  const hourItem: Record<string, unknown> = {
    code: "line-item/hour",
    quantity: hours,
    reversal: false,
    unitPrice: {
      amount: unitAmount,
      currency,
    },
    lineTotal: {
      amount: lineTotalAmount,
      currency,
    },
    includeFor: ["customer", "provider"],
  };

  if (typeof seats === "number") {
    hourItem.seats = seats;
  }

  const providercommissionItem = {
    code: "line-item/provider-commission",
    percentage: commissionPercentage,
    reversal: false,
    unitPrice: {
      amount: -lineTotalAmount,
      currency,
    },
    lineTotal: {
      amount: -commissionAmount,
      currency,
    },
    includeFor: ["provider"],
  };

  return [hourItem, providercommissionItem];
};