import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Alert, Form, InputNumber, Progress, Radio, Tag, Upload } from "antd";
import type { UploadProps } from "antd";
import { useParams } from "react-router-dom";
import { courseApi } from "@/entities/apis/course-module/course.api";
import { lessonApi } from "@/entities/apis/course-module/lesson.api";
import { getApiError } from "@/shared/api/api-error";
import { Button } from "@/shared/components/button/button";
import { AppInput } from "@/shared/components/input/app-input";
import { AppSelect } from "@/shared/components/select/app-select";
import { BusinessStatus, GeneralStatus, LessonType } from "@/shared/constants";
import { useLocaleRouter } from "@/shared/hooks/use-locale-router";
import { ArrowLeftMDIcon, CloudUploadIcon, FileAddIcon, SaveIcon } from "@/shared/icons";
import { toast } from "@/shared/ui/toast/toast-store";
import styles from "./course-lesson.module.scss";

interface LessonForm { title: string; type: LessonType; duration?: number | null; order: number; }
const InstructorCourseLessonPage = () => {
  const params = useParams(); const courseId = Number(params.id); const sectionId = Number(params.sectionId); const lessonId = Number(params.lessonId);
  const { buildPath, navigate } = useLocaleRouter(); const client = useQueryClient(); const [form] = Form.useForm<LessonForm>();
  const [article, setArticle] = useState(""); const [youtube, setYoutube] = useState(""); const [videoSource, setVideoSource] = useState<"upload" | "youtube">("upload"); const [uploadPercent, setUploadPercent] = useState(0);
  const courseQuery = useQuery({ queryKey: ["instructor-course", courseId], queryFn: ({ signal }) => courseApi.getInstructorById(courseId, { signal }), enabled: courseId > 0 });
  const lessonQuery = useQuery({ queryKey: ["instructor-lesson", lessonId], queryFn: async ({ signal }) => { const data = await lessonApi.getById(lessonId, { signal }); form.setFieldsValue({ title: data.title, type: data.type, duration: data.duration, order: data.order }); setArticle(data.articleContent ?? ""); setYoutube(data.videoUrl ?? ""); return data; }, enabled: lessonId > 0 });
  const refresh = async () => { await client.invalidateQueries({ queryKey: ["instructor-lesson", lessonId] }); await client.invalidateQueries({ queryKey: ["instructor-course", courseId] }); };
  const update = useMutation({ mutationFn: (values: LessonForm) => lessonApi.update(lessonId, { title: values.title.trim(), type: values.type, duration: values.duration, order: values.order }), onSuccess: async () => { await refresh(); toast.success("Đã lưu thông tin bài học."); }, onError: (error) => toast.error(getApiError(error).message) });
  const saveArticle = useMutation({ mutationFn: () => lessonApi.saveArticle(lessonId, article), onSuccess: async () => { await refresh(); toast.success("Đã lưu nội dung bài viết."); }, onError: (error) => toast.error(getApiError(error).message) });
  const saveYoutube = useMutation({ mutationFn: () => lessonApi.saveYoutube(lessonId, youtube), onSuccess: async () => { await refresh(); toast.success("Đã lưu liên kết YouTube."); }, onError: (error) => toast.error(getApiError(error).message) });
  const uploadContent = useMutation<unknown, unknown, File>({ mutationFn: (file) => lessonQuery.data?.type === LessonType.Document ? courseApi.uploadDocument({ lessonId, file }, { onUploadProgress: (event) => setUploadPercent(Math.round((event.loaded * 100) / (event.total || file.size))) }) : courseApi.uploadVideo({ lessonId, file, encoderPreset: "balanced" }, { onUploadProgress: (event) => setUploadPercent(Math.round((event.loaded * 100) / (event.total || file.size))) }), onSuccess: async () => { await refresh(); toast.success(lessonQuery.data?.type === LessonType.Video ? "Video đã được đưa vào hàng đợi xử lý." : "Đã tải tài liệu lên."); setUploadPercent(0); }, onError: (error) => { setUploadPercent(0); toast.error(getApiError(error).message); } });
  const editable = courseQuery.data?.status === GeneralStatus.Active && courseQuery.data.businessStatus === BusinessStatus.Draft;
  const beforeUpload: UploadProps["beforeUpload"] = (file) => { uploadContent.mutate(file); return false; };
  if (courseQuery.isLoading || lessonQuery.isLoading) return <div className={styles.state}>Đang tải bài học...</div>;
  if (courseQuery.isError || lessonQuery.isError || !lessonQuery.data) return <Alert showIcon type="error" message="Không thể tải bài học" description={getApiError(courseQuery.error ?? lessonQuery.error).message} />;
  const lesson = lessonQuery.data;
  return <section className={styles.page}>
    <button className={styles.back} type="button" onClick={() => navigate(buildPath(`/instructor-panel/courses/${courseId}/sections/${sectionId}`))}><ArrowLeftMDIcon /> Quay lại chương</button>
    <header className={styles.header}><div><span>Bài học {lesson.order}</span><h1>{lesson.title}</h1><p>Thiết lập thông tin và nội dung học tập cho bài học.</p></div><Tag color={editable ? "blue" : "default"}>{editable ? "Có thể chỉnh sửa" : "Chỉ đọc"}</Tag></header>
    {!editable && <Alert showIcon type="info" message="Nội dung đang được khóa" description="Hãy chuyển khóa học đã xuất bản về bản nháp trước khi chỉnh sửa." />}
    <div className={styles.columns}>
      <Form<LessonForm> className={styles.card} disabled={!editable} form={form} layout="vertical" onFinish={(values) => update.mutate(values)}><div className={styles.cardHeading}><span>01</span><div><h2>Thông tin bài học</h2><p>Tên, loại nội dung, thứ tự và thời lượng dự kiến.</p></div></div><Form.Item label="Tên bài học" name="title" rules={[{ required: true, whitespace: true, max: 255, message: "Tên bài học phải có từ 1 đến 255 ký tự" }]}><AppInput maxLength={255} placeholder="Nhập tên bài học" /></Form.Item><Form.Item label="Loại nội dung" name="type" rules={[{ required: true, message: "Vui lòng chọn loại nội dung" }]}><AppSelect options={[{ value: LessonType.Video, label: "Video" }, { value: LessonType.Document, label: "Tài liệu" }, { value: LessonType.Article, label: "Bài viết" }]} /></Form.Item><Form.Item label="Thứ tự hiển thị" name="order" rules={[{ required: true, message: "Vui lòng nhập thứ tự bài học" }, { type: "integer", min: 1, max: 9999, message: "Thứ tự phải là số nguyên từ 1 đến 9999" }]}><InputNumber min={1} max={9999} precision={0} placeholder="Ví dụ: 1" style={{ width: "100%" }} /></Form.Item><Form.Item label="Thời lượng (phút)" name="duration" rules={[{ type: "integer", min: 1, max: 600, message: "Thời lượng phải là số nguyên từ 1 đến 600 phút" }]}><InputNumber min={1} max={600} precision={0} placeholder="Nhập thời lượng" style={{ width: "100%" }} /></Form.Item>{editable && <Button appearance="outline" htmlType="submit" icon={<SaveIcon />} loading={update.isPending}>Lưu thông tin</Button>}</Form>
      <div className={`${styles.card} ${styles.contentCard}`}><div className={styles.cardHeading}><span>02</span><div><h2>Nội dung bài học</h2><p>Nội dung chính học viên sẽ truy cập.</p></div></div>
        {lesson.type === LessonType.Article && <><AppInput.TextArea disabled={!editable} autoSize={{ minRows: 14 }} placeholder="Viết nội dung bài học bằng Markdown..." value={article} onChange={(event) => setArticle(event.target.value)} />{editable && <Button appearance="primary" icon={<SaveIcon />} loading={saveArticle.isPending} onClick={() => saveArticle.mutate()}>Lưu bài viết</Button>}</>}
        {lesson.type === LessonType.Video && <><Radio.Group disabled={!editable} optionType="button" value={videoSource} onChange={(event) => setVideoSource(event.target.value)}><Radio.Button value="upload">Tải video lên</Radio.Button><Radio.Button value="youtube">Liên kết YouTube</Radio.Button></Radio.Group>{videoSource === "youtube" ? <div className={styles.youtube}><AppInput disabled={!editable} placeholder="https://www.youtube.com/watch?v=..." value={youtube} onChange={(event) => setYoutube(event.target.value)} />{editable && <Button appearance="primary" loading={saveYoutube.isPending} onClick={() => saveYoutube.mutate()}>Lưu liên kết</Button>}</div> : <Upload.Dragger accept="video/mp4,video/webm,video/quicktime" beforeUpload={beforeUpload} disabled={!editable || uploadContent.isPending} maxCount={1} showUploadList={false}><CloudUploadIcon /><strong>Chọn hoặc kéo video vào đây</strong><span>MP4, WebM hoặc MOV. Video sẽ được xử lý nền.</span></Upload.Dragger>}{lesson.videoUrl && <a href={lesson.videoUrl} rel="noreferrer" target="_blank">Xem video hiện tại</a>}</>}
        {lesson.type === LessonType.Document && <><Upload.Dragger beforeUpload={beforeUpload} disabled={!editable || uploadContent.isPending} maxCount={1} showUploadList={false}><FileAddIcon /><strong>Chọn hoặc kéo tài liệu vào đây</strong><span>Tài liệu sẽ được lưu và xử lý để học viên xem trực tuyến.</span></Upload.Dragger>{lesson.resources.length > 0 && <div className={styles.resources}>{lesson.resources.map((resource) => <a href={resource.url} key={resource.id} rel="noreferrer" target="_blank">{resource.title}</a>)}</div>}</>}
        {uploadContent.isPending && <Progress percent={uploadPercent} status="active" />}
      </div>
    </div>
  </section>;
};
export default InstructorCourseLessonPage;
