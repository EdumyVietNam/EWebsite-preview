import type { Key, ReactNode } from "react";
import type { RenderCurrencyBody } from "@/shared/types/render";

type MetricCardTone =
  | "default"
  | "success"
  | "info"
  | "danger"
  | "violet"
  | "warning";
type MetricCardValueFormat = "auto" | "currency" | "none";

type MetricCardItem = {
  key: Key;
  title: ReactNode;
  value: ReactNode;
  tooltip?: ReactNode;
  description?: ReactNode;
  icon?: ReactNode;
  currencyProps?: Omit<RenderCurrencyBody, "value">;
  valueFormat?: MetricCardValueFormat;
  tone?: MetricCardTone;
};

type MetricCardProps = {
  items: readonly MetricCardItem[];
  columns?: number;
  gap?: number;
  minItemWidth?: number;
  wrap?: boolean;
};

export type {
  MetricCardItem,
  MetricCardProps,
  MetricCardTone,
  MetricCardValueFormat,
};
