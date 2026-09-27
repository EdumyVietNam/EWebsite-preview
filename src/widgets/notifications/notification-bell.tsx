import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { HubConnectionBuilder, HubConnectionState } from "@microsoft/signalr";
import { Popover } from "antd";
import type { UserNotificationResponse } from "@/entities/viewmodels/user-notification-response";
import {
  userNotificationMutationOptions,
  userNotificationQueryOptions,
} from "@/entities/queries/system-module/user-notification.query";
import { systemQueryKeys } from "@/shared/api/query-keys/system-query-keys";
import { appConfig } from "@/shared/config";
import { Button } from "@/shared/components/button/button";
import { useLocaleRouter } from "@/shared/hooks/use-locale-router";
import { useTranslationCustom } from "@/shared/hooks/use-translation-custom";
import { BellIcon } from "@/shared/icons";
import { getAccessToken, useAuthStore } from "@/shared/stores/auth";
import { SP_CONSTANT } from "@/shared/constants/localize";
import styles from "./notification-bell.module.scss";

const PAGE_SIZE = 10;

const readTemplateData = (value: string | null): Record<string, string> => {
  if (!value) return {};
  try {
    const parsed: unknown = JSON.parse(value);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed))
      return {};
    return Object.fromEntries(
      Object.entries(parsed).filter((entry): entry is [string, string] =>
        typeof entry[1] === "string",
      ),
    );
  } catch {
    return {};
  }
};

/** Notification menu shared by user, instructor and administrator layouts. */
export const NotificationBell = () => {
  const [open, setOpen] = useState(false);
  const [page, setPage] = useState(1);
  const queryClient = useQueryClient();
  const accessToken = useAuthStore((state) => state.accessToken);
  const isAuthenticated = useAuthStore(
    (state) => state.sessionStatus === "authenticated",
  );
  const { buildPath, language, navigate } = useLocaleRouter();
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.layouts,
  });
  const count = useQuery({
    ...userNotificationQueryOptions.unreadCount(),
    enabled: isAuthenticated,
  });
  const list = useQuery({
    ...userNotificationQueryOptions.pagination({
      pageNumber: page,
      pageSize: PAGE_SIZE,
    }),
    enabled: isAuthenticated && open,
  });
  const markRead = useMutation(userNotificationMutationOptions.markAsRead(queryClient));
  const markAllRead = useMutation(
    userNotificationMutationOptions.markAllAsRead(queryClient),
  );

  useEffect(() => {
    if (!isAuthenticated || !accessToken) return;
    const connection = new HubConnectionBuilder()
      .withUrl(`${appConfig.api.system}/hubs/notification`, {
        accessTokenFactory: () => getAccessToken() ?? "",
      })
      .withAutomaticReconnect()
      .build();
    let disposed = false;
    let retryTimer: ReturnType<typeof setTimeout> | undefined;
    const refresh = () => {
      void queryClient.invalidateQueries({
        queryKey: systemQueryKeys.notifications(),
      });
    };
    const start = async () => {
      if (disposed || connection.state !== HubConnectionState.Disconnected)
        return;
      try {
        await connection.start();
        refresh();
      } catch {
        if (!disposed) retryTimer = setTimeout(() => void start(), 5000);
      }
    };
    connection.on("NotificationReceived", refresh);
    connection.onreconnected(refresh);
    void start();
    return () => {
      disposed = true;
      if (retryTimer) clearTimeout(retryTimer);
      connection.off("NotificationReceived", refresh);
      void connection.stop();
    };
  }, [accessToken, isAuthenticated, queryClient]);

  const textFor = (item: UserNotificationResponse) => {
    if (!item.templateData) return item.content;
    const data = readTemplateData(item.templateData);
    const actorName = data.actorName ?? "";
    const itemTitle = data.itemTitle ?? "";
    switch (item.typeCode) {
      case "COURSE_ENROLLED":
        return t("notifications.courseEnrolled", { actorName, itemTitle });
      case "EXAM_ENROLLED":
        return t("notifications.examEnrolled", { actorName, itemTitle });
      case "PAYMENT_SUCCESS":
        return t("notifications.paymentSuccess", { orderCode: data.orderCode ?? "" });
      case "CHAT_MESSAGE_RECEIVED":
        return t("notifications.chatMessage", { actorName });
      case "COMMENT_REPLY":
        return t("notifications.commentReply", { actorName, itemTitle });
      case "INSTRUCTOR_APPLICATION_APPROVED":
        return t("notifications.applicationApproved");
      case "INSTRUCTOR_APPLICATION_REJECTED":
        return t("notifications.applicationRejected");
      case "INSTRUCTOR_COURSE_APPROVED":
        return t("notifications.courseApproved", { itemTitle });
      case "INSTRUCTOR_COURSE_REJECTED":
        return t("notifications.courseRejected", { itemTitle });
      case "INSTRUCTOR_EXAM_APPROVED":
        return t("notifications.examApproved", { itemTitle });
      case "INSTRUCTOR_EXAM_REJECTED":
        return t("notifications.examRejected", { itemTitle });
      default:
        return item.content;
    }
  };

  const selectNotification = (item: UserNotificationResponse) => {
    if (!item.isRead) markRead.mutate({ notificationIds: [item.notificationId] });
    setOpen(false);
    if (item.actionUrl?.startsWith("/") && !item.actionUrl.startsWith("//"))
      navigate(buildPath(item.actionUrl));
  };
  const records = list.data?.records ?? [];
  const total = list.data?.totalRecords ?? 0;
  const content = (
    <div className={styles.menu}>
      <div className={styles.header}>
        <h2>{t("notifications.title")}</h2>
        <Button
          type="link"
          size="small"
          disabled={count.data === 0 || markAllRead.isPending}
          loading={markAllRead.isPending}
          onClick={() => markAllRead.mutate()}
        >
          {t("notifications.markAllRead")}
        </Button>
      </div>
      {markAllRead.isError && (
        <p className={styles.actionError} role="alert">
          {t("notifications.markAllReadError")}
        </p>
      )}
      {list.isPending ? (
        <p role="status">{t("notifications.loading")}</p>
      ) : list.isError ? (
        <div>
          <p role="alert">{t("notifications.error")}</p>
          <Button onClick={() => void list.refetch()}>
            {t("notifications.retry")}
          </Button>
        </div>
      ) : records.length === 0 ? (
        <p>{t("notifications.empty")}</p>
      ) : (
        <>
          <ul className={styles.list}>
            {records.map((item) => (
              <li key={item.notificationId}>
                <button
                  className={item.isRead ? styles.item : `${styles.item} ${styles.unread}`}
                  onClick={() => selectNotification(item)}
                  type="button"
                >
                  <span className={styles.message}>{textFor(item)}</span>
                  <time dateTime={item.createdAt}>
                    {new Intl.DateTimeFormat(language, {
                      dateStyle: "short",
                      timeStyle: "short",
                    }).format(new Date(item.createdAt))}
                  </time>
                </button>
              </li>
            ))}
          </ul>
          {total > PAGE_SIZE && (
            <div className={styles.pagination}>
              <Button disabled={page === 1} onClick={() => setPage(page - 1)}>
                {t("notifications.previous")}
              </Button>
              <span>{page} / {Math.ceil(total / PAGE_SIZE)}</span>
              <Button
                disabled={page * PAGE_SIZE >= total}
                onClick={() => setPage(page + 1)}
              >
                {t("notifications.next")}
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );

  if (!isAuthenticated) return null;
  return (
    <Popover
      content={content}
      onOpenChange={setOpen}
      open={open}
      placement="bottomRight"
      trigger="click"
    >
      <Button
        appearance="icon"
        aria-expanded={open}
        aria-label={t("notifications.title")}
        badgeCount={count.data}
        icon={<BellIcon aria-hidden focusable={false} />}
      />
    </Popover>
  );
};
