# Changelog

## [1.22.0](https://github.com/EdumyVietNam/EWebsite/compare/v1.21.0...v1.22.0) (2026-10-04)


### Features

* **certificate:** add user profile certificate list and authenticated PDF preview ([9b6fc8b](https://github.com/EdumyVietNam/EWebsite/commit/9b6fc8b16a046df38b7edfc033bfde12b720df3c))
* **course:** redesign detail hero with cover background and inline exam actions ([a114b3d](https://github.com/EdumyVietNam/EWebsite/commit/a114b3d643625fd64e1c0710ec27ae557fd1bdc1))
* **exam:** attach exam to course 1-1 with inline builder and joint review ([be47ca3](https://github.com/EdumyVietNam/EWebsite/commit/be47ca3acd15421df16c38d0ac6b0dad0f249fee))
* **profile:** link overview courses and make course cards clickable ([5f2a000](https://github.com/EdumyVietNam/EWebsite/commit/5f2a000dd1ab83be821a4ff3e64c49c67d301388))


### Bug Fixes

* **exams:** reset to first page without setState in effect ([f54f74c](https://github.com/EdumyVietNam/EWebsite/commit/f54f74cda7358c053ab85fa8d0c2c847a1582045))

## [1.21.0](https://github.com/EdumyVietNam/EWebsite/compare/v1.20.0...v1.21.0) (2026-10-03)


### Features

* **search:** add header global search with debounce, course/exam results, responsive UI, and navigation ([37c6097](https://github.com/EdumyVietNam/EWebsite/commit/37c6097fc237053d719882d9db6a6998cf4059ae))

## [1.20.0](https://github.com/EdumyVietNam/EWebsite/compare/v1.19.0...v1.20.0) (2026-10-02)


### Features

* **exams:** show instructor on exam card and use 4-col 12-per-page grid ([9ab4d89](https://github.com/EdumyVietNam/EWebsite/commit/9ab4d89359932536a6f7c7613c92fa777e60dc93))


### Bug Fixes

* **exams:** guard autosubmit double-submit and handle 409 already submitted ([2deca5a](https://github.com/EdumyVietNam/EWebsite/commit/2deca5ac868492e70a6ce7a588603ae2a30357a6))
* **exams:** harmonize hover lift effect with course card ([3cd3be5](https://github.com/EdumyVietNam/EWebsite/commit/3cd3be543d3749488418e5c619916e4b829b5e51))

## [1.19.0](https://github.com/EdumyVietNam/EWebsite/compare/v1.18.0...v1.19.0) (2026-10-01)


### Features

* **api:** add exam detail endpoint with enrolledAt ([3ab7e69](https://github.com/EdumyVietNam/EWebsite/commit/3ab7e69770dd90d9c4ba407047473b6e28c404f8))
* **exams:** autosave drafts and resume open attempts ([4d423d6](https://github.com/EdumyVietNam/EWebsite/commit/4d423d694c79e9d716c04bb583106b4d2b7314e2))
* **exams:** expand root comments to 10 per page with collapsible replies ([568cf3c](https://github.com/EdumyVietNam/EWebsite/commit/568cf3c72af6a749ef39f8b0e5086ed80945021c))
* **exams:** redesign exam history header and refine attempt limit hint ([cd6d960](https://github.com/EdumyVietNam/EWebsite/commit/cd6d9606144b0e00991c35ff6a7c6d73660165a5))
* **exams:** split start/continue paper, guard exit, resume on reload, true attempt count ([3e4b570](https://github.com/EdumyVietNam/EWebsite/commit/3e4b570cf598bb77857f99269451f5e892ef297b))
* **i18n:** add detail and unavailable strings ([a503a50](https://github.com/EdumyVietNam/EWebsite/commit/a503a507d0ac6c6cf9bfef22f340aa6c45f530f0))
* **learn:** gate lesson content with navigation ([ff981bf](https://github.com/EdumyVietNam/EWebsite/commit/ff981bfc30abf214213d94c9a4dff19cb985a2df))


### Bug Fixes

* **cart:** invalidate caches after paid order ([fbeaf31](https://github.com/EdumyVietNam/EWebsite/commit/fbeaf310a08621ab1f6c0c0e5b3cb11d3822e417))
* **course-card:** use cover link and stable tags ([0ac3e3e](https://github.com/EdumyVietNam/EWebsite/commit/0ac3e3e3116cbbc7f66c8081004edc7df8436120))
* **course-detail:** link owned lessons in curriculum ([d7d915e](https://github.com/EdumyVietNam/EWebsite/commit/d7d915ed7c18b049ec0c813b030fb1803c62bd6f))
* **course:** derive ownership from enrolledAt ([eb92710](https://github.com/EdumyVietNam/EWebsite/commit/eb927109e7101f2c01ad64c045d06d1754597346))
* **exams:** allow natural browser back navigation and prevent reload loop ([93e250e](https://github.com/EdumyVietNam/EWebsite/commit/93e250eb41c222cff12b373367303e674f4a38f5))
* **exams:** enforce enrollment gate and per-user cache ([eb392f5](https://github.com/EdumyVietNam/EWebsite/commit/eb392f51e0502751e0de8f4207622d58e4929f55))
* **exams:** improve profile card layout and restore detail query fallback ([ad51f23](https://github.com/EdumyVietNam/EWebsite/commit/ad51f23b0c97674981fcc1e627580f5694c1a7e0))
* **exams:** prevent loading message flicker on exam start ([c6cbcf1](https://github.com/EdumyVietNam/EWebsite/commit/c6cbcf185033059bbcaba0c103a2fbf134bfc05b))
* **profile:** link enrolled lists to detail pages ([a2bcf3a](https://github.com/EdumyVietNam/EWebsite/commit/a2bcf3ad42ccd1347d437f9924df5b717d253c86))
* trigger new version ([0976b55](https://github.com/EdumyVietNam/EWebsite/commit/0976b55160de92ea4bcae1aecd362a06a4b18f8a))

## [1.18.0](https://github.com/EdumyVietNam/EWebsite/compare/v1.17.0...v1.18.0) (2026-09-28)


### Features

* **cards:** modernize course card cart action and harmonize hover lift ([a5cf135](https://github.com/EdumyVietNam/EWebsite/commit/a5cf1353118091b451f850dd7dbcb9763f20fe39))
* **exam-result:** navigate back to exam details instead of exam list ([cbbfbfd](https://github.com/EdumyVietNam/EWebsite/commit/cbbfbfd8a8a7aed7843d4ae9e4ed4956cdb2c8d9))
* restyle course detail/learn pages and add comment ratings ([e961cc5](https://github.com/EdumyVietNam/EWebsite/commit/e961cc5efffa9a8745c2540829b9a09495db3c04))


### Bug Fixes

* **exam-detail:** restructure rating summary to 2-row grid and fix star colors ([04f087f](https://github.com/EdumyVietNam/EWebsite/commit/04f087f11fa38b1738199a1053b6990f0751d97e))

## [1.17.0](https://github.com/EdumyVietNam/EWebsite/compare/v1.16.0...v1.17.0) (2026-09-28)


### Features

* add course detail ownership CTA, comments and learn page ([92864c2](https://github.com/EdumyVietNam/EWebsite/commit/92864c2f9c4721555a142ab88a1caa4aa86ad70e))
* add exam detail, take, history and result screens ([705cb4b](https://github.com/EdumyVietNam/EWebsite/commit/705cb4b61096fec15863611a53a042452eb080a1))
* add exam ratings, attempt abandon flow and review fixes ([d544114](https://github.com/EdumyVietNam/EWebsite/commit/d544114d35b8e98f1e8f16226f022e9ea2eb605a))
* redesign exam cards with purchase actions and exam price floor ([50146e4](https://github.com/EdumyVietNam/EWebsite/commit/50146e470e2a3d85f51cc8d6f4ab1a1761969f69))

## [1.16.0](https://github.com/EdumyVietNam/EWebsite/compare/v1.15.0...v1.16.0) (2026-09-27)


### Features

* add admin payment orders page and route ([7bafc9c](https://github.com/EdumyVietNam/EWebsite/commit/7bafc9c1a76cc87328adbc3ea9d0b88b37fe3932))
* add AI codex convention ([3fbbd56](https://github.com/EdumyVietNam/EWebsite/commit/3fbbd5653610f61cb29dc2e3a473aefaf78e964e))
* add AI opencode convention ([7776947](https://github.com/EdumyVietNam/EWebsite/commit/7776947d382754d102b0effc652ffd5b04ebcf98))
* add ApiErrorState component ([c5de099](https://github.com/EdumyVietNam/EWebsite/commit/c5de09915c9e8c93912df964e7090b7f6c755ebe))
* add instructor order detail view ([709d114](https://github.com/EdumyVietNam/EWebsite/commit/709d114c22852805f0ea8f8fb80ff9edc0dd48a3))
* add mark-all-as-read action to notification bell ([33d7653](https://github.com/EdumyVietNam/EWebsite/commit/33d7653cd41dbf3e9713ba54569a5ee66810d135))
* add mark-all-as-read notification API ([24d3862](https://github.com/EdumyVietNam/EWebsite/commit/24d38629af381baeb5631dd83cb00b744ac177e0))
* add notification bell widget ([cd7a426](https://github.com/EdumyVietNam/EWebsite/commit/cd7a426f0258f7a5d744f19da57368cc79ec8b4c))
* add notification unread-count API ([7f419f0](https://github.com/EdumyVietNam/EWebsite/commit/7f419f025dba9820863472d32709a2663d7c9efe))
* add payment history API contract ([a6f51f3](https://github.com/EdumyVietNam/EWebsite/commit/a6f51f32291f0a1de37f6d88d94b5e1a2717bc5b))
* add payment history route and navigation ([8226133](https://github.com/EdumyVietNam/EWebsite/commit/8226133274a80970a16104758e68938ba7cb2674))
* add payment history screen ([ba31a73](https://github.com/EdumyVietNam/EWebsite/commit/ba31a73fd23a9dea5de9ad8e1115115626196a09))
* add payment order management API contract ([348b222](https://github.com/EdumyVietNam/EWebsite/commit/348b222023b71b450dbe9d088c8c6afed6e75bc4))
* add payment orders locales ([fc7a81b](https://github.com/EdumyVietNam/EWebsite/commit/fc7a81bec3e885f98a69e8a879b5bed715b7e42b))
* add worker icon ([9f77565](https://github.com/EdumyVietNam/EWebsite/commit/9f77565038218987f24eb0e5f6cda113a7e4efaf))
* align course card layout with pinned bottom block and fair tags ([a7e6750](https://github.com/EdumyVietNam/EWebsite/commit/a7e67500aab1d3c1f849e349e02b98a0787e4975))
* extend notification payloads with template data ([6a1f6cd](https://github.com/EdumyVietNam/EWebsite/commit/6a1f6cde2242e82c7f3e20b972880cb1c40b59a5))
* integrate notification bell into layouts ([d37e44b](https://github.com/EdumyVietNam/EWebsite/commit/d37e44ba0d4d408a260f1f6a49a6aa3ea1299dd1))
* split buy now from add to cart on course list with cart focus ([9a9c856](https://github.com/EdumyVietNam/EWebsite/commit/9a9c8569dc431cc2bf6bafee663c52517bd05084))


### Bug Fixes

* drop free course flow and enforce 10k minimum price ([4542123](https://github.com/EdumyVietNam/EWebsite/commit/454212398f7130f083463093d217405f2d94c70a))
* global layout ([8c543a3](https://github.com/EdumyVietNam/EWebsite/commit/8c543a32659d568c45afb4c98b495a74e80f6f48))
* responsive layout on mobile ([7bb31d2](https://github.com/EdumyVietNam/EWebsite/commit/7bb31d295bd84255eab9b1b83e6b60e56afc816f))

## [1.15.0](https://github.com/EdumyVietNam/EWebsite/compare/v1.14.0...v1.15.0) (2026-09-26)


### Features

* add admin exam review page ([e5b6598](https://github.com/EdumyVietNam/EWebsite/commit/e5b65989ff6ed43f034ef2392a72b868fd4fca48))
* add course job tracker ([0eb4942](https://github.com/EdumyVietNam/EWebsite/commit/0eb4942b9377f42d2e26ce793bf017aa74fb4698))
* add document preview helper ([a47e04c](https://github.com/EdumyVietNam/EWebsite/commit/a47e04cbdd3c5013b712c1cd4ea049098fe2fb0b))
* add document preview to editor ([c17c070](https://github.com/EdumyVietNam/EWebsite/commit/c17c0702dec4742f081f36e1107fe2a051bf39cf))
* add exam lifecycle APIs ([83667f4](https://github.com/EdumyVietNam/EWebsite/commit/83667f470d4a8c0c6e2fce5446bffcac4bd9f2d7))
* add exam routes and navigation ([a5c2aef](https://github.com/EdumyVietNam/EWebsite/commit/a5c2aef7f51064ffa9e4b3350610ed4e315ff4fc))
* add instructor exam pages ([d197a4f](https://github.com/EdumyVietNam/EWebsite/commit/d197a4fdc5afb4f953b650da835c37ddbdb40984))
* add markdown article editor ([9a1eb16](https://github.com/EdumyVietNam/EWebsite/commit/9a1eb16e959935241680342639f30d9e783b71e6))
* add move question API ([acb48e5](https://github.com/EdumyVietNam/EWebsite/commit/acb48e543c71ec483d66998443f591cdf5b5b315))
* localize article editor ([1557995](https://github.com/EdumyVietNam/EWebsite/commit/15579954f5db503db689361bae50b9163d0be6c5))
* localize document preview ([7d49799](https://github.com/EdumyVietNam/EWebsite/commit/7d49799447b3a13a302117e76b1652a5955256e7))
* localize exam job tracking ([e64bc97](https://github.com/EdumyVietNam/EWebsite/commit/e64bc97e4e7f2ada9b0b61145c915c93953a1006))
* localize exam scoring changes ([cbdc8bb](https://github.com/EdumyVietNam/EWebsite/commit/cbdc8bb35aea7f63d667f577aee74ebb8c7e0d39))
* localize exams ([07eadce](https://github.com/EdumyVietNam/EWebsite/commit/07eadce6acafa8f2dd6f5ce21a410ee9b2f3014e))
* localize readiness dialog ([d0c9b1c](https://github.com/EdumyVietNam/EWebsite/commit/d0c9b1c7ee48a02b484659eb3c725d17b22706df))


### Bug Fixes

* fallback resources from course data ([936ff27](https://github.com/EdumyVietNam/EWebsite/commit/936ff2785a7f7265dabb8875a762e7b580129616))
* keep add button text white on course list ([756c194](https://github.com/EdumyVietNam/EWebsite/commit/756c19489a87381352ea2cd0ec7eb803f76cb4f1))
* keep primary button text white in course builder ([d17bf30](https://github.com/EdumyVietNam/EWebsite/commit/d17bf3046d10e4f7bf300e3b4b06e7c472e87b54))
* keep primary button text white in course section ([f005e82](https://github.com/EdumyVietNam/EWebsite/commit/f005e82342c0105b60f327f07d8756a4cec5a063))
* refresh readiness on open ([0127afb](https://github.com/EdumyVietNam/EWebsite/commit/0127afb040e56587112a715cacd6a0c1cebf6c8f))
* scope icon style to first span in course section ([8a0e746](https://github.com/EdumyVietNam/EWebsite/commit/8a0e746f49b1b558bd274cc28a09708586171b9b))
* simplify duration label ([821804f](https://github.com/EdumyVietNam/EWebsite/commit/821804f6ca3c1d50bada0858e8cc82148a12f6e3))
* use primary save action in lesson info card ([7e34a4d](https://github.com/EdumyVietNam/EWebsite/commit/7e34a4dda49eef18c5d2c4c80afbb66250933c94))

## [1.14.0](https://github.com/EdumyVietNam/EWebsite/compare/v1.13.0...v1.14.0) (2026-09-25)


### Features

* add admin and instructor report APIs ([5af0a52](https://github.com/EdumyVietNam/EWebsite/commit/5af0a5297dfdf3eee45493881013edec1af271f6))
* add admin course review page ([746687e](https://github.com/EdumyVietNam/EWebsite/commit/746687eba04eb46058aaa0866963c940e5aa8fa7))
* add admin dashboard page ([f0d21fa](https://github.com/EdumyVietNam/EWebsite/commit/f0d21fa24a811c849d456d85d47f7380747f224d))
* add admin dashboard translations ([072cd6a](https://github.com/EdumyVietNam/EWebsite/commit/072cd6a63ad4631d3236a717617540289b10633c))
* add catalog editor placeholders ([efc818f](https://github.com/EdumyVietNam/EWebsite/commit/efc818f1b984f84b7c31fb20cc8b4b216258ebc9))
* add checkbox to multi-select options ([3fec673](https://github.com/EdumyVietNam/EWebsite/commit/3fec6738899e2712d37b1ad3cf084d3750a08219))
* add course catalog selection and thumbnail tracking ([fb91907](https://github.com/EdumyVietNam/EWebsite/commit/fb9190795a92b712353c8b851ddddae4f88b78eb))
* add course review workflow APIs ([223d304](https://github.com/EdumyVietNam/EWebsite/commit/223d3042d5684aa961a54e2037066f7c3414b4a7))
* add design system preview page ([acc3913](https://github.com/EdumyVietNam/EWebsite/commit/acc39134ccd57ed705974c496ec6fbaf26543f81))
* add form input placeholders ([3f73eb2](https://github.com/EdumyVietNam/EWebsite/commit/3f73eb23e21a376ab222633ec6125bc97dd65a31))
* add instructor and admin course routes ([3dab381](https://github.com/EdumyVietNam/EWebsite/commit/3dab38166f2d679d97e4dce90bb2129983a5dd0f))
* add instructor course management pages ([4a4a418](https://github.com/EdumyVietNam/EWebsite/commit/4a4a418a4ef4443cf3b69561dafd29545c4af6a7))
* add instructor course query options ([3f34e1b](https://github.com/EdumyVietNam/EWebsite/commit/3f34e1b415270a017cf48ac36a8b96791c7e78ab))
* add instructor courses spotlight key ([3ea212f](https://github.com/EdumyVietNam/EWebsite/commit/3ea212f98cbb68416c679fd6b686892711cc2e8b))
* add instructor dashboard data layer ([21f2910](https://github.com/EdumyVietNam/EWebsite/commit/21f291070e1329a68b72a10044941b41e8970340))
* add instructor dashboard page ([22f5b65](https://github.com/EdumyVietNam/EWebsite/commit/22f5b65a1cf2dae5353041aa6b91bb8bb6e57c7b))
* add instructor revenue page ([b348745](https://github.com/EdumyVietNam/EWebsite/commit/b34874584890fb7ec766e5f7d79db54cfc1ae124))
* add placeholder translations ([f646be5](https://github.com/EdumyVietNam/EWebsite/commit/f646be57511be99d523d6b0a7dce75ec846f23d8))
* add province seed API ([fb042a5](https://github.com/EdumyVietNam/EWebsite/commit/fb042a5c5566d1e3927e4a38a06e309b2c218ed1))
* add select placeholders ([59f3e73](https://github.com/EdumyVietNam/EWebsite/commit/59f3e738a5e450c849f74aab3c318190ba06c30e))
* add shared form control components ([24321ef](https://github.com/EdumyVietNam/EWebsite/commit/24321efba2a7ee89de2cc8aef6e668955816dc22))
* add shared input number component ([6bcc42d](https://github.com/EdumyVietNam/EWebsite/commit/6bcc42deef2a4f487ab3ed8f1b2b952d9f520759))
* add shared pagination component ([7195cd0](https://github.com/EdumyVietNam/EWebsite/commit/7195cd0f903f1c2a9fce3f9ffc6fc7dd65a9c017))
* add system dashboard data layer ([f9308b1](https://github.com/EdumyVietNam/EWebsite/commit/f9308b15b1a9595393fa0afd8bea0bcc76caed99))
* add timeout progress border to toast ([6631d9b](https://github.com/EdumyVietNam/EWebsite/commit/6631d9b38e142cada65ec457faee4c8f2fe65106))
* add user hard delete ([f84327e](https://github.com/EdumyVietNam/EWebsite/commit/f84327e2e9576d4654fd0daf17359d6f0f6712a9))
* center dialog by default ([dec4f65](https://github.com/EdumyVietNam/EWebsite/commit/dec4f65c154f973969594133ae30166801931e53))
* enable cart item removal ([84d22c4](https://github.com/EdumyVietNam/EWebsite/commit/84d22c47e2f3c2efb4584f3027785ca5bbf4c876))
* localize admin course review ([68d824d](https://github.com/EdumyVietNam/EWebsite/commit/68d824d409a88c7211b20ffff936cb7af1d9d62f))
* localize instructor course forms and status ([19c389f](https://github.com/EdumyVietNam/EWebsite/commit/19c389f745b9476b1aa806cedbc430f631748b85))
* make AppSelect searchable by default ([e27fe2e](https://github.com/EdumyVietNam/EWebsite/commit/e27fe2edf739a791f964aca4325fedd37ac74f87))
* restrict dashboard to admin ([cd74095](https://github.com/EdumyVietNam/EWebsite/commit/cd7409548433925289f308a4bba4a2c0c00f60a8))
* restrict dashboard to instructor ([4ab84cc](https://github.com/EdumyVietNam/EWebsite/commit/4ab84ccc882846590db23b2cc594b260e71fb08a))
* restructure instructor sidebar navigation ([2bac563](https://github.com/EdumyVietNam/EWebsite/commit/2bac5631a26cab9db66edafe8861c2411efd7f9b))
* show lesson duration on course detail ([b35b5e0](https://github.com/EdumyVietNam/EWebsite/commit/b35b5e05e1d05ce9298778a8e7e76ee4c3fb5114))
* support manual ordering for sections and lessons ([4bf2b0f](https://github.com/EdumyVietNam/EWebsite/commit/4bf2b0fe13b1538840a1da852f81f53367a1683e))
* theme form controls with design tokens ([4e68eea](https://github.com/EdumyVietNam/EWebsite/commit/4e68eea129a344647b0a17ac0929512a565bb9bb))


### Bug Fixes

* align thumbnail upload contract ([7f31216](https://github.com/EdumyVietNam/EWebsite/commit/7f31216b61b251212332a579cc4bf5fffd743d6b))
* correct grading rule API route ([2ab8880](https://github.com/EdumyVietNam/EWebsite/commit/2ab88808df3ee627f5c421a17969f40d3a125c6f))
* require order in create section and lesson requests ([081e3de](https://github.com/EdumyVietNam/EWebsite/commit/081e3deabe1c6fe753fdc1431196b64de384548c))

## [1.13.0](https://github.com/EdumyVietNam/EWebsite/compare/v1.12.0...v1.13.0) (2026-09-22)


### Features

* add mentor and student story sections to home page ([b63e518](https://github.com/EdumyVietNam/EWebsite/commit/b63e51895de1841fd3a69105643abadd59cf3db0))
* add scroll reveal animations to home page ([89fc992](https://github.com/EdumyVietNam/EWebsite/commit/89fc992dbb02e105a1d550209b7425de5839e30e))
* add shared AppBreadcrumb component ([b5fa2b9](https://github.com/EdumyVietNam/EWebsite/commit/b5fa2b9f935cfa31f86e8d6bc19ff49c4e4b8e15))
* render shared breadcrumb in all layouts ([f933335](https://github.com/EdumyVietNam/EWebsite/commit/f9333350195ea35fdc56dba5ed44c9114f0f0bc6))

## [1.12.0](https://github.com/EdumyVietNam/EWebsite/compare/v1.11.0...v1.12.0) (2026-09-22)


### Features

* add course list and detail pages with catalog filters ([4cade0c](https://github.com/EdumyVietNam/EWebsite/commit/4cade0c2ad0102e93fb2903e7dcfcae569b7f7b0))

## [1.11.0](https://github.com/EdumyVietNam/EWebsite/compare/v1.10.0...v1.11.0) (2026-09-21)


### Features

* refactor exam category ui ([85e9f2d](https://github.com/EdumyVietNam/EWebsite/commit/85e9f2dec4fa02383b2b804c2016533ffe954ce3))
* refactor exam category ui ([aae46e2](https://github.com/EdumyVietNam/EWebsite/commit/aae46e24ed6c0600111e47ac4573433e3383abf2))


### Bug Fixes

* ghi log cho lỗi route ([410f3be](https://github.com/EdumyVietNam/EWebsite/commit/410f3bee0613ee6b226e3039f3af13ed63f05d3f))

## [1.10.0](https://github.com/EdumyVietNam/EWebsite/compare/v1.9.0...v1.10.0) (2026-09-21)


### Features

* **exams:** add public exams listing page ([b7d300f](https://github.com/EdumyVietNam/EWebsite/commit/b7d300f2b317154f9ea54bad59dbcbbe404bc319))

## [1.9.0](https://github.com/EdumyVietNam/EWebsite/compare/v1.8.0...v1.9.0) (2026-09-21)


### Features

* add shopping cart page with voucher and payment flow ([4f084d5](https://github.com/EdumyVietNam/EWebsite/commit/4f084d5509786f117a681fcb036fba0a57aecc6f))

## [1.8.0](https://github.com/EdumyVietNam/EWebsite/compare/v1.7.0...v1.8.0) (2026-09-21)


### Features

* add timeout option to upload API calls ([a8fa502](https://github.com/EdumyVietNam/EWebsite/commit/a8fa502a78a9cd3d9e7295f597d88355fb29d8dc))
* bổ sung bộ icon cho thương hiệu hợp tác ([7e66b04](https://github.com/EdumyVietNam/EWebsite/commit/7e66b04488a1f9f7235f74a78eeac22f86f21950))
* redirect logged-in users from home to role landing page ([6da7432](https://github.com/EdumyVietNam/EWebsite/commit/6da7432487a962fa63ea261b92bd2a9f7adb480b))
* rewrite home page with full landing sections ([5ad7682](https://github.com/EdumyVietNam/EWebsite/commit/5ad7682f23170f4a34e60d3f03451c4cf6bebaf3))


### Bug Fixes

* hard code height ([ce4da4e](https://github.com/EdumyVietNam/EWebsite/commit/ce4da4e0b714f634a1439b890260beedba2b83f3))

## [1.7.0](https://github.com/EdumyVietNam/EWebsite/compare/v1.6.0...v1.7.0) (2026-09-21)


### Features

* add admin instructor requests management page ([b197d13](https://github.com/EdumyVietNam/EWebsite/commit/b197d139da556bcc928728f358683068759a3672))
* add admin user roles and permissions page ([4cc84d4](https://github.com/EdumyVietNam/EWebsite/commit/4cc84d4682fae4ab2c82602726e0d1b585f95509))
* add admin users management page ([5498a10](https://github.com/EdumyVietNam/EWebsite/commit/5498a10222f82d24f417627f7a7fa80727ab4744))
* add revokeRole API endpoint and mutation ([9db948a](https://github.com/EdumyVietNam/EWebsite/commit/9db948aae5a4e04594331cdba174b677f2b2c3a4))
* add user management and permission entity layer ([3c5dc5a](https://github.com/EdumyVietNam/EWebsite/commit/3c5dc5acfec59a89a7a69eb4971bbc7d8bf7ea74))
* expand instructor request viewmodels for pagination detail ([8c6e1ed](https://github.com/EdumyVietNam/EWebsite/commit/8c6e1ed29ffd086d66baf979ee3d8fb95712af5d))

## [1.6.0](https://github.com/EdumyVietNam/EWebsite/compare/v1.5.0...v1.6.0) (2026-09-20)


### Features

* add admin course types page ([e2c8e21](https://github.com/EdumyVietNam/EWebsite/commit/e2c8e21e46b4f862a0f47131dfd7f2c2041f8475))
* add CatLevel catalog and enable level select in profile ([db376be](https://github.com/EdumyVietNam/EWebsite/commit/db376bedf84377308adb7b724d50f313ffdade68))
* add fillHeight prop to Table and unify shared table styles ([681ebf6](https://github.com/EdumyVietNam/EWebsite/commit/681ebf6e2391fd437ea757b57c282234adef179c))
* add generic catalog management system for all admin catalog pages ([f0545ce](https://github.com/EdumyVietNam/EWebsite/commit/f0545ce1e1bbf597a34e37ba99fe53216c38d010))
* add Instructor Application page and reorganize profile components ([819bc1f](https://github.com/EdumyVietNam/EWebsite/commit/819bc1fc9661e2320b51a24b65c1a39cc0fd510f))
* add InstructorRequest entity layer ([b7d9992](https://github.com/EdumyVietNam/EWebsite/commit/b7d99921d75d14a70b7cc43ca76b4e8a6ac887f5))
* add own-courses/exam pagination, course disable, and profile dashboard ([a190ed6](https://github.com/EdumyVietNam/EWebsite/commit/a190ed6268602045aa43a9dea52a40a365411a28))
* add Profile Courses and Exams pages ([f4fb0c7](https://github.com/EdumyVietNam/EWebsite/commit/f4fb0c7a40f146ca9ed6eeb5acbb0d41d1f657ec))
* add profile documents page ([a685ba1](https://github.com/EdumyVietNam/EWebsite/commit/a685ba120012dd29f84d0b50b5f72f4389b127a4))
* add Profile Information page ([71b819a](https://github.com/EdumyVietNam/EWebsite/commit/71b819aec7c7e7ecd4f8f117f66c5e0c7ea13832))
* add Profile Overview page with MetricCard component ([8de6c58](https://github.com/EdumyVietNam/EWebsite/commit/8de6c5810155110dabcea236159927bbd617558e))
* add rich footer to instructor layout ([9291be7](https://github.com/EdumyVietNam/EWebsite/commit/9291be756a805bffbccf77828c35b920b7f1b4e2))
* add shared Table, Tabs, Dialog, and Drawer components ([73d5b43](https://github.com/EdumyVietNam/EWebsite/commit/73d5b43227d708326246290a0459f0976cd838e3))
* add success type to toast system ([4ae2b68](https://github.com/EdumyVietNam/EWebsite/commit/4ae2b6800581591db11152ed6631a2de81e838f8))
* config public rorute policy ([643a978](https://github.com/EdumyVietNam/EWebsite/commit/643a978797da5808f049c66164c08eaff0f51ad6))
* enable profile information form with save and move getCurrent API ([9cf9ef7](https://github.com/EdumyVietNam/EWebsite/commit/9cf9ef76b5b53f1d87414d0f37a01e73712601e5))
* extend noPadding support to InstructorLayout ([eed3713](https://github.com/EdumyVietNam/EWebsite/commit/eed3713cb2af161f6ec2eb1467dc15ef233b8f94))
* extract DialogActions into shared Dialog component ([4dcf5f7](https://github.com/EdumyVietNam/EWebsite/commit/4dcf5f7a7d7e3f214ccc3b0f85af1c68bbaa45c7))
* extract shared CatalogDeleteDialog for admin catalog pages ([b8c56e5](https://github.com/EdumyVietNam/EWebsite/commit/b8c56e5ed398c18f19242bdf41e4351de5b5b2e3))
* extract shared ToggleSwitch component ([946170a](https://github.com/EdumyVietNam/EWebsite/commit/946170a3bc53e8fab42dc9c6f8d3d9669e0286f5))
* rewrite AdminLayout with dedicated sidebar navigation ([cbd79f5](https://github.com/EdumyVietNam/EWebsite/commit/cbd79f5213cc33e94c28d32272e1ef3b16923694))
* rewrite InstructorLayout with dedicated sidebar ([91ba499](https://github.com/EdumyVietNam/EWebsite/commit/91ba49993d8e13dfc14e0cc4b276164aedace40f))
* track document uploads via job progress API ([53bbded](https://github.com/EdumyVietNam/EWebsite/commit/53bbded5a2b2a1cf1639aa8e8c63d45c9bcdb689))


### Bug Fixes

* - base button height ([db0196e](https://github.com/EdumyVietNam/EWebsite/commit/db0196e5a1eca810d312f74eb2fce825ae8473ff))
* add box-sizing border-box to instructor layout content ([023d245](https://github.com/EdumyVietNam/EWebsite/commit/023d245474ae1470b46527903e704c742875274e))
* ĐỔI HÀNH VI CỦA UPLOAD AVATAR(ĐANG DÙNG TRICK) QUAY LẠI THÌ XEM COMMIT NÀY ([725628d](https://github.com/EdumyVietNam/EWebsite/commit/725628d094809de6ad180bb5ad9a551905f9f1af))
* make profile sidebar icon-only on narrow screens ([d21d23c](https://github.com/EdumyVietNam/EWebsite/commit/d21d23cc2b4ce862c04767f99e22eecaae7a604c))
* polish instructor sidebar nav sizing and drawer styling ([5615389](https://github.com/EdumyVietNam/EWebsite/commit/561538983bd1a04078203b798d7432bc82da9ac6))
* polish profile sidebar responsive nav with hover effects ([874c145](https://github.com/EdumyVietNam/EWebsite/commit/874c145bed62a9d543d945ba8b8ecda6d8570a73))
* refine instructor document check with requirement categories ([5922a27](https://github.com/EdumyVietNam/EWebsite/commit/5922a2768e3028edd7cef6316b43872bf8f62893))
* reload page after avatar refresh to sync profile state ([71f24a4](https://github.com/EdumyVietNam/EWebsite/commit/71f24a4d03495d4ee25bee31e58451ae2a49d2fd))
* screen responsive variable ([21eb232](https://github.com/EdumyVietNam/EWebsite/commit/21eb232099bc0be7c46ab935f1cab1cd7fbebf81))
* simplify admin footer styling and trim i18n copy ([e7d2cd4](https://github.com/EdumyVietNam/EWebsite/commit/e7d2cd4d6cfbc7e38a8beb631fbfd418f8abc06f))
* tighten instructor content padding and remove max-width ([d2fcc48](https://github.com/EdumyVietNam/EWebsite/commit/d2fcc48ac5e72236475bd4e83888c2c166856bdc))
* use toast.success for profile save confirmation ([02ed964](https://github.com/EdumyVietNam/EWebsite/commit/02ed964e5b3b773fc2254bf06066e508f8367482))

## [1.5.0](https://github.com/EdumyVietNam/EWebsite/compare/v1.4.0...v1.5.0) (2026-09-19)


### Features

* add button component ([4c5e848](https://github.com/EdumyVietNam/EWebsite/commit/4c5e848d7f42d7763a1761734a516acf43a725bf))
* add forgot-password and reset-password flow ([2a5977b](https://github.com/EdumyVietNam/EWebsite/commit/2a5977bac0a335869ad5627db0a9e65773a0d8cc))
* add Help Center page ([7145d64](https://github.com/EdumyVietNam/EWebsite/commit/7145d646ee739d76c7e8005325f9dd367618ea89))
* add Instructors landing page ([d4a604f](https://github.com/EdumyVietNam/EWebsite/commit/d4a604fe278e37cdffddbe21d1880e348297d26c))
* add left/right side columns to UserLayout ([bc46c56](https://github.com/EdumyVietNam/EWebsite/commit/bc46c56a4528eb1bb627aad28feaa4c11532437b))
* add leftSide/rightSide properties to route config types ([41f196c](https://github.com/EdumyVietNam/EWebsite/commit/41f196c284ee993278170776cd1ab871bc573327))
* add noPadding route config for full-bleed content ([17c38d6](https://github.com/EdumyVietNam/EWebsite/commit/17c38d6c6af013cd7a702aeeaaa03da591a05a2b))
* add route error page for lazy-load failures ([2b54a81](https://github.com/EdumyVietNam/EWebsite/commit/2b54a816bfb8d01d7cb35871dedc1365ca3f8ca8))
* rewrite Help Center with topics, articles, and FAQ ([91ce189](https://github.com/EdumyVietNam/EWebsite/commit/91ce1891198aa9b264cb481f55894e37b62b62ec))


### Bug Fixes

* polish help-center and instructors pages ([2e0f16a](https://github.com/EdumyVietNam/EWebsite/commit/2e0f16a78eb946e70dc719b0fed4368a8b68c90e))
* refine header flex sizing for navigation and search ([8fa0a97](https://github.com/EdumyVietNam/EWebsite/commit/8fa0a977321c45b06dabc651ab9663ae20ad56e3))

## [1.4.0](https://github.com/EdumyVietNam/EWebsite/compare/v1.3.0...v1.4.0) (2026-09-18)


### Features

* add google auth mutations ([3730880](https://github.com/EdumyVietNam/EWebsite/commit/3730880c166d050ff68fc49fa4f9efb7ca4fc5b7))
* add google oauth flow ([de1bf81](https://github.com/EdumyVietNam/EWebsite/commit/de1bf8111fee9577b96a262541321d31880c9cac))
* wire google login into ui ([98bb51e](https://github.com/EdumyVietNam/EWebsite/commit/98bb51e69cfdcb17e308cfe1c44cb4a306ee4e88))

## [1.3.0](https://github.com/EdumyVietNam/EWebsite/compare/v1.2.1...v1.3.0) (2026-09-18)


### Features

* add occupation catalog api ([f95ce2f](https://github.com/EdumyVietNam/EWebsite/commit/f95ce2f4957531d91f1c1b5ad4ec4837ba946837))
* add occupation to register ([4650d5c](https://github.com/EdumyVietNam/EWebsite/commit/4650d5c1260612e6f1622e1d510ea8b250d8bc92))
* make province and ward optional ([b262f22](https://github.com/EdumyVietNam/EWebsite/commit/b262f227d4b0d4e40d2beda3ae1d3e47f7422855))


### Bug Fixes

* navigate home from login logo ([d52081d](https://github.com/EdumyVietNam/EWebsite/commit/d52081dd71ea5965346244adfd9e8e7519334555))

## [1.2.1](https://github.com/EdumyVietNam/EWebsite/compare/v1.2.0...v1.2.1) (2026-09-17)


### Bug Fixes

* mising script in docker file ([cb75632](https://github.com/EdumyVietNam/EWebsite/commit/cb75632e50ddaefd1e36c139a41de38761f902d9))

## [1.2.0](https://github.com/EdumyVietNam/EWebsite/compare/v1.1.1...v1.2.0) (2026-09-17)


### Features

* add account menu to user layout ([9cb0f04](https://github.com/EdumyVietNam/EWebsite/commit/9cb0f04c615898bb31a08c392705db5d4f36a2a1))
* add centralized route config ([df4db65](https://github.com/EdumyVietNam/EWebsite/commit/df4db65e7796221b7470f8c7c779d3a2d1fab1d1))
* add get curent user infomatio ([07d9827](https://github.com/EdumyVietNam/EWebsite/commit/07d98275ee8689ca7bf5491b25d92e7bd82e3104))
* add icon lib generator ([dcf9ca4](https://github.com/EdumyVietNam/EWebsite/commit/dcf9ca4e10ca36c5f7c9921fd1261dbd06646b5c))
* add register flow ([f4958ac](https://github.com/EdumyVietNam/EWebsite/commit/f4958aca827d8f1d8eaadbdafffc691ffdee2103))
* add register routes ([744e25b](https://github.com/EdumyVietNam/EWebsite/commit/744e25be9db9cc315497207d4076df426f8bdfe5))
* add role dashboards and login redirect ([f8bc0aa](https://github.com/EdumyVietNam/EWebsite/commit/f8bc0aaa20a492fce74df67ed52d7e8178bee90c))
* add role-based landing path ([4a22f29](https://github.com/EdumyVietNam/EWebsite/commit/4a22f2922ce9959d811e243d99d51061d575608f))
* add user, admin, and instructor layouts ([23d0563](https://github.com/EdumyVietNam/EWebsite/commit/23d056377bcc60c57d944588a90336cf16a2370f))
* change default landing page ([609ef6f](https://github.com/EdumyVietNam/EWebsite/commit/609ef6f50f7054624f518c34875a8954169d16e2))
* custom hook logout ([fb12f64](https://github.com/EdumyVietNam/EWebsite/commit/fb12f64adc5029c0e5970a02f111dc04df0db0a0))
* custom useLocaleRoute ([73b3960](https://github.com/EdumyVietNam/EWebsite/commit/73b3960c1c74f6f83b6f020a19b717e9993b9173))
* define icons ([1e22aaf](https://github.com/EdumyVietNam/EWebsite/commit/1e22aaf429565c9e0855ccc9ca4bb62e313716a8))
* define toast notify cation ([a5b73ac](https://github.com/EdumyVietNam/EWebsite/commit/a5b73ac046a86cf115ac6711b4a995229b2f3aa3))
* define typography ([8d1624a](https://github.com/EdumyVietNam/EWebsite/commit/8d1624a3e0d6870a8c4aa37476d6070b10455b2c))
* enable register error toast ([c1b7ff4](https://github.com/EdumyVietNam/EWebsite/commit/c1b7ff4eef0665935a213e24955f946648910976))
* improve toast ui ([c57741e](https://github.com/EdumyVietNam/EWebsite/commit/c57741e6acc6e0bbe7ba8f781f1ef78d710d780e))
* link login to register ([27081a6](https://github.com/EdumyVietNam/EWebsite/commit/27081a62967ee6101054102ef8d89cc3156a86d7))
* load current user on login and bootstrap ([8287bda](https://github.com/EdumyVietNam/EWebsite/commit/8287bda62640dd1c17374ea2fe1d859e162bc029))
* login page ([e3175f2](https://github.com/EdumyVietNam/EWebsite/commit/e3175f2e3af8396748c60656199cc446282ca5fe))
* notenfound ([b4e40cf](https://github.com/EdumyVietNam/EWebsite/commit/b4e40cfc5dde78bad191b93c33c12d8f592db3da))
* route ([78cd7d6](https://github.com/EdumyVietNam/EWebsite/commit/78cd7d60e15233cf3996deded1706457a0e88476))
* stage auth session with current user ([944adc7](https://github.com/EdumyVietNam/EWebsite/commit/944adc73190b6ac964ec62913d2299765a6f13a5))


### Bug Fixes

* allow register page natural scroll ([326f189](https://github.com/EdumyVietNam/EWebsite/commit/326f189bf12b500d50a1c6300f385b1e945f71f4))
* ensure root fills viewport height ([d6e6def](https://github.com/EdumyVietNam/EWebsite/commit/d6e6def8897b665d3308551613169572861df829))

## [1.1.1](https://github.com/EdumyVietNam/EWebsite/compare/v1.1.0...v1.1.1) (2026-09-15)


### Bug Fixes

* resolve github  hardware CI ([f1261ae](https://github.com/EdumyVietNam/EWebsite/commit/f1261ae4903796634eb476802c158676b97b8f62))

## [1.1.0](https://github.com/EdumyVietNam/EWebsite/compare/v1.0.0...v1.1.0) (2026-09-15)


### Features

* add API service modules for auth, course, payment, system ([4d15b2d](https://github.com/EdumyVietNam/EWebsite/commit/4d15b2d07e19a99e5d0e77266d1e191c69c5857d))
* add auth session initializer and provider ([d1162d8](https://github.com/EdumyVietNam/EWebsite/commit/d1162d8b9161b399133a7db90e3cba7b8b7938d6))
* add auth store helpers and remove empty widget placeholders ([9e373b8](https://github.com/EdumyVietNam/EWebsite/commit/9e373b8e5629b1fe6e7d51c07f4bd8f63c4f2530))
* add auth Zustand store ([4a7d86f](https://github.com/EdumyVietNam/EWebsite/commit/4a7d86f64a686795684313f9c8bac17672ec1dc5))
* add backend-aligned entity types (models, DTOs, viewmodels) ([e24b7b4](https://github.com/EdumyVietNam/EWebsite/commit/e24b7b4f8a7fb5223e4bbb4458ffee1dce88e8ae))
* add domain enum constants ([78a5819](https://github.com/EdumyVietNam/EWebsite/commit/78a5819d1b6dd5fa6520c041108dc0c9bf5c34fd))
* add JWT decoding and auth role/policy types ([9cd36e6](https://github.com/EdumyVietNam/EWebsite/commit/9cd36e61716605362cf7534fecff00746bc7f98e))
* add login page with redirect support ([e6b1d3d](https://github.com/EdumyVietNam/EWebsite/commit/e6b1d3d258c54db6af08fc7897b16300833eb2fb))
* add multi-module API config ([7777736](https://github.com/EdumyVietNam/EWebsite/commit/777773619df9726f11d502985549bef7f6594cf3))
* add route guards (RequireAuth, RequirePolicy) ([5b2b1cb](https://github.com/EdumyVietNam/EWebsite/commit/5b2b1cbd0c166312c961e41b3f5f2a060969d7ea))
* add shared type definitions ([ee84a0c](https://github.com/EdumyVietNam/EWebsite/commit/ee84a0c058431bf4a525ba83c64c4cf2b28eb6c7))
* add TanStack Query keys and options factories ([519693b](https://github.com/EdumyVietNam/EWebsite/commit/519693b309810b562568d864bb94a306bae7f97f))
* add useAuthorization hook ([0350590](https://github.com/EdumyVietNam/EWebsite/commit/03505908b71ab6e53b6ee70f3a749efb3dab1ec7))
* enhance auth store with claims, roles, and session status ([66d1486](https://github.com/EdumyVietNam/EWebsite/commit/66d14861849d425e07f223e173b0f4721dae66ba))
* i18n configuration ([eecc3a9](https://github.com/EdumyVietNam/EWebsite/commit/eecc3a98bf4f2fc437ba6cccaf8558ab09d93ec1))
* implement API request layer with error handling and interceptors ([b51226b](https://github.com/EdumyVietNam/EWebsite/commit/b51226b7450daf890178c7d09dc01a0788b8729c))
* implement multi-client API layer with interceptors ([1b09607](https://github.com/EdumyVietNam/EWebsite/commit/1b09607a7e23ed73308ed901030fd352431bafde))
* wire auth session into app provider and router ([657281c](https://github.com/EdumyVietNam/EWebsite/commit/657281c3794720aaf3c296605a9827d9b6ea267d))

## 1.0.0 (2026-08-28)


### Features

* dockerize project ([ac980f6](https://github.com/EdumyVietNam/EWebsite/commit/ac980f60c318b18cafa3fc122ef1ae6bd2be7e91))
