import { useEffect, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Alert, Form, InputNumber, Progress, Spin, Tag } from "antd";
import { useParams } from "react-router-dom";
import { courseApi } from "@/entities/apis/course-module/course.api";
import { sectionApi } from "@/entities/apis/course-module/section.api";
import { jobQueryOptions } from "@/entities/queries/course-module/job.query";
import { catCourseTypeQueryOptions } from "@/entities/queries/system-module/cat-course-type.query";
import { catSubjectCategoryQueryOptions } from "@/entities/queries/system-module/cat-subject-category.query";
import { catTagQueryOptions } from "@/entities/queries/system-module/cat-tag.query";
import { getApiError } from "@/shared/api/api-error";
import { Button } from "@/shared/components/button/button";
import { Dialog } from "@/shared/components/dialog/dialog";
import { AppInput } from "@/shared/components/input/app-input";
import { AppSelect } from "@/shared/components/select/app-select";
import { BusinessStatus, GeneralStatus } from "@/shared/constants";
import { useLocaleRouter } from "@/shared/hooks/use-locale-router";
import {
  AddPlusIcon,
  ArrowLeftMDIcon,
  ChevronRightMDIcon,
  Image01Icon,
} from "@/shared/icons";
import { toast } from "@/shared/ui/toast/toast-store";
import { buildSubjectCategoryOptions } from "../lib/course-catalog-options";
import styles from "./course-builder.module.scss";

interface SectionForm {
  title: string;
  description?: string;
  order: number;
}
interface MetadataForm {
  title: string;
  description?: string;
  courseTypeId: number;
  subjectCategoryId: number;
  tagId: number;
  price: number;
  promotionPrice?: number | null;
}

const InstructorCourseBuilderPage = () => {
  const id = Number(useParams().id);
  const { buildPath, navigate } = useLocaleRouter();
  const queryClient = useQueryClient();
  const fileRef = useRef<HTMLInputElement>(null);
  const [sectionOpen, setSectionOpen] = useState(false);
  const [readinessOpen, setReadinessOpen] = useState(false);
  const [metadataOpen, setMetadataOpen] = useState(false);
  const [thumbnailJobId, setThumbnailJobId] = useState("");
  const [sectionForm] = Form.useForm<SectionForm>();
  const [metadataForm] = Form.useForm<MetadataForm>();
  const courseTypes = useQuery(catCourseTypeQueryOptions.getActive());
  const subjectCategories = useQuery(
    catSubjectCategoryQueryOptions.getActive(),
  );
  const tags = useQuery(catTagQueryOptions.getActive());
  const query = useQuery({
    queryKey: ["instructor-course", id],
    queryFn: ({ signal }) => courseApi.getInstructorById(id, { signal }),
    enabled: id > 0,
  });
  const readiness = useQuery({
    queryKey: ["course-readiness", id],
    queryFn: ({ signal }) => courseApi.getReadiness(id, { signal }),
    enabled: readinessOpen && id > 0,
  });
  const thumbnailJob = useQuery(
    jobQueryOptions.trackingProgress(thumbnailJobId),
  );
  const refresh = () =>
    queryClient.invalidateQueries({ queryKey: ["instructor-course", id] });
  const addSection = useMutation({
    mutationFn: (values: SectionForm) =>
      sectionApi.create({
        courseId: id,
        title: values.title,
        description: values.description,
        order: values.order,
      }),
    onSuccess: async () => {
      await refresh();
      setSectionOpen(false);
      sectionForm.resetFields();
      toast.success("Đã thêm chương mới.");
    },
    onError: (error) => toast.error(getApiError(error).message),
  });
  const upload = useMutation({
    mutationFn: (file: File) => courseApi.uploadThumbnail({ id, file }),
    onSuccess: (response) => {
      if (!response.jobId?.trim()) {
        toast.error("Không nhận được mã theo dõi xử lý ảnh bìa.");
        return;
      }
      setThumbnailJobId(response.jobId);
      toast.success("Ảnh bìa đã được tải lên và đang xử lý.");
    },
    onError: (error) => toast.error(getApiError(error).message),
  });
  const submit = useMutation({
    mutationFn: () => courseApi.submitForReview(id),
    onSuccess: async () => {
      await refresh();
      setReadinessOpen(false);
      toast.success("Khóa học đã được gửi tới quản trị viên.");
    },
    onError: (error) => toast.error(getApiError(error).message),
  });
  const withdraw = useMutation({
    mutationFn: () => courseApi.withdrawReview(id),
    onSuccess: async () => {
      await refresh();
      toast.success("Đã rút yêu cầu duyệt.");
    },
    onError: (error) => toast.error(getApiError(error).message),
  });
  const moveDraft = useMutation({
    mutationFn: () => courseApi.moveToDraft(id),
    onSuccess: async () => {
      await refresh();
      toast.success("Khóa học đã chuyển về bản nháp.");
    },
    onError: (error) => toast.error(getApiError(error).message),
  });
  const archive = useMutation({
    mutationFn: () => courseApi.archive(id),
    onSuccess: async () => {
      await refresh();
      toast.success("Đã lưu trữ khóa học.");
    },
    onError: (error) => toast.error(getApiError(error).message),
  });
  const updateMetadata = useMutation({
    mutationFn: (values: MetadataForm) =>
      courseApi.update({
        id,
        title:
          query.data?.businessStatus === BusinessStatus.Draft
            ? values.title
            : "",
        description:
          query.data?.businessStatus === BusinessStatus.Draft
            ? values.description
            : undefined,
        courseTypeId:
          query.data?.businessStatus === BusinessStatus.Draft
            ? values.courseTypeId
            : undefined,
        subjectCategoryId:
          query.data?.businessStatus === BusinessStatus.Draft
            ? values.subjectCategoryId
            : undefined,
        tagId:
          query.data?.businessStatus === BusinessStatus.Draft
            ? values.tagId
            : undefined,
        price: values.price,
        promotionPrice: values.promotionPrice,
      }),
    onSuccess: async () => {
      await refresh();
      setMetadataOpen(false);
      toast.success("Đã cập nhật thông tin khóa học.");
    },
    onError: (error) => toast.error(getApiError(error).message),
  });

  useEffect(() => {
    if (!thumbnailJobId) return;

    if (thumbnailJob.isError) {
      const timeout = window.setTimeout(() => {
        setThumbnailJobId("");
        toast.error(getApiError(thumbnailJob.error).message);
      }, 0);
      return () => window.clearTimeout(timeout);
    }

    const progress = thumbnailJob.data;
    if (progress?.jobId !== thumbnailJobId) return;
    if (progress.status !== "Completed" && progress.status !== "Failed") return;

    const timeout = window.setTimeout(() => {
      setThumbnailJobId("");
      if (progress.status === "Failed") {
        toast.error(progress.error?.trim() || "Không thể xử lý ảnh bìa.");
        return;
      }
      void queryClient
        .invalidateQueries({ queryKey: ["instructor-course", id] })
        .then(() => toast.success("Đã cập nhật ảnh bìa."));
    }, 0);
    return () => window.clearTimeout(timeout);
  }, [
    id,
    queryClient,
    thumbnailJob.data,
    thumbnailJob.error,
    thumbnailJob.isError,
    thumbnailJobId,
  ]);

  if (query.isLoading)
    return (
      <div className={styles.loading}>Đang tải không gian biên soạn...</div>
    );
  if (query.isError || !query.data)
    return (
      <Alert
        showIcon
        type="error"
        message="Không thể tải khóa học"
        description={
          query.error
            ? getApiError(query.error).message
            : "Khóa học không tồn tại"
        }
      />
    );
  const course = query.data;
  const editable =
    course.status === GeneralStatus.Active &&
    course.businessStatus === BusinessStatus.Draft;
  const lessonCount = course.sections.reduce(
    (total, item) => total + (item.lessons?.length ?? 0),
    0,
  );
  const nextSectionOrder =
    Math.max(0, ...course.sections.map((item) => item.order)) + 1;
  const completed = [
    Boolean(
      course.description &&
      course.courseTypeId &&
      course.subjectCategoryId &&
      course.tagId,
    ),
    Boolean(course.thumbnailUrl),
    course.sections.length > 0,
    lessonCount > 0,
  ].filter(Boolean).length;
  const thumbnailProcessing = upload.isPending || thumbnailJobId.length > 0;

  return (
    <section className={styles.page}>
      <button
        className={styles.back}
        type="button"
        onClick={() => navigate(buildPath("/instructor-panel/courses"))}
      >
        <ArrowLeftMDIcon /> Danh sách khóa học
      </button>
      <header className={styles.header}>
        <div>
          <div className={styles.tags}>
            <Tag
              color={
                course.businessStatus === BusinessStatus.Published
                  ? "success"
                  : course.businessStatus === BusinessStatus.PendingReview
                    ? "processing"
                    : "default"
              }
            >
              {course.businessStatus === BusinessStatus.Published
                ? "Đã xuất bản"
                : course.businessStatus === BusinessStatus.PendingReview
                  ? "Chờ duyệt"
                  : course.businessStatus === BusinessStatus.Archived
                    ? "Đã lưu trữ"
                    : "Bản nháp"}
            </Tag>
            {course.status !== GeneralStatus.Active && (
              <Tag color="error">Đã vô hiệu hóa</Tag>
            )}
          </div>
          <h1>{course.title}</h1>
          <p>
            ID #{course.id} · {course.sections.length} chương · {lessonCount}{" "}
            bài học
          </p>
        </div>
        <div className={styles.headerActions}>
          {course.status === GeneralStatus.Active &&
            (course.businessStatus === BusinessStatus.Draft ||
              course.businessStatus === BusinessStatus.Published) && (
              <Button
                appearance="outline"
                onClick={() => {
                  metadataForm.setFieldsValue({
                    title: course.title,
                    description: course.description ?? undefined,
                    courseTypeId: course.courseTypeId,
                    subjectCategoryId: course.subjectCategoryId ?? undefined,
                    tagId: course.tagId ?? undefined,
                    price: course.price,
                    promotionPrice: course.promotionPrice,
                  });
                  setMetadataOpen(true);
                }}
              >
                {course.businessStatus === BusinessStatus.Published
                  ? "Cập nhật giá"
                  : "Sửa thông tin"}
              </Button>
            )}
          {course.businessStatus === BusinessStatus.Draft &&
            course.status === GeneralStatus.Active && (
              <Button
                appearance="primary"
                onClick={() => setReadinessOpen(true)}
              >
                Gửi kiểm duyệt
              </Button>
            )}
          {course.businessStatus === BusinessStatus.PendingReview && (
            <Button
              appearance="outline"
              loading={withdraw.isPending}
              onClick={() => withdraw.mutate()}
            >
              Rút yêu cầu duyệt
            </Button>
          )}
          {course.businessStatus === BusinessStatus.Published && (
            <>
              <Button
                appearance="outline"
                loading={archive.isPending}
                onClick={() => archive.mutate()}
              >
                Lưu trữ
              </Button>
              <Button
                appearance="outline"
                loading={moveDraft.isPending}
                onClick={() => moveDraft.mutate()}
              >
                Chuyển về bản nháp để sửa
              </Button>
            </>
          )}
        </div>
      </header>
      {!editable && (
        <Alert
          showIcon
          type="info"
          message={
            course.status !== GeneralStatus.Active
              ? "Khóa học đang bị vô hiệu hóa"
              : course.businessStatus === BusinessStatus.PendingReview
                ? "Khóa học đang được kiểm duyệt"
                : "Nội dung khóa học đang ở chế độ chỉ đọc"
          }
          description="Bạn vẫn có thể xem cấu trúc. Các thao tác thay đổi nội dung được khóa để bảo toàn phiên bản."
        />
      )}
      {course.reviewNote && (
        <Alert
          showIcon
          type="warning"
          message="Phản hồi từ quản trị viên"
          description={course.reviewNote}
        />
      )}
      <div className={styles.overview}>
        <div
          aria-label={editable ? "Chọn ảnh bìa khóa học" : undefined}
          className={`${styles.thumbnail} ${editable ? styles.thumbnailEditable : ""} ${thumbnailProcessing ? styles.thumbnailBusy : ""}`}
          onClick={() =>
            editable && !thumbnailProcessing && fileRef.current?.click()
          }
          onKeyDown={(event) => {
            if (
              editable &&
              !thumbnailProcessing &&
              (event.key === "Enter" || event.key === " ")
            ) {
              event.preventDefault();
              fileRef.current?.click();
            }
          }}
          role={editable ? "button" : undefined}
          tabIndex={editable && !thumbnailProcessing ? 0 : undefined}
        >
          {course.thumbnailUrl ? (
            <img alt={`Ảnh bìa ${course.title}`} src={course.thumbnailUrl} />
          ) : (
            <>
              <Image01Icon />
              <strong>Thêm ảnh bìa</strong>
              <span>JPG, PNG hoặc WebP · Tỷ lệ đề xuất 16:9</span>
            </>
          )}
          {thumbnailProcessing && (
            <div className={styles.thumbnailStatus}>
              <Spin size="small" />
              <strong>Đang xử lý ảnh bìa</strong>
              <span>Ảnh sẽ tự động cập nhật khi hoàn tất.</span>
            </div>
          )}
        </div>
        <input
          ref={fileRef}
          hidden
          accept="image/png,image/jpeg,image/webp"
          disabled={!editable || thumbnailProcessing}
          type="file"
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) upload.mutate(file);
            event.target.value = "";
          }}
        />
        <div className={styles.progressCard}>
          <span>Mức độ hoàn thiện</span>
          <strong>{completed}/4 hạng mục</strong>
          <Progress percent={completed * 25} showInfo={false} />
          <ul>
            <li>Thông tin và phân loại</li>
            <li>Ảnh bìa khóa học</li>
            <li>Ít nhất một chương</li>
            <li>Nội dung bài học</li>
          </ul>
        </div>
      </div>
      <div className={styles.curriculumHeader}>
        <div>
          <span>Chương trình học</span>
          <h2>Cấu trúc khóa học</h2>
        </div>
        {editable && (
          <Button
            appearance="primary"
            className={styles.addButton}
            icon={<AddPlusIcon />}
            onClick={() => {
              sectionForm.setFieldsValue({ order: nextSectionOrder });
              setSectionOpen(true);
            }}
          >
            Thêm chương
          </Button>
        )}
      </div>
      <div className={styles.sections}>
        {course.sections.length === 0 ? (
          <div className={styles.empty}>
            <strong>Hãy tạo chương đầu tiên</strong>
            <p>Mỗi chương nhóm các bài học theo một mục tiêu kiến thức.</p>
            {editable && (
              <Button
                appearance="outline"
                onClick={() => {
                  sectionForm.setFieldsValue({ order: nextSectionOrder });
                  setSectionOpen(true);
                }}
              >
                Tạo chương
              </Button>
            )}
          </div>
        ) : (
          [...course.sections]
            .sort((a, b) => a.order - b.order)
            .map((section) => (
              <button
                className={styles.section}
                key={section.id}
                type="button"
                onClick={() =>
                  navigate(
                    buildPath(
                      `/instructor-panel/courses/${id}/sections/${section.id}`,
                    ),
                  )
                }
              >
                <span className={styles.order}>
                  {String(section.order).padStart(2, "0")}
                </span>
                <div>
                  <strong>{section.title}</strong>
                  <small>
                    {section.lessons?.length ?? 0} bài học ·{" "}
                    {section.description || "Chưa có mô tả"}
                  </small>
                </div>
                <ChevronRightMDIcon />
              </button>
            ))
        )}
      </div>
      <Dialog
        open={metadataOpen}
        width={720}
        title={
          course.businessStatus === BusinessStatus.Published
            ? "Cập nhật giá bán"
            : "Sửa thông tin khóa học"
        }
        okText="Lưu thay đổi"
        confirmLoading={updateMetadata.isPending}
        onCancel={() => setMetadataOpen(false)}
        onOk={() => metadataForm.submit()}
      >
        <Form<MetadataForm>
          form={metadataForm}
          layout="vertical"
          onFinish={(values) => updateMetadata.mutate(values)}
        >
          {course.businessStatus === BusinessStatus.Draft && (
            <>
              <Form.Item
                label="Tên khóa học"
                name="title"
                rules={[{ required: true }]}
              >
                <AppInput placeholder="Nhập tên khóa học" />
              </Form.Item>
              <Form.Item
                label="Mô tả"
                name="description"
                rules={[{ required: true }]}
              >
                <AppInput.TextArea rows={4} placeholder="Mô tả khóa học" />
              </Form.Item>
              <Form.Item
                label="Hình thức triển khai"
                name="courseTypeId"
                rules={[
                  {
                    required: true,
                    message: "Vui lòng chọn hình thức triển khai",
                  },
                ]}
              >
                <AppSelect
                  loading={courseTypes.isLoading}
                  placeholder="Chọn hình thức triển khai"
                  options={(courseTypes.data ?? []).map((item) => ({
                    label: item.name,
                    value: item.id,
                  }))}
                />
              </Form.Item>
              <div className={styles.priceFields}>
                <Form.Item
                  label="Danh mục chuyên môn"
                  name="subjectCategoryId"
                  rules={[
                    {
                      required: true,
                      message: "Vui lòng chọn danh mục chuyên môn",
                    },
                  ]}
                >
                  <AppSelect
                    loading={subjectCategories.isLoading}
                    placeholder="Chọn danh mục chuyên môn"
                    options={buildSubjectCategoryOptions(
                      subjectCategories.data ?? [],
                    )}
                  />
                </Form.Item>
                <Form.Item
                  label="Chủ đề khóa học"
                  name="tagId"
                  rules={[
                    {
                      required: true,
                      message: "Vui lòng chọn chủ đề khóa học",
                    },
                  ]}
                >
                  <AppSelect
                    loading={tags.isLoading}
                    placeholder="Chọn chủ đề khóa học"
                    options={(tags.data ?? []).map((item) => ({
                      label: item.name,
                      value: item.id,
                    }))}
                  />
                </Form.Item>
              </div>
            </>
          )}
          <div className={styles.priceFields}>
            <Form.Item
              label="Giá niêm yết"
              name="price"
              rules={[{ required: true }, { type: "number", min: 1000 }]}
            >
              <InputNumber
                min={1000}
                step={1000}
                placeholder="Nhập giá"
                style={{ width: "100%" }}
              />
            </Form.Item>
            <Form.Item label="Giá khuyến mãi" name="promotionPrice">
              <InputNumber
                min={0}
                step={1000}
                placeholder="Không bắt buộc"
                style={{ width: "100%" }}
              />
            </Form.Item>
          </div>
        </Form>
      </Dialog>
      <Dialog
        open={sectionOpen}
        width={560}
        title="Thêm chương mới"
        okText="Tạo chương"
        confirmLoading={addSection.isPending}
        onCancel={() => setSectionOpen(false)}
        onOk={() => sectionForm.submit()}
      >
        <Form<SectionForm>
          form={sectionForm}
          layout="vertical"
          onFinish={(values) => addSection.mutate(values)}
        >
          <Form.Item
            label="Tên chương"
            name="title"
            rules={[{ required: true, message: "Vui lòng nhập tên chương" }]}
          >
            <AppInput placeholder="Ví dụ: Làm quen với nền tảng" />
          </Form.Item>
          <Form.Item
            extra="Số nhỏ hơn sẽ được hiển thị trước."
            label="Thứ tự hiển thị"
            name="order"
            rules={[
              { required: true, message: "Vui lòng nhập thứ tự chương" },
              {
                type: "integer",
                min: 1,
                max: 9999,
                message: "Thứ tự phải là số nguyên từ 1 đến 9999",
              },
            ]}
          >
            <InputNumber
              min={1}
              max={9999}
              precision={0}
              placeholder="Ví dụ: 1"
              style={{ width: "100%" }}
            />
          </Form.Item>
          <Form.Item label="Mô tả" name="description">
            <AppInput.TextArea
              rows={3}
              placeholder="Mục tiêu và nội dung chính của chương"
            />
          </Form.Item>
        </Form>
      </Dialog>
      <Dialog
        open={readinessOpen}
        title="Kiểm tra trước khi gửi duyệt"
        okText="Gửi kiểm duyệt"
        okButtonProps={{ disabled: !readiness.data?.isReady }}
        confirmLoading={submit.isPending}
        onCancel={() => setReadinessOpen(false)}
        onOk={() => submit.mutate()}
      >
        {readiness.isLoading ? (
          "Đang kiểm tra nội dung..."
        ) : readiness.data?.isReady ? (
          <Alert
            showIcon
            type="success"
            message="Khóa học đã sẵn sàng"
            description="Sau khi gửi, nội dung sẽ được khóa trong thời gian quản trị viên kiểm duyệt."
          />
        ) : (
          <Alert
            showIcon
            type="warning"
            message="Cần hoàn thiện thêm"
            description={
              <ul>
                {(readiness.data?.violations ?? []).map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            }
          />
        )}
      </Dialog>
    </section>
  );
};

export default InstructorCourseBuilderPage;
