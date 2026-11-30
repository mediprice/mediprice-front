# 법적 고지 출시 체크리스트

`/terms`(이용약관), `/privacy`(개인정보 처리방침), `/location-terms`(위치기반서비스 이용약관), `/policy/reviews`(후기 운영정책)의 문구는 `src/i18n/messages/ko/legal.json`에, 운영자가 정할 사실 값은 `src/config/legal-facts.json`에 있다. 문서 버전은 `src/config/legal.ts`의 `LEGAL_DOCUMENT_VERSIONS`이며 백엔드 동의 기록과 같은 키(`TERMS`, `PRIVACY`, `LOCATION`, `REVIEW_POLICY`, `MEDICAL_PROFILE`)를 쓴다.

## 출시 전에 할 일

1. **법률 검토(필수)**: 지금 문구는 구현된 기능을 바탕으로 쓴 초안이다. 출시 전에 개인정보·의료광고·약관 규제에 익숙한 전문가의 검토를 받는다. 이 안내는 사용자 화면에 보이지 않는다.
2. `legal-facts.json`의 `null`을 모두 채운다. `null`인 값은 화면에 "운영자 확정 필요"로 보이고(푸터는 줄째 숨김), `pnpm launch:check`가 실패한다.
   - 해당 없는 값(사업자등록번호, 전화, 대표자, 보호책임자 직책)은 `false`로 둔다.
   - `processors`는 실제로 쓰는 업체만 남긴다(`task`: `database` `webHosting` `apiHosting` `llmGateway` `llmModel`). `countries`가 `KR`뿐이면 국외 이전 표에서 빠진다.
   - 위치 약관: `locationService.reportNumber`(위치기반서비스사업 신고번호, 신고는 운영자가 직접 하며 이 코드가 대신하지 않는다), `retention.locationUsageDays`(위치 이용 기록 보관 일수, 백엔드 `RETENTION_LOCATION_USAGE_DAYS`와 같은 값), `effectiveDates.LOCATION`(시행일).
   - `retention.reviewOnWithdrawal`: 백엔드는 지금 탈퇴해도 후기를 남기고 작성자만 비운다(`anonymize`). 마이페이지 탈퇴 안내 문구와 맞춘다.
3. `pnpm launch:check`가 통과하는지 확인한다.
4. 문서를 고치면 `LEGAL_DOCUMENT_VERSIONS`의 날짜와 시행일을 올리고, 개인정보 처리방침의 변경 이력 표(`src/app/(shell)/(sub)/privacy/_components/closing-sections.tsx`)에 줄을 더한다. 백엔드 `app.consent.versions.*`도 같은 값으로 올린다. 다르면 동의 저장이 409(`CONSENT_VERSION_OUTDATED`)로 실패하고, 동의 화면은 새로고침을 권한다.

## 동의와 고지가 보이는 곳

- **필수 동의**(`/consent`, `features/auth/components/required-consent-form.tsx`): 첫 로그인 뒤와 `/users/me`의 `requiredConsentsMissing`이 true일 때. 이용약관, 개인정보 수집·이용(항목·목적·보유 기간 표와 거부 권리), 만 `minimumAge`세 이상(`null`이면 14세로 묻는다). 표의 문구는 `auth.consent.summary`에 있어 처리방침 2·3항과 함께 고친다.
- **건강 정보 동의**(`/my/medical-profile`): 목적·항목·보유 기간·거부 권리와 불이익. 목적 문장은 `ai.medicalProfileSentToProvider`를 따른다.
- **AI 찾기 안내**(첫 전송·첫 음성 입력 전): 외부 AI 업체는 `processors`의 `llmGateway`·`llmModel`, 학습 이용은 `ai.providerTrainingUse`. 이 값이나 안내 문구를 바꾸면 `features/ai/ai-notice.ts`의 `AI_NOTICE_VERSION`을 올려 다시 보이게 한다.
- **권리침해 신고**(`/hospitals/[ykiho]/review/[reviewId]/claim`, `features/claims/components/claim-privacy-notice.tsx`): 신청인 이름·이메일의 목적·항목·보유 기간(`retention.rightsClaimDays`)·거부 권리를 알리고 동의를 받는다. 안내 문구(`claims.notice`)를 고치면 `CLAIM_PRIVACY_NOTICE_VERSION`과 backend `CLAIMS_PRIVACY_NOTICE_VERSION`을 함께 올린다. 처리 흐름은 후기 운영정책 3·4항, 수집 항목은 처리방침 1~4항에 같은 내용으로 쓴다.
- **현재 위치**(`/location-terms`): 로그인 회원이 위치정보 이용에 동의하고 브라우저 권한을 허용했을 때만 쓴다. 서버에는 약 1km로 흐린 좌표만 로그인 없이 보내고 저장하지 않으며, 위치를 쓴 시각·목적만 회원 번호와 함께 보관 기간 동안 기록한다(탈퇴 뒤에도). 약관 문구와 신고번호, 보관 기간, 흐린 좌표가 개인위치정보인지는 운영자와 법률 검토가 정한다(`docs/coding-convention.md` 13.5).

## 2026-11-29 사용자 중심 고도화로 바뀐 것 (운영자 확인 필요)

설계: `docs/superpowers/specs/2026-11-29-user-centered-ux-design.md` 4.5.

- **건강 정보 동의 버전**: `MEDICAL_PROFILE`을 `2026-11-29`로 올렸다(백엔드 `CONSENT_MEDICAL_PROFILE_VERSION` 기본값도 같은 날짜). 목적 문장은 `ai.medicalProfileSentToProvider: "onLoad"`를 따라 "AI 찾기에서 '프로필에서 불러오기'를 누른 대화에만 나이대와 알레르기 요약을 보낸다"로 바뀐다. 기존 동의자는 다시 동의해야 불러오기를 쓸 수 있고 프로필 저장도 409가 난다. 프론트와 백엔드를 같은 날 배포한다.
- **처리방침 문구**: AI 찾기 목적과 국외 이전 표의 전송 항목에 "이용자가 입력하거나 불러온 나이대·알레르기"를, 주변 병원 찾기에 "AI 찾기에서도 같은 방식으로 흐린 위치를 쓰고 좌표는 지역 판정에만 쓴다"를, 브라우저 저장소 문단에 첫 방문 안내 표시·길찾기 앱 선택·AI "내 상황"을 더했다.
- **결정할 것**
  - 처리방침 변경을 어떻게 알릴지, 그리고 `PRIVACY` 버전을 올릴지. 올리면 모든 회원이 필수 동의를 다시 하게 된다. 지금은 올리지 않았다.
  - 변경 이력 표(`closing-sections.tsx`)에 줄을 더할 시행일.
  - 나이대·알레르기가 외부 언어 모델 제공자에게 가는 것이 기존 국외 이전 고지(AI 찾기 입력)로 충분한지. AI 찾기 안내 문구에 이 항목을 더하면 `AI_NOTICE_VERSION`을 올린다.
  - 위치를 AI 찾기에도 쓰는 것을 기존 위치 동의 범위로 볼지(설계에서는 같은 목적으로 보고 위치 약관 버전을 올리지 않았다).

## 2026-11-30 Cloudflare 웹 분석 고지 (운영자 확인 필요)

도메인 앞단의 Cloudflare가 웹 분석 스크립트를 넣으므로(`src/config/security-headers.ts`) 처리방침 1·6·7·13항에 더했다. `processors`의 `webAnalytics`가 위탁·국외 이전 표에 나온다. 문구는 Cloudflare 공식 문서에 적힌 사실만 썼다.

- 출처
  - 수집하지 않는 것·목적: <https://developers.cloudflare.com/web-analytics/about/>, <https://developers.cloudflare.com/web-analytics/data-metrics/data-origin-and-collection/>
  - 항목(국가·경로·referrer·기기·브라우저·OS): <https://developers.cloudflare.com/web-analytics/data-metrics/dimensions/>
  - 쿼리 문자열 미기록, 전송 시점, 원본 7일 보관: <https://developers.cloudflare.com/web-analytics/faq/>
  - 쿠키·localStorage·핑거프린팅을 쓰지 않음: <https://blog.cloudflare.com/free-privacy-first-analytics-for-a-better-web/>
  - 회사·연락처, 고객 사이트 이용자의 IP 주소 처리: <https://www.cloudflare.com/privacypolicy/> (End Users, 19. Contact)
- **결정할 것**
  - `countries`: Cloudflare 문서는 웹 분석 데이터를 어느 나라에 두는지 밝히지 않는다. 본사는 미국이다. 운영자가 정한다.
  - `retention`: 문서에는 "샘플링하지 않은 원본은 7일 보관, 그 뒤 약 10%로 집계"와 "최근 6개월 조회 가능"만 있고 삭제 시점이 없다. 운영자가 정한다.
  - `PRIVACY` 버전을 올릴지와 변경 이력 표의 시행일. 지금은 올리지 않았다(11-29 변경과 같은 판단).
