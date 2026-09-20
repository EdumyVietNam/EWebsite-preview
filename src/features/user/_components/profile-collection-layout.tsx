import type { ReactNode } from "react";
import { ProfileSidebar } from "./profile-sidebar";
import styles from "./profile-collection-layout.module.scss";

interface ProfileCollectionLayoutProps {
  title: string;
  description: string;
  children: ReactNode;
}

export const ProfileCollectionLayout = ({
  title,
  description,
  children,
}: ProfileCollectionLayoutProps) => (
  <div className={styles.page}>
    <div className={styles.layout}>
      <ProfileSidebar />
      <section className={styles.main}>
        <header className={styles.heading}>
          <h1>{title}</h1>
          <p>{description}</p>
        </header>
        {children}
      </section>
    </div>
  </div>
);
