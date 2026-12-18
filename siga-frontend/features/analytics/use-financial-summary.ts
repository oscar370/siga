import { getCurrentMonthRange, toAppTimeZoneRange } from "@/lib/dates";
import { useState } from "react";
import { DateRange } from "react-day-picker";

export function useFinancialSummary() {
  const [date, setDate] = useState<DateRange>(() => getCurrentMonthRange());

  return {
    queryParams: toAppTimeZoneRange(date),
    date,
    setDate,
  };
}
