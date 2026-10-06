import { useRender } from "@/shared/hooks/use-render";
import { useEffect, useMemo, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Skeleton } from "antd";
import { Link, useSearchParams } from "react-router-dom";
import {
  enrollmentMutationOptions,
  enrollmentQueryOptions,
} from "@/entities/queries/course-module/enrollment.query";
import { paymentOrderMutationOptions, paymentOrderQueryOptions } from "@/entities/queries/payment-module/payment-order.query";
import { invalidateKeys } from "@/entities/queries/shared";
import { type EnrollmentCourseResponse } from "@/entities/viewmodels/enrollment-course-response";
import { type EnrollmentExamResponse } from "@/entities/viewmodels/enrollment-exam-response";
import { Button } from "@/shared/components/button/button";
import { ApiErrorState } from "@/shared/components/api-error-state/api-error-state";
import { Dialog } from "@/shared/components/dialog/dialog";
import { AppInput } from "@/shared/components/input/app-input";
import { getApiError } from "@/shared/api/api-error";
import { courseQueryKeys } from "@/shared/api/query-keys/course-query-keys";
import { systemQueryKeys } from "@/shared/api/query-keys/system-query-keys";
import { OrderItemType, OrderStatus } from "@/shared/constants";
import { SP_CONSTANT } from "@/shared/constants/localize";
import { useLocaleRouter } from "@/shared/hooks/use-locale-router";
import { useTranslationCustom } from "@/shared/hooks/use-translation-custom";
import {
  BookOpenIcon,
  CheckIcon,
  CloseCircleIcon,
  CreditCard01Icon,
  FileDocumentIcon,
  InfoIcon,
  ShoppingCart01Icon,
  TrashEmptyIcon,
} from "@/shared/icons";
import { formatDate } from "@/shared/lib/i18n/formatters";
import { toast } from "@/shared/ui/toast/toast-store";
import styles from "./cart.module.scss";

const courseKey = (id: number) => `course:${id}`;
const examKey = (id: number) => `exam:${id}`;

const CartPage = () => {
  const { renderCurrency } = useRender();
  const queryClient = useQueryClient();
  const { buildPath, language } = useLocaleRouter();
  const [searchParams, setSearchParams] = useSearchParams();
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.cart,
  });
  const [selectedItems, setSelectedItems] = useState<Set<string>>(new Set());
  const [voucherDraft, setVoucherDraft] = useState("");
  const [appliedVoucher, setAppliedVoucher] = useState<string | null>(null);
  const [voucherError, setVoucherError] = useState<string | null>(null);
  const [isApplyingVoucher, setIsApplyingVoucher] = useState(false);
  const [hiddenPaymentCode, setHiddenPaymentCode] = useState<string | null>(null);
  const [failedQrCode, setFailedQrCode] = useState<string | null>(null);
  const [clock, setClock] = useState(() => Date.now());
  const initializedSelection = useRef(false);
  const appliedFocus = useRef<string | null>(null);
  const handledPaidOrder = useRef<string | null>(null);

  const focusKey = searchParams.get("focus")?.trim() ?? "";
  const isValidFocus = /^(course|exam):\d+$/.test(focusKey);

  const cartQuery = useQuery(enrollmentQueryOptions.getCart());
  const cart = cartQuery.data;
  const courses = useMemo(() => cart?.courses ?? [], [cart?.courses]);
  const exams = useMemo(() => cart?.exams ?? [], [cart?.exams]);

  useEffect(() => {
    if (!cart) return;

    const available = new Set([
      ...cart.courses.map((course) => courseKey(course.courseId)),
      ...cart.exams.map((exam) => examKey(exam.examId)),
    ]);

    setSelectedItems((current) => {
      if (!initializedSelection.current) {
        initializedSelection.current = true;
        // Đến từ "Mua ngay": chỉ tick sẵn món vừa mua, bỏ tick các món cũ.
        if (isValidFocus && available.has(focusKey)) {
          appliedFocus.current = focusKey;
          return new Set([focusKey]);
        }
        return available;
      }

      // Cùng phiên cart nhưng focus đổi (bấm Mua ngay món khác rồi quay lại):
      // chuyển selection sang món mới. Tick tay của user không bị override.
      if (
        isValidFocus &&
        available.has(focusKey) &&
        appliedFocus.current !== focusKey
      ) {
        appliedFocus.current = focusKey;
        return new Set([focusKey]);
      }

      return new Set([...current].filter((key) => available.has(key)));
    });
  }, [cart, focusKey, isValidFocus]);

  const selectedCourses = useMemo(
    () => courses.filter((course) => selectedItems.has(courseKey(course.courseId))),
    [courses, selectedItems],
  );
  const selectedExams = useMemo(
    () => exams.filter((exam) => selectedItems.has(examKey(exam.examId))),
    [exams, selectedItems],
  );
  const selectedCount = selectedCourses.length + selectedExams.length;
  const selectedCourseSubtotal = selectedCourses.reduce(
    (total, course) => total + course.finalPrice,
    0,
  );
  const selectedExamSubtotal = selectedExams.reduce(
    (total, exam) => total + exam.finalPrice,
    0,
  );
  const selectedSubtotal = selectedCourseSubtotal + selectedExamSubtotal;

  const pricingParams = useMemo(
    () => ({
      voucherCode: appliedVoucher,
      courseIds: selectedCourses.map((course) => course.courseId),
      examIds: selectedExams.map((exam) => exam.examId),
    }),
    [appliedVoucher, selectedCourses, selectedExams],
  );
  const voucherPreviewQuery = useQuery({
    ...enrollmentQueryOptions.getCart(pricingParams),
    enabled: Boolean(appliedVoucher) && selectedCount > 0,
  });
  const normalizedAppliedVoucher = appliedVoucher?.toLocaleLowerCase() ?? null;
  const voucherIsValid = Boolean(
    normalizedAppliedVoucher &&
      voucherPreviewQuery.data?.voucherCode?.toLocaleLowerCase() ===
        normalizedAppliedVoucher,
  );
  const discountAmount = voucherIsValid
    ? (voucherPreviewQuery.data?.discountAmount ?? 0)
    : 0;
  const totalAmount = voucherIsValid
    ? (voucherPreviewQuery.data?.totalAfterDiscount ?? selectedSubtotal)
    : selectedSubtotal;

  const paymentCode = searchParams.get("order")?.trim() ?? "";
  const orderQuery = useQuery(paymentOrderQueryOptions.getByCode(paymentCode));
  const paymentStatusQuery = useQuery(
    paymentOrderQueryOptions.getStatus(paymentCode),
  );
  const paymentStatus = paymentStatusQuery.data?.data.orderStatus;
  const paymentIsPending =
    paymentCode.length > 0 &&
    (paymentStatus === undefined || paymentStatus === OrderStatus.Pending);
  const paymentIsTerminal =
    paymentStatus !== undefined && paymentStatus !== OrderStatus.Pending;
  const isPaymentDialogOpen =
    paymentCode.length > 0 && hiddenPaymentCode !== paymentCode;
  const qrFailed = failedQrCode === paymentCode;

  useEffect(() => {
    if (!isPaymentDialogOpen || !orderQuery.data?.expiredAt) return undefined;
    const timer = window.setInterval(() => setClock(Date.now()), 1_000);
    return () => window.clearInterval(timer);
  }, [isPaymentDialogOpen, orderQuery.data?.expiredAt]);

  useEffect(() => {
    if (
      !paymentCode ||
      paymentStatus !== OrderStatus.Paid ||
      handledPaidOrder.current === paymentCode
    ) {
      return;
    }

    handledPaidOrder.current = paymentCode;
    toast.success(t("payment.paidToast"));
    void cartQuery.refetch();
    void invalidateKeys(
      queryClient,
      courseQueryKeys.courses(),
      courseQueryKeys.exams(),
      courseQueryKeys.courseProgresses(),
      systemQueryKeys.profileDashboard(),
    );
  }, [cartQuery, paymentCode, paymentStatus, queryClient, t]);

  const createOrderMutation = useMutation(
    paymentOrderMutationOptions.create(queryClient),
  );
  const removeCartItemMutation = useMutation(
    enrollmentMutationOptions.removeCartItem(queryClient),
  );

  const toggleItem = (key: string) => {
    setSelectedItems((current) => {
      const next = new Set(current);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const toggleGroup = (keys: string[]) => {
    setSelectedItems((current) => {
      const next = new Set(current);
      const shouldSelect = keys.some((key) => !next.has(key));
      keys.forEach((key) => {
        if (shouldSelect) next.add(key);
        else next.delete(key);
      });
      return next;
    });
  };

  const applyVoucher = async () => {
    const code = voucherDraft.trim();
    if (!code) {
      setVoucherError(t("voucher.required"));
      return;
    }
    if (selectedCount === 0) {
      setVoucherError(t("voucher.selectItems"));
      return;
    }

    setIsApplyingVoucher(true);
    setVoucherError(null);
    try {
      const preview = await queryClient.fetchQuery(
        enrollmentQueryOptions.getCart({
          voucherCode: code,
          courseIds: selectedCourses.map((course) => course.courseId),
          examIds: selectedExams.map((exam) => exam.examId),
        }),
      );

      if (!preview.voucherCode) {
        setVoucherError(t("voucher.invalid"));
        return;
      }

      setAppliedVoucher(preview.voucherCode);
      setVoucherDraft(preview.voucherCode);
      toast.success(t("voucher.applied"));
    } catch (error) {
      setVoucherError(getApiError(error).message);
    } finally {
      setIsApplyingVoucher(false);
    }
  };

  const clearVoucher = () => {
    setAppliedVoucher(null);
    setVoucherDraft("");
    setVoucherError(null);
  };

  const removeCartItem = async (
    itemType: (typeof OrderItemType)[keyof typeof OrderItemType],
    itemId: number,
    title: string,
  ) => {
    if (paymentIsPending || removeCartItemMutation.isPending) return;

    try {
      await removeCartItemMutation.mutateAsync({ itemType, itemId });
      const key = itemType === OrderItemType.Course
        ? courseKey(itemId)
        : examKey(itemId);
      setSelectedItems((current) => {
        const next = new Set(current);
        next.delete(key);
        return next;
      });
      toast.success(t("items.removed", { title }));
    } catch {
      // The shared mutation error handler presents the API error to the user.
    }
  };

  const createOrder = async () => {
    if (selectedCount === 0 || totalAmount <= 0) return;

    try {
      const order = await createOrderMutation.mutateAsync({
        items: [
          ...selectedCourses.map((course) => ({
            itemType: OrderItemType.Course,
            itemId: course.courseId,
          })),
          ...selectedExams.map((exam) => ({
            itemType: OrderItemType.Exam,
            itemId: exam.examId,
          })),
        ],
        voucherCode: voucherIsValid
          ? voucherPreviewQuery.data?.voucherCode
          : null,
      });

      const nextParams = new URLSearchParams(searchParams);
      nextParams.set("order", order.paymentCode);
      setSearchParams(nextParams, { replace: true });
      setHiddenPaymentCode(null);
      toast.success(t("payment.createdToast"));
    } catch {
      // The shared mutation error handler presents the API error to the user.
    }
  };

  const removeOrderFromUrl = () => {
    const nextParams = new URLSearchParams(searchParams);
    nextParams.delete("order");
    setSearchParams(nextParams, { replace: true });
  };

  const closePaymentDialog = () => {
    if (paymentIsTerminal || orderQuery.isError) {
      removeOrderFromUrl();
      return;
    }

    setHiddenPaymentCode(paymentCode);
  };

  const remainingMilliseconds = orderQuery.data?.expiredAt
    ? Math.max(0, new Date(orderQuery.data.expiredAt).getTime() - clock)
    : 0;
  const remainingMinutes = Math.floor(remainingMilliseconds / 60_000);
  const remainingSeconds = Math.floor((remainingMilliseconds % 60_000) / 1_000);
  const remainingTime = `${String(remainingMinutes).padStart(2, "0")}:${String(
    remainingSeconds,
  ).padStart(2, "0")}`;

  const paymentStateKey =
    paymentStatus === OrderStatus.Paid
      ? "paid"
      : paymentStatus === OrderStatus.Expired
        ? "expired"
        : paymentStatus === OrderStatus.Cancelled
          ? "cancelled"
          : paymentStatus === OrderStatus.Failed
            ? "failed"
            : "pending";

  const renderCourse = (course: EnrollmentCourseResponse) => {
    const key = courseKey(course.courseId);
    return (
      <article className={styles.cartItem} key={key}>
        <label className={styles.checkboxLabel}>
          <input
            checked={selectedItems.has(key)}
            onChange={() => toggleItem(key)}
            type="checkbox"
          />
          <span className={styles.checkboxVisual}>
            <CheckIcon aria-hidden focusable={false} />
          </span>
          <span className={styles.srOnly}>
            {t("items.selectCourse", { title: course.title })}
          </span>
        </label>
        <div className={styles.thumbnail}>
          <BookOpenIcon aria-hidden focusable={false} />
          {course.thumbnailUrl && (
            <img
              alt=""
              loading="lazy"
              onError={(event) => {
                event.currentTarget.hidden = true;
              }}
              src={course.thumbnailUrl}
            />
          )}
        </div>
        <div className={styles.itemInfo}>
          <span className={styles.itemKind}>{t("items.course")}</span>
          <h2>{course.title}</h2>
          <p>
            {t("items.courseMeta", {
              count: course.totalExams,
              date: formatDate(course.enrolledAt, language),
            })}
          </p>
        </div>
        <Price
          finalPrice={course.finalPrice}
          price={course.price}
          promotionPrice={course.promotionPrice}
        />
        <button
          aria-label={
            removeCartItemMutation.isPending
              ? t("items.removing")
              : t("items.removeCourse", { title: course.title })
          }
          className={styles.removeButton}
          disabled={paymentIsPending || removeCartItemMutation.isPending}
          onClick={() =>
            void removeCartItem(
              OrderItemType.Course,
              course.courseId,
              course.title,
            )
          }
          title={
            paymentIsPending
              ? t("items.removePendingPayment")
              : removeCartItemMutation.isPending
                ? t("items.removing")
                : t("items.removeCourse", { title: course.title })
          }
          type="button"
        >
          <TrashEmptyIcon aria-hidden focusable={false} />
        </button>
      </article>
    );
  };

  const renderExam = (exam: EnrollmentExamResponse) => {
    const key = examKey(exam.examId);
    return (
      <article className={styles.cartItem} key={key}>
        <label className={styles.checkboxLabel}>
          <input
            checked={selectedItems.has(key)}
            onChange={() => toggleItem(key)}
            type="checkbox"
          />
          <span className={styles.checkboxVisual}>
            <CheckIcon aria-hidden focusable={false} />
          </span>
          <span className={styles.srOnly}>
            {t("items.selectExam", { title: exam.title })}
          </span>
        </label>
        <div className={styles.thumbnail}>
          <FileDocumentIcon aria-hidden focusable={false} />
          {exam.thumbnailUrl && (
            <img
              alt=""
              loading="lazy"
              onError={(event) => {
                event.currentTarget.hidden = true;
              }}
              src={exam.thumbnailUrl}
            />
          )}
        </div>
        <div className={styles.itemInfo}>
          <span className={`${styles.itemKind} ${styles.examKind}`}>
            {t("items.exam")}
          </span>
          <h2>{exam.title}</h2>
          <p>
            {t("items.examMeta", {
              duration: exam.durationMinutes,
              questions: exam.totalQuestions,
            })}
          </p>
        </div>
        <Price
          finalPrice={exam.finalPrice}
          price={exam.price}
          promotionPrice={exam.promotionPrice}
        />
        <button
          aria-label={
            removeCartItemMutation.isPending
              ? t("items.removing")
              : t("items.removeExam", { title: exam.title })
          }
          className={styles.removeButton}
          disabled={paymentIsPending || removeCartItemMutation.isPending}
          onClick={() =>
            void removeCartItem(OrderItemType.Exam, exam.examId, exam.title)
          }
          title={
            paymentIsPending
              ? t("items.removePendingPayment")
              : removeCartItemMutation.isPending
                ? t("items.removing")
                : t("items.removeExam", { title: exam.title })
          }
          type="button"
        >
          <TrashEmptyIcon aria-hidden focusable={false} />
        </button>
      </article>
    );
  };

  return (
    <div className={styles.page}>
      <h1>{t("title")}</h1>

      {cartQuery.isPending ? (
        <div aria-busy="true" aria-label={t("loading")} className={styles.loadingGrid}>
          <Skeleton active paragraph={{ rows: 8 }} title />
          <Skeleton active paragraph={{ rows: 6 }} title />
        </div>
      ) : cartQuery.isError ? (
        <ApiErrorState title={t("loadError")} error={cartQuery.error} isRetrying={cartQuery.isFetching} onRetry={() => void cartQuery.refetch()} />
      ) : !cart || cart.totalItems === 0 ? (
        <section className={styles.emptyState}>
          <span className={styles.emptyIcon}>
            <ShoppingCart01Icon aria-hidden focusable={false} />
            <CloseCircleIcon aria-hidden focusable={false} />
          </span>
          <h2>{t("empty.title")}</h2>
          <p>{t("empty.description")}</p>
          <Link className={styles.emptyAction} to={buildPath("/")}>
            <BookOpenIcon aria-hidden focusable={false} />
            {t("empty.action")}
          </Link>
        </section>
      ) : (
        <div className={styles.cartLayout}>
          <div className={styles.itemColumn}>
            {courses.length > 0 && (
              <CartSectionHeader
                allSelected={selectedCourses.length === courses.length}
                count={courses.length}
                icon={<BookOpenIcon aria-hidden focusable={false} />}
                onToggle={() =>
                  toggleGroup(
                    courses.map((course) => courseKey(course.courseId)),
                  )
                }
                selectAllLabel={t("sections.selectAll")}
                title={t("sections.courses")}
              >
                {courses.map(renderCourse)}
              </CartSectionHeader>
            )}
            {exams.length > 0 && (
              <CartSectionHeader
                allSelected={selectedExams.length === exams.length}
                count={exams.length}
                icon={<FileDocumentIcon aria-hidden focusable={false} />}
                onToggle={() =>
                  toggleGroup(exams.map((exam) => examKey(exam.examId)))
                }
                selectAllLabel={t("sections.selectAll")}
                title={t("sections.exams")}
                tone="exam"
              >
                {exams.map(renderExam)}
              </CartSectionHeader>
            )}
          </div>

          <aside className={styles.summary} aria-label={t("summary.label")}>
            <h2>{t("summary.title")}</h2>
            <div className={styles.summaryRows}>
              <SummaryRow
                label={t("summary.courseSubtotal", { count: selectedCourses.length })}
                value={renderCurrency({ value: selectedCourseSubtotal, showUnit: true })}
              />
              <SummaryRow
                label={t("summary.examSubtotal", { count: selectedExams.length })}
                value={renderCurrency({ value: selectedExamSubtotal, showUnit: true })}
              />
              <SummaryRow
                discount
                label={t("summary.discount")}
                value={`-${renderCurrency({ value: discountAmount, showUnit: true })}`}
              />
              <SummaryRow
                total
                label={t("summary.total")}
                value={renderCurrency({ value: totalAmount, showUnit: true })}
              />
            </div>

            <form
              className={styles.voucherForm}
              onSubmit={(event) => {
                event.preventDefault();
                void applyVoucher();
              }}
            >
              <AppInput
                aria-label={t("voucher.label")}
                disabled={
                  Boolean(appliedVoucher) ||
                  isApplyingVoucher ||
                  createOrderMutation.isPending
                }
                onChange={(event) => {
                  setVoucherDraft(event.target.value);
                  setVoucherError(null);
                }}
                placeholder={t("voucher.placeholder")}
                value={voucherDraft}
              />
              {appliedVoucher ? (
                <Button onClick={clearVoucher} type="text">
                  {t("voucher.remove")}
                </Button>
              ) : (
                <Button
                  disabled={isApplyingVoucher}
                  htmlType="submit"
                  type="text"
                >
                  {isApplyingVoucher ? t("voucher.applying") : t("voucher.apply")}
                </Button>
              )}
            </form>
            {(voucherError || voucherPreviewQuery.isError) && (
              <p className={styles.voucherError} role="alert">
                {voucherError ?? t("voucher.previewError")}
              </p>
            )}
            {appliedVoucher && voucherPreviewQuery.isFetching && (
              <p className={styles.voucherStatus}>{t("voucher.recalculating")}</p>
            )}

            {paymentIsPending && !isPaymentDialogOpen ? (
              <Button
                appearance="primary"
                className={styles.checkoutButton}
                icon={<CreditCard01Icon aria-hidden focusable={false} />}
                onClick={() => setHiddenPaymentCode(null)}
              >
                {t("payment.reopen")}
              </Button>
            ) : (
              <Button
                appearance="primary"
                className={styles.checkoutButton}
                disabled={
                  selectedCount === 0 ||
                  totalAmount <= 0 ||
                  createOrderMutation.isPending ||
                  paymentIsPending ||
                  Boolean(appliedVoucher) &&
                    (!voucherIsValid || voucherPreviewQuery.isFetching)
                }
                icon={<CreditCard01Icon aria-hidden focusable={false} />}
                loading={createOrderMutation.isPending}
                onClick={() => void createOrder()}
              >
                {createOrderMutation.isPending
                  ? t("summary.creatingOrder")
                  : t("summary.checkout")}
              </Button>
            )}
            <div className={styles.summaryNote}>
              <InfoIcon aria-hidden focusable={false} />
              <p>{t("summary.note")}</p>
            </div>
          </aside>
        </div>
      )}

      <Dialog
        centered
        closable
        footer={
          orderQuery.data ? (
            paymentStatus === OrderStatus.Paid ? (
              <Button appearance="primary" href={buildPath("/profile")}>
                {t("payment.goToProfile")}
              </Button>
            ) : (
              <Button appearance="outline" onClick={closePaymentDialog}>
                {paymentIsPending ? t("payment.hide") : t("payment.close")}
              </Button>
            )
          ) : null
        }
        maskClosable={false}
        onCancel={closePaymentDialog}
        open={isPaymentDialogOpen}
        title={t(`payment.states.${paymentStateKey}.title`)}
        width={520}
      >
        {orderQuery.isPending ? (
          <Skeleton active paragraph={{ rows: 8 }} title={false} />
        ) : orderQuery.isError || !orderQuery.data ? (
          <ApiErrorState compact title={t("payment.loadError")} error={orderQuery.error} isRetrying={orderQuery.isFetching} onRetry={() => void orderQuery.refetch()} />
        ) : (
          <div className={styles.paymentDialog}>
            <p className={styles.paymentMessage} aria-live="polite">
              {t(`payment.states.${paymentStateKey}.description`)}
            </p>
            {paymentIsPending && (
              <span className={styles.paymentTimer}>
                {t("payment.expiresIn", { time: remainingTime })}
              </span>
            )}
            {paymentIsPending && orderQuery.data.qrUrl && !qrFailed ? (
              <img
                alt={t("payment.qrAlt")}
                className={styles.qrImage}
                onError={() => setFailedQrCode(paymentCode)}
                src={orderQuery.data.qrUrl}
              />
            ) : paymentIsPending ? (
              <div className={styles.manualPayment}>
                <InfoIcon aria-hidden focusable={false} />
                <span>{t("payment.manualTransfer")}</span>
              </div>
            ) : null}
            <dl className={styles.paymentDetails}>
              <div>
                <dt>{t("payment.code")}</dt>
                <dd>{orderQuery.data.paymentCode}</dd>
              </div>
              <div>
                <dt>{t("payment.bank")}</dt>
                <dd>{orderQuery.data.bankName ?? "—"}</dd>
              </div>
              <div>
                <dt>{t("payment.account")}</dt>
                <dd>{orderQuery.data.accountNumber ?? "—"}</dd>
              </div>
              <div>
                <dt>{t("payment.amount")}</dt>
                <dd>{renderCurrency({ value: orderQuery.data.totalAmount, showUnit: true })}</dd>
              </div>
            </dl>
          </div>
        )}
      </Dialog>
    </div>
  );
};

interface PriceProps {
  price: number;
  promotionPrice: number | null;
  finalPrice: number;
}

const Price = ({ price, promotionPrice, finalPrice }: PriceProps) => {
  const { renderCurrency } = useRender();
  return (
    <div className={styles.price}>
      {promotionPrice !== null && promotionPrice < price && (
        <del>{renderCurrency({ value: price, showUnit: true })}</del>
      )}
      <strong>{renderCurrency({ value: finalPrice, showUnit: true })}</strong>
    </div>
  );
};

interface CartSectionHeaderProps {
  allSelected: boolean;
  children: React.ReactNode;
  count: number;
  icon: React.ReactNode;
  onToggle: () => void;
  selectAllLabel: string;
  title: string;
  tone?: "course" | "exam";
}

const CartSectionHeader = ({
  allSelected,
  children,
  count,
  icon,
  onToggle,
  selectAllLabel,
  title,
  tone = "course",
}: CartSectionHeaderProps) => (
  <section className={styles.cartSection}>
    <header className={styles.sectionHeader}>
      <span
        className={`${styles.sectionIcon} ${tone === "exam" ? styles.examIcon : ""}`}
      >
        {icon}
      </span>
      <h2>{title}</h2>
      <span className={styles.sectionCount}>{count}</span>
      <button className={styles.selectAllButton} onClick={onToggle} type="button">
        {allSelected ? `${selectAllLabel} ✓` : selectAllLabel}
      </button>
    </header>
    <div>{children}</div>
  </section>
);

interface SummaryRowProps {
  discount?: boolean;
  label: string;
  total?: boolean;
  value: string;
}

const SummaryRow = ({ discount, label, total, value }: SummaryRowProps) => (
  <div
    className={`${styles.summaryRow} ${discount ? styles.discountRow : ""} ${
      total ? styles.totalRow : ""
    }`}
  >
    <span>{label}</span>
    <strong>{value}</strong>
  </div>
);

export default CartPage;
