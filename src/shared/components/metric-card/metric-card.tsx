import { Card, Flex, Tooltip } from "antd";
import clsx from "clsx";
import { useCallback, useEffect, useRef, useState } from "react";

import { ChevronLeftIcon, ChevronRightIcon } from "@/shared/icons";
import { useRender } from "@/shared/hooks/use-render";

import styles from "./metric-card.module.scss";

import type { CSSProperties, ReactNode } from "react";
import type { MetricCardProps } from "./metric-card-props";

const getNativeTitle = (value: ReactNode) => {
  return typeof value === "string" || typeof value === "number"
    ? String(value)
    : undefined;
};

const getNumericValue = (value: ReactNode) => {
  if (typeof value === "number")
    return Number.isFinite(value) ? value : undefined;
  if (typeof value !== "string") return undefined;

  const normalizedValue = value.trim();
  if (!normalizedValue) return undefined;

  const numericValue = Number(normalizedValue);

  return Number.isFinite(numericValue) ? numericValue : undefined;
};

export const MetricCard = ({
  items,
  columns = 4,
  gap = 16,
  minItemWidth = 220,
  wrap = false,
}: MetricCardProps) => {
  const { renderCurrency } = useRender();
  const containerRef = useRef<HTMLDivElement>(null);
  const [canScrollRight, setCanScrollRight] = useState(false);
  const [canScrollLeft, setCanScrollLeft] = useState(false);

  const updateScrollState = useCallback(() => {
    const el = containerRef.current;
    if (!el) return;
    setCanScrollRight(el.scrollLeft < el.scrollWidth - el.clientWidth - 1);
    setCanScrollLeft(el.scrollLeft > 1);
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    updateScrollState();
    el.addEventListener("scroll", updateScrollState, { passive: true });
    window.addEventListener("resize", updateScrollState);

    const resizeObserver =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(updateScrollState)
        : undefined;
    resizeObserver?.observe(el);

    return () => {
      el.removeEventListener("scroll", updateScrollState);
      window.removeEventListener("resize", updateScrollState);
      resizeObserver?.disconnect();
    };
  }, [updateScrollState, items]);

  const scrollTo = useCallback(
    (direction: "left" | "right") => {
      const el = containerRef.current;
      if (!el) return;
      const cardWidth = el.clientWidth / columns;
      el.scrollBy({
        left: direction === "right" ? cardWidth : -cardWidth,
        behavior: "smooth",
      });
    },
    [columns],
  );

  const style = {
    "--mc-columns": columns,
    "--mc-gap": `${gap}px`,
    "--mc-min-item-width": `${minItemWidth}px`,
  } as CSSProperties;

  return (
    <div
      className={clsx(styles["mc"], wrap && styles["mc--wrap"])}
      style={style}
    >
      <div className={styles["mc__scroller"]} ref={containerRef}>
        {items.map(
          ({
            key,
            title,
            value,
            tooltip,
            description,
            icon,
            currencyProps,
            valueFormat = "auto",
            tone = "default",
          }) => {
            const numericValue = getNumericValue(value);
            const shouldRenderCurrency =
              valueFormat === "currency" ||
              (valueFormat === "auto" && typeof value === "number");
            const valueNode =
              shouldRenderCurrency && numericValue !== undefined
                ? renderCurrency({
                    showUnit: true,
                    ...currencyProps,
                    value: numericValue,
                  })
                : value;

            return (
              <Card
                key={key}
                className={clsx(styles["mc__item"], styles[`mc__tone-${tone}`])}
                styles={{ body: { padding: "8px 12px" } }}
              >
                <Flex vertical gap={4}>
                  <Flex align="center" justify="space-between">
                    <span
                      className={styles["mc__title"]}
                      title={getNativeTitle(title)}
                    >
                      {title}
                    </span>
                    {icon}
                  </Flex>
                  <Flex align="center" justify="space-between" gap={8}>
                    <div className={styles["mc__value"]}>{valueNode}</div>
                    {tooltip != null && (
                      <Tooltip title={tooltip} placement="bottom">
                        <span
                          className={styles["mc__tooltip"]}
                          tabIndex={0}
                          aria-label={getNativeTitle(tooltip)}
                        >
                          ?
                        </span>
                      </Tooltip>
                    )}
                  </Flex>
                  {description != null && (
                    <span
                      className={styles["mc__description"]}
                      title={getNativeTitle(description)}
                    >
                      {description}
                    </span>
                  )}
                </Flex>
              </Card>
            );
          },
        )}
      </div>
      <button
        type="button"
        className={clsx(
          styles["mc__arrow"],
          styles["mc__arrow--left"],
          !canScrollLeft && styles["mc__arrow--hidden"],
        )}
        onClick={() => scrollTo("left")}
        aria-label="Scroll left"
      >
        <ChevronLeftIcon className={styles["mc__arrow-icon"]} />
      </button>
      <button
        type="button"
        className={clsx(
          styles["mc__arrow"],
          styles["mc__arrow--right"],
          !canScrollRight && styles["mc__arrow--hidden"],
        )}
        onClick={() => scrollTo("right")}
        aria-label="Scroll right"
      >
        <ChevronRightIcon className={styles["mc__arrow-icon"]} />
      </button>
    </div>
  );
};
