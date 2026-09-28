# Course catalog and learning flow

- `/courses` lists Published/Active courses. Filters and sorting come from the
  course paging API; cards link to details and offer cart actions.
- `/courses/:id` shows public course metadata, curriculum, price and purchase
  actions. An Active enrollee can also open a non-deleted course after it is
  unpublished or archived. The purchase/learn card appears before the
  curriculum on mobile; enrolled learners can open a specific lesson from the
  curriculum. Public metadata does not include file URLs.
- `/courses/:id/learn` first loads `CourseProgress/:id` to verify an Active
  enrollment, then loads the selected `Lesson/:id`. Section and lesson IDs are
  taken from that course's curriculum. Errors offer retry; a missing
  enrollment links back to course details.
- YouTube links use an embed. Storage video URLs use the browser video player;
  pending, processing and failed statuses have separate messages. PDF resources
  have an inline preview and an open-in-new-tab link. Other resource formats
  provide the link. Article content renders Markdown with GFM tables and lists.
  The lesson area starts at 78% of the viewport height and stays within a
  centered 102rem learning layout. Its white wrapper never scrolls: videos
  and Markdown expand with the page, while PDFs scroll in the browser viewer.
- A learner can mark a Published/Active section complete. The backend stores
  each completion for that enrollment, returns `completedSectionIds`, and
  recalculates progress from published lessons. Old enrollment percentages are
  kept as a floor; old section completions are not guessed.

The lesson API checks enrollment or course management permission. Existing
public storage URLs remain accessible to someone who already has the URL;
this flow protects API disclosure, not storage object access.
