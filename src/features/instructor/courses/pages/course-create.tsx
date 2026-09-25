import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Form } from "antd";
import type { CreateCourseRequest } from "@/entities/dtos/create-course-request";
import { courseMutationOptions } from "@/entities/queries/course-module/course.query";
import { catCourseTypeQueryOptions } from "@/entities/queries/system-module/cat-course-type.query";
import { catSubjectCategoryQueryOptions } from "@/entities/queries/system-module/cat-subject-category.query";
import { catTagQueryOptions } from "@/entities/queries/system-module/cat-tag.query";
import { getApiError } from "@/shared/api/api-error";
import { Button } from "@/shared/components/button/button";
import { AppInput } from "@/shared/components/input/app-input";
import { AppInputNumber } from "@/shared/components/input-number/app-input-number";
import { AppSelect } from "@/shared/components/select/app-select";
import { useLocaleRouter } from "@/shared/hooks/use-locale-router";
import { ArrowRightMDIcon } from "@/shared/icons";
import { toast } from "@/shared/ui/toast/toast-store";
import { CourseBackButton } from "../_components/course-back-button";
import { buildSubjectCategoryOptions } from "../lib/course-catalog-options";
import styles from "./course-editor.module.scss";

const InstructorCourseCreatePage = () => {
  const [form] = Form.useForm<CreateCourseRequest>();
  const { buildPath, navigate } = useLocaleRouter();
  const queryClient = useQueryClient();
  const courseTypes = useQuery(catCourseTypeQueryOptions.getActive());
  const subjectCategories = useQuery(
    catSubjectCategoryQueryOptions.getActive(),
  );
  const tags = useQuery(catTagQueryOptions.getActive());
  const create = useMutation(courseMutationOptions.create(queryClient));

  const handleSubmit = (values: CreateCourseRequest) => {
    create.mutate(values, {
      onSuccess: (course) => {
        toast.success("Đã tạo bản nháp khóa học.");
        navigate(buildPath(`/instructor-panel/courses/${course.id}`));
      },
      onError: (error) => toast.error(getApiError(error).message),
    });
  };

  return (
    <section className={styles.page}>
      <CourseBackButton
        onClick={() => navigate(buildPath("/instructor-panel/courses"))}
      >
        Danh sách khóa học
      </CourseBackButton>
      <div className={styles.heading}>
        <span>Khởi tạo nội dung mới</span>
        <h1>Tạo khóa học</h1>
        <p>
          Bắt đầu từ thông tin nền tảng. Khóa học được lưu ở trạng thái bản
          nháp để bạn tiếp tục xây dựng chương và bài học.
        </p>
      </div>
      <div className={styles.editorGrid}>
        <Form<CreateCourseRequest>
          className={styles.formCard}
          form={form}
          initialValues={{ price: 100000 }}
          layout="vertical"
          onFinish={handleSubmit}
        >
          <div className={styles.sectionTitle}>
            <span>01</span>
            <div>
              <h2>Thông tin cơ bản</h2>
              <p>Giúp học viên hiểu nhanh nội dung và giá trị khóa học.</p>
            </div>
          </div>
          <Form.Item
            label="Tên khóa học"
            name="title"
            rules={[
              { required: true, message: "Vui lòng nhập tên khóa học" },
              { min: 8, message: "Tên khóa học cần ít nhất 8 ký tự" },
            ]}
          >
            <AppInput
              maxLength={160}
              placeholder="Ví dụ: Nền tảng React và TypeScript thực chiến"
              showCount
            />
          </Form.Item>
          <Form.Item
            label="Mô tả khóa học"
            name="description"
            rules={[
              { required: true, message: "Vui lòng nhập mô tả" },
              { min: 30, message: "Mô tả cần ít nhất 30 ký tự" },
            ]}
          >
            <AppInput.TextArea
              autoSize={{ minRows: 5, maxRows: 10 }}
              maxLength={2000}
              placeholder="Mô tả đối tượng học, kiến thức đạt được và cấu trúc nội dung..."
              showCount
            />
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
          <div className={styles.twoColumns}>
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
          <div className={styles.twoColumns}>
            <Form.Item
              label="Giá niêm yết (VNĐ)"
              name="price"
              rules={[
                { required: true, message: "Vui lòng nhập giá khóa học" },
                {
                  type: "number",
                  min: 1000,
                  message: "Giá phải từ 1.000 VNĐ",
                },
              ]}
            >
              <AppInputNumber
                min={1000}
                step={1000}
                placeholder="Nhập giá khóa học"
              />
            </Form.Item>
            <Form.Item
              dependencies={["price"]}
              label="Giá khuyến mãi (VNĐ)"
              name="promotionPrice"
              rules={[
                ({ getFieldValue }) => ({
                  validator(_, value) {
                    if (
                      value == null ||
                      (value >= 0 && value < Number(getFieldValue("price")))
                    ) {
                      return Promise.resolve();
                    }
                    return Promise.reject(
                      new Error(
                        "Giá khuyến mãi phải nhỏ hơn giá niêm yết",
                      ),
                    );
                  },
                }),
              ]}
            >
              <AppInputNumber
                min={0}
                step={1000}
                placeholder="Không bắt buộc"
              />
            </Form.Item>
          </div>
          <div className={styles.formActions}>
            <Button
              appearance="outline"
              onClick={() => navigate(buildPath("/instructor-panel/courses"))}
            >
              Hủy
            </Button>
            <Button
              appearance="primary"
              htmlType="submit"
              loading={create.isPending}
            >
              Tạo và tiếp tục <ArrowRightMDIcon />
            </Button>
          </div>
        </Form>
        <aside className={styles.guide}>
          <strong>Quy trình xuất bản</strong>
          <ol>
            <li className={styles.current}>Thông tin khóa học</li>
            <li>Xây dựng chương</li>
            <li>Biên soạn bài học</li>
            <li>Gửi kiểm duyệt</li>
          </ol>
          <p>
            Khóa học chỉ được gửi duyệt khi có ảnh bìa, ít nhất một chương và
            mỗi chương có tối thiểu một bài học hoàn chỉnh.
          </p>
        </aside>
      </div>
    </section>
  );
};

export default InstructorCourseCreatePage;
