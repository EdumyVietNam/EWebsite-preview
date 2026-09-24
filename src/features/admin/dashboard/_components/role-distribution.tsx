import type { CSSProperties } from "react";
import type { SystemDashboardRoleResponse } from "@/entities/viewmodels/system-dashboard-response";
import type { SupportedLanguage } from "@/shared/lib/i18n/languages";
import { formatNumber } from "@/shared/lib/i18n/formatters";
import styles from "../pages/dashboard.module.scss";

interface RoleDistributionProps {
  accountsLabel: string;
  ariaLabel: string;
  language: SupportedLanguage;
  roleLabels: Record<SystemDashboardRoleResponse["role"], string>;
  roles: readonly SystemDashboardRoleResponse[];
}

const roleClassNames = {
  User: styles.roleUser,
  Instructor: styles.roleInstructor,
  Maintainer: styles.roleMaintainer,
  Admin: styles.roleAdmin,
} as const;

export const RoleDistribution = ({
  accountsLabel,
  ariaLabel,
  language,
  roleLabels,
  roles,
}: RoleDistributionProps) => {
  const byRole = Object.fromEntries(roles.map((item) => [item.role, item]));
  const orderedRoles = (["User", "Instructor", "Maintainer", "Admin"] as const)
    .map((role) => byRole[role])
    .filter((item): item is SystemDashboardRoleResponse => Boolean(item));
  const total = orderedRoles.reduce((sum, item) => sum + item.count, 0);
  let cursor = 0;
  const segments = orderedRoles.map((item) => {
    const start = cursor;
    cursor += item.percentage;
    return `var(--role-${item.role.toLowerCase()}) ${start}% ${cursor}%`;
  });

  return (
    <div className={styles.roleContent}>
      <div
        aria-label={ariaLabel}
        className={styles.donut}
        role="img"
        style={{
          background: segments.length
            ? `conic-gradient(${segments.join(", ")})`
            : "var(--dashboard-empty-ring)",
        } as CSSProperties}
      >
        <div className={styles.donutCenter}>
          <strong>{formatNumber(total, language)}</strong>
          <span>{accountsLabel}</span>
        </div>
      </div>
      <div className={styles.roleLegend}>
        {orderedRoles.map((item) => (
          <div className={styles.roleRow} key={item.role}>
            <i className={roleClassNames[item.role]} />
            <span>{roleLabels[item.role]}</span>
            <strong>{formatNumber(item.percentage, language)}%</strong>
          </div>
        ))}
      </div>
    </div>
  );
};
