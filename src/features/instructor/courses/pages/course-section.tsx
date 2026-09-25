import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Alert, Form, InputNumber, Tag } from "antd";
import { useParams } from "react-router-dom";
import { courseApi } from "@/entities/apis/course-module/course.api";
import { lessonApi } from "@/entities/apis/course-module/lesson.api";
import { sectionApi } from "@/entities/apis/course-module/section.api";
import { getApiError } from "@/shared/api/api-error";
import { Button } from "@/shared/components/button/button";
import { Dialog } from "@/shared/components/dialog/dialog";
import { AppInput } from "@/shared/components/input/app-input";
import { AppSelect } from "@/shared/components/select/app-select";
import { BusinessStatus, GeneralStatus, LessonType } from "@/shared/constants";
import { useLocaleRouter } from "@/shared/hooks/use-locale-router";
import {
  AddPlusIcon,
  ArrowLeftMDIcon,
  ChevronRightMDIcon,
  EditPencil01Icon,
  TrashEmptyIcon,
} from "@/shared/icons";
import { toast } from "@/shared/ui/toast/toast-store";
import styles from "./course-section.module.scss";

interface LessonForm {
  title: string;
  type: LessonType;
  duration?: number | null;
  order: number;
}
interface SectionForm {
  title: string;
  description?: string;
  order: number;
}
const lessonLabels = {
  [LessonType.Video]: "Video",
  [LessonType.Document]: "Tài liệu",
  [LessonType.Article]: "Bài viết",
  [LessonType.Quiz]: "Bài kiểm tra",
};

const InstructorCourseSectionPage = () => {
  const { id: idParam, sectionId: sectionParam } = useParams();
  const courseId = Number(idParam);
  const sectionId = Number(sectionParam);
  const { buildPath, navigate } = useLocaleRouter();
  const client = useQueryClient();
  const [lessonOpen, setLessonOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [deleteSectionOpen, setDeleteSectionOpen] = useState(false);
  const [lessonForm] = Form.useForm<LessonForm>();
  const [sectionForm] = Form.useForm<SectionForm>();
  const query = useQuery({
    queryKey: ["instructor-course", courseId],
    queryFn: ({ signal }) => courseApi.getInstructorById(courseId, { signal }),
    enabled: courseId > 0,
  });
  const refresh = () =>
    client.invalidateQueries({ queryKey: ["instructor-course", courseId] });
  const section = query.data?.sections.find((item) => item.id === sectionId);
  const editable =
    query.data?.status === GeneralStatus.Active &&
    query.data.businessStatus === BusinessStatus.Draft;
  const addLesson = useMutation({
    mutationFn: (values: LessonForm) =>
      lessonApi.create({
        sectionId,
        title: values.title.trim(),
        type: values.type,
        duration: values.duration,
        order: values.order,
      }),
    onSuccess: async (lesson) => {
      await refresh();
      setLessonOpen(false);
      lessonForm.resetFields();
      toast.success("Đã tạo bài học.");
      navigate(
        buildPath(
          `/instructor-panel/courses/${courseId}/sections/${sectionId}/lessons/${lesson.id}`,
        ),
      );
    },
    onError: (error) => toast.error(getApiError(error).message),
  });
  const updateSection = useMutation({
    mutationFn: (values: SectionForm) =>
      sectionApi.update(sectionId, {
        id: sectionId,
        title: values.title,
        description: values.description,
        courseId,
        order: values.order,
      }),
    onSuccess: async () => {
      await refresh();
      setEditOpen(false);
      toast.success("Đã cập nhật chương.");
    },
    onError: (error) => toast.error(getApiError(error).message),
  });
  const removeLesson = useMutation({
    mutationFn: (lessonId: number) => lessonApi.delete(lessonId),
    onSuccess: async () => {
      await refresh();
      setDeleteId(null);
      toast.success("Đã xóa bài học.");
    },
    onError: (error) => toast.error(getApiError(error).message),
  });
  const removeSection = useMutation({
    mutationFn: () => sectionApi.delete(sectionId),
    onSuccess: async () => {
      await refresh();
      toast.success("Đã xóa chương.");
      navigate(buildPath(`/instructor-panel/courses/${courseId}`));
    },
    onError: (error) => toast.error(getApiError(error).message),
  });

  if (query.isLoading)
    return <div className={styles.state}>Đang tải chương...</div>;
  if (query.isError || !query.data || !section)
    return (
      <Alert
        showIcon
        type="error"
        message="Không thể tải chương"
        description={
          query.error
            ? getApiError(query.error).message
            : "Chương không tồn tại trong khóa học này."
        }
      />
    );
  const lessons = [...section.lessons].sort((a, b) => a.order - b.order);
  const nextLessonOrder = Math.max(0, ...lessons.map((item) => item.order)) + 1;
  return (
    <section className={styles.page}>
      <button
        className={styles.back}
        type="button"
        onClick={() =>
          navigate(buildPath(`/instructor-panel/courses/${courseId}`))
        }
      >
        <ArrowLeftMDIcon /> {query.data.title}
      </button>
      <header className={styles.header}>
        <div>
          <span>Chương {section.order}</span>
          <h1>{section.title}</h1>
          <p>{section.description || "Chưa có mô tả cho chương này."}</p>
        </div>
        {editable && (
          <div className={styles.headerActions}>
            <Button
              danger
              icon={<TrashEmptyIcon />}
              onClick={() => setDeleteSectionOpen(true)}
            >
              Xóa chương
            </Button>
            <Button
              appearance="outline"
              icon={<EditPencil01Icon />}
              onClick={() => {
                sectionForm.setFieldsValue({
                  title: section.title,
                  description: section.description ?? undefined,
                  order: section.order,
                });
                setEditOpen(true);
              }}
            >
              Sửa thông tin
            </Button>
          </div>
        )}
      </header>
      {!editable && (
        <Alert
          showIcon
          type="info"
          message="Chế độ chỉ đọc"
          description="Chỉ khóa học bản nháp đang hoạt động mới có thể thay đổi chương và bài học."
        />
      )}
      <div className={styles.lessonHeader}>
        <div>
          <span>Nội dung chương</span>
          <h2>{lessons.length} bài học</h2>
        </div>
        {editable && (
          <Button
            appearance="primary"
            className={styles.addButton}
            icon={<AddPlusIcon />}
            onClick={() => {
              lessonForm.setFieldsValue({
                type: LessonType.Video,
                order: nextLessonOrder,
              });
              setLessonOpen(true);
            }}
          >
            Thêm bài học
          </Button>
        )}
      </div>
      <div className={styles.lessons}>
        {lessons.length === 0 ? (
          <div className={styles.state}>
            <strong>Chương chưa có bài học</strong>
            <p>Thêm video, tài liệu hoặc bài viết để hoàn thiện nội dung.</p>
          </div>
        ) : (
          lessons.map((lesson) => (
            <div className={styles.lesson} key={lesson.id}>
              <button
                type="button"
                onClick={() =>
                  navigate(
                    buildPath(
                      `/instructor-panel/courses/${courseId}/sections/${sectionId}/lessons/${lesson.id}`,
                    ),
                  )
                }
              >
                <span>{String(lesson.order).padStart(2, "0")}</span>
                <div>
                  <strong>{lesson.title}</strong>
                  <small>
                    {lessonLabels[lesson.type]}
                    {lesson.duration ? ` · ${lesson.duration} phút` : ""}
                  </small>
                </div>
                <Tag
                  className={styles.statusTag}
                  color={
                    lesson.businessStatus === BusinessStatus.Published
                      ? "success"
                      : "default"
                  }
                >
                  {lesson.businessStatus === BusinessStatus.Published
                    ? "Đã xuất bản"
                    : "Bản nháp"}
                </Tag>
                <ChevronRightMDIcon />
              </button>
              {editable && (
                <Button
                  aria-label={`Xóa ${lesson.title}`}
                  danger
                  type="text"
                  icon={<TrashEmptyIcon />}
                  onClick={() => setDeleteId(lesson.id)}
                />
              )}
            </div>
          ))
        )}
      </div>
      <Dialog
        open={lessonOpen}
        width={560}
        title="Tạo bài học"
        okText="Tạo và biên soạn"
        confirmLoading={addLesson.isPending}
        onCancel={() => setLessonOpen(false)}
        onOk={() => lessonForm.submit()}
      >
        <Form<LessonForm>
          form={lessonForm}
          layout="vertical"
          onFinish={(values) => addLesson.mutate(values)}
        >
          <Form.Item
            label="Tên bài học"
            name="title"
            rules={[
              {
                required: true,
                whitespace: true,
                max: 255,
                message: "Tên bài học phải có từ 1 đến 255 ký tự",
              },
            ]}
          >
            <AppInput
              maxLength={255}
              placeholder="Ví dụ: Thiết lập môi trường phát triển"
            />
          </Form.Item>
          <Form.Item
            label="Loại nội dung"
            name="type"
            rules={[{ required: true, message: "Vui lòng chọn loại nội dung" }]}
          >
            <AppSelect
              placeholder="Chọn loại nội dung"
              options={[
                { value: LessonType.Video, label: "Video" },
                { value: LessonType.Document, label: "Tài liệu" },
                { value: LessonType.Article, label: "Bài viết" },
              ]}
            />
          </Form.Item>
          <Form.Item
            extra="Số nhỏ hơn sẽ được hiển thị trước."
            label="Thứ tự hiển thị"
            name="order"
            rules={[
              { required: true, message: "Vui lòng nhập thứ tự bài học" },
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
          <Form.Item
            label="Thời lượng dự kiến (phút)"
            name="duration"
            rules={[
              {
                type: "integer",
                min: 1,
                max: 600,
                message: "Thời lượng phải là số nguyên từ 1 đến 600 phút",
              },
            ]}
          >
            <InputNumber
              min={1}
              max={600}
              precision={0}
              placeholder="Ví dụ: 15"
              style={{ width: "100%" }}
            />
          </Form.Item>
        </Form>
      </Dialog>
      <Dialog
        open={editOpen}
        width={560}
        title="Sửa thông tin chương"
        okText="Lưu thay đổi"
        confirmLoading={updateSection.isPending}
        onCancel={() => setEditOpen(false)}
        onOk={() => sectionForm.submit()}
      >
        <Form<SectionForm>
          form={sectionForm}
          layout="vertical"
          onFinish={(values) => updateSection.mutate(values)}
        >
          <Form.Item
            label="Tên chương"
            name="title"
            rules={[{ required: true }]}
          >
            <AppInput placeholder="Nhập tên chương" />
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
            <AppInput.TextArea rows={3} placeholder="Mục tiêu của chương" />
          </Form.Item>
        </Form>
      </Dialog>
      <Dialog
        open={deleteId != null}
        title="Xóa bài học?"
        okText="Xóa"
        okButtonProps={{ danger: true }}
        confirmLoading={removeLesson.isPending}
        onCancel={() => setDeleteId(null)}
        onOk={() => deleteId != null && removeLesson.mutate(deleteId)}
      >
        Nội dung gắn với bài học cũng sẽ không còn hiển thị.
      </Dialog>
      <Dialog
        open={deleteSectionOpen}
        title="Xóa chương?"
        okText="Xóa chương"
        okButtonProps={{ danger: true }}
        confirmLoading={removeSection.isPending}
        onCancel={() => setDeleteSectionOpen(false)}
        onOk={() => removeSection.mutate()}
      >
        Chương “{section.title}” sẽ bị xóa khỏi khóa học. Hãy chắc chắn bạn
        không còn cần các bài học bên trong.
      </Dialog>
    </section>
  );
};
export default InstructorCourseSectionPage;
