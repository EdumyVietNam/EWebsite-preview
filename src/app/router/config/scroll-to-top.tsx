import { useEffect, type FC } from "react";
import { useLocation } from "react-router-dom";

/**
 * Đưa cửa sổ về đầu trang mỗi khi pathname đổi (chuyển trang).
 * Chỉ theo dõi pathname để không nhảy scroll khi trang chỉ đổi query,
 * ví dụ dialog thanh toán của Cart dùng `?order=`.
 */
export const ScrollToTop: FC = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [pathname]);

  return null;
};
