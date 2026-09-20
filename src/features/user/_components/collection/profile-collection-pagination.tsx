import { Pagination } from "antd";
import styles from "./profile-collection-pagination.module.scss";

interface ProfileCollectionPaginationProps {
  page: number;
  pageSize: number;
  total: number;
  onChange: (page: number) => void;
  label: string;
}

export const ProfileCollectionPagination = ({
  page,
  pageSize,
  total,
  onChange,
  label,
}: ProfileCollectionPaginationProps) => {
  if (total <= pageSize) return null;

  return (
    <nav aria-label={label} className={styles.pagination}>
      <Pagination
        current={page}
        onChange={onChange}
        pageSize={pageSize}
        responsive
        showSizeChanger={false}
        total={total}
      />
    </nav>
  );
};
