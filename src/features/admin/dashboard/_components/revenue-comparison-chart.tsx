import { useRender } from "@/shared/hooks/use-render";
import type { CSSProperties } from "react";
import type { SystemDashboardRevenuePointResponse } from "@/entities/viewmodels/system-dashboard-response";
import type { SupportedLanguage } from "@/shared/lib/i18n/languages";
import { formatDate } from "@/shared/lib/i18n/formatters";
import styles from "../pages/dashboard.module.scss";

interface RevenueComparisonChartProps {
  ariaLabel: string;
  comparisonLabel: string;
  currentLabel: string;
  granularity: "day" | "month";
  language: SupportedLanguage;
  points: readonly SystemDashboardRevenuePointResponse[];
}

const barStyle = (value: number, maximum: number) =>
  ({
    "--dashboard-bar-height": `${maximum > 0 ? Math.max(2, (value / maximum) * 100) : 2}%`,
  }) as CSSProperties;

export const RevenueComparisonChart = ({
  ariaLabel,
  comparisonLabel,
  currentLabel,
  granularity,
  language,
  points,
}: RevenueComparisonChartProps) => {
  const { renderCurrency } = useRender();
  const maximum = Math.max(
    0,
    ...points.flatMap((point) => [point.revenue, point.comparisonRevenue]),
  );
  const dateOptions: Intl.DateTimeFormatOptions =
    granularity === "month"
      ? { month: "short" }
      : { day: "2-digit", month: "2-digit" };

  return (
    <figure aria-label={ariaLabel} className={styles.chartFigure}>
      <div className={styles.chartLegend}>
        <span><i className={styles.currentLegend} />{currentLabel}</span>
        <span><i className={styles.comparisonLegend} />{comparisonLabel}</span>
      </div>
      <div className={styles.chartScroller}>
        <div
          className={styles.chartPlot}
          style={{ minWidth: `${Math.max(30, points.length * 2.9)}rem` }}
        >
          {points.map((point) => {
            const label = formatDate(point.bucketStartUtc, language, dateOptions);
            const tooltip = `${label}: ${currentLabel} ${renderCurrency({ value: point.revenue, showUnit: true })}; ${comparisonLabel} ${renderCurrency({ value: point.comparisonRevenue, showUnit: true })}`;

            return (
              <div className={styles.barGroup} key={point.bucketStartUtc} title={tooltip}>
                <div className={styles.barTrack}>
                  <i className={`${styles.chartBar} ${styles.comparisonBar}`} style={barStyle(point.comparisonRevenue, maximum)} />
                  <i className={`${styles.chartBar} ${styles.currentBar}`} style={barStyle(point.revenue, maximum)} />
                </div>
                <span>{label}</span>
              </div>
            );
          })}
        </div>
      </div>
    </figure>
  );
};
