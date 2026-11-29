# 사용자 중심 고도화 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**목표**: 증상 → AI가 분야·항목을 찾음 → 내 주변 병원(가까운 순과 가격) → 네이버·카카오 대중교통 길찾기로 이어지는 흐름을 만든다. 색과 면 규칙을 새로 맞추고, 모바일 첫 방문 안내를 둔다.

**구조**: 세 저장소에 걸친다.

- 백엔드는 이미 있는 `/api/hospitals/nearby`에 가격순 정렬을 더하고, AI 턴 요청에 위치와 프로필 요약을 실어 AI 서버로 넘긴다.
- AI 서버는 좌표를 지역 판정에만 쓴다.
- 프론트는 시안에서 고른 배치(홈 A, AI B, 목록 B, 상세 B, 안내 B)로 화면을 다시 짠다.

**기술**: Spring Boot(Java 21, JdbcTemplate, PostGIS), FastAPI(Python, pydantic, psycopg), Next.js 16, React 19, TanStack Query 5, zustand, Tailwind 4, next-intl, vitest(node 환경, `*.test.ts`만), lucide-react.

**Spec**: `docs/superpowers/specs/2026-11-29-user-centered-ux-design.md`. 실행하는 사람은 이 계획과 함께 반드시 읽는다.

## Global Constraints

- 브랜치는 이렇게 쓴다.
  - 프론트: `feature/user-centered-ux`. 이미 만들었고 `main`에서 땄다.
  - 백엔드: `dev`에서 `feature/nearby-price-sort-ai-context`를 딴다.
  - AI 서버: `dev`에서 `feature/user-context`를 딴다.
  - `mediprice-ai`의 추적하지 않는 `docs/`는 건드리지 않는다.
- 커밋 메시지, PR, 댓글에 Claude 서명(Co-Authored-By, Generated with)을 넣지 않는다. 메시지는 각 저장소의 기존 한국어 형식을 따른다.
- 주석은 중요한 것만 한 줄 TSDoc 또는 Javadoc으로 쓴다.
- 이모지는 쓰지 않는다. 아이콘은 lucide-react만 쓴다.
- 토큰 이름은 바꾸지 않고 값만 바꾼다(`docs/coding-convention.md` 8장).
- 프론트 커밋 전에 `pnpm check`를 통과한다. 백엔드는 `./gradlew test`, AI 서버는 `pytest`를 통과한다.
- AI는 병원을 추천하거나 순위를 매기지 않는다. 목록 정렬은 거리나 가격만 쓴다.
- 좌표는 언어 모델 프롬프트에 넣지 않는다.
- 건강 정보(나이대, 알레르기)는 사용자가 넣거나 "불러오기"를 누른 대화의 요청에만 싣는다. 서버는 저장된 프로필을 읽어 AI로 보내지 않는다.
- 위치는 약 1km 격자로 흐린 값만 보낸다(`coarsenLatLng`). 기기 위치를 쓸 때마다 `locationUsageMutations.record`를 부른다.
- "도보 N분" 같은 추정치는 보여 주지 않는다.
- DB 스키마는 바꾸지 않는다. 운영 PR(main) 병합, 배포, DB 반영은 운영자에게 묻는다.
- 버전 값: 의료 프로필 동의 버전을 `2026-11-29`로 올린다. 프론트 `LEGAL_DOCUMENT_VERSIONS.MEDICAL_PROFILE`과 백엔드 `CONSENT_MEDICAL_PROFILE_VERSION` 기본값을 함께 바꾼다. PRIVACY와 LOCATION 버전은 올리지 않는다.

## Review Focus

1. 위치를 쓰다가 다른 탭에서 위치 동의를 철회하는 경우. 항목의 내 주변 보기는 403을 받으면 지역 가격순 목록으로 돌아가야 하고 화면이 깨지면 안 된다. 테스트: F6 `resolveItemView`.
2. 좌표가 없는 병원에서 길찾기를 누르는 경우. 앱 스킴을 만들지 않고 웹 검색으로 열어야 한다. 테스트: F2 `buildDirections`.
3. 의료 프로필이 있지만 출생 연도와 알레르기가 비었거나, 옛 버전으로 동의한 경우. "불러오기"가 빈 요약을 보내면 안 되고, 옛 버전이면 재동의로 보내야 한다. 테스트: F8 `profileLoadState`, `summarizeProfile`.
4. 이미 홈 화면에 설치해서 연 경우(standalone)와 iOS(`beforeinstallprompt`가 오지 않음). 설치 안내가 다시 뜨면 안 되고, iOS에는 공유 메뉴 문구가 나와야 한다. 테스트: F9 `installHintKind`.
5. 가격순 정렬에서 최저가가 같은 병원이 여러 곳인 경우. 페이지를 넘겨도 순서가 흔들리면 안 된다(거리, ykiho 순). 테스트: B1 SQL 정렬 문자열.

## 실행 순서

1. **B1 → B2 → B3**: 백엔드를 dev에 배포한다. 배포는 운영자에게 묻는다.
2. **A1 → A2 → A3**: AI 서버를 dev에 배포한다. A3에는 B2가 필요하다(`needs` 전달).
3. **F1 → F2 → F3 → F4 → F5**: 프론트 중 백엔드 변경이 필요 없는 일이다. 1·2단계와 동시에 진행해도 된다.
4. **F6, F7, F8**: B1·B2·A2가 dev에 있어야 실제 데이터로 확인할 수 있다. 시작할 때 `pnpm api:generate`를 돌린다.
5. **F9 → F10**.

---

## Part B. 백엔드 (`mediprice-backend`, `feature/nearby-price-sort-ai-context`)

### Task B1: 주변 병원 가격순 정렬

**Files:**

- Modify: `src/main/java/com/mediprice/backend/domain/hospital/dto/NearbyCondition.java`
- Modify: `src/main/java/com/mediprice/backend/domain/hospital/nearby/NearbyHospitalQuery.java`
- Modify: `src/main/java/com/mediprice/backend/domain/hospital/HospitalService.java` (`searchNearby`)
- Modify: `src/main/java/com/mediprice/backend/global/swagger/HospitalApiDocs.java`
- Test: `src/test/java/com/mediprice/backend/domain/hospital/nearby/NearbyHospitalQueryTest.java`, `src/test/java/com/mediprice/backend/domain/hospital/HospitalServiceTest.java`

**Interfaces:**

- Produces:
  - `NearbyCondition`에 마지막 구성 요소 `@Pattern(regexp = "distance|price") String sort`를 더한다.
  - `boolean sortsByPrice()`: `"price".equals(sort)`일 때 true.
  - 쿼리 매개변수는 `sort=distance|price`이고, 없으면 distance다.

- [ ] **Step 1: 실패하는 테스트를 쓴다**
  - `NearbyHospitalQueryTest`의 `condition(...)` 도우미는 `sort` 인자를 받게 고친다. 기존 호출은 `null`을 넘긴다.
  - `search_sortByPrice_ordersByMinPriceThenDistance`: `condition("MX1220000", none, "price")`로 검색하면 목록 SQL이 `"order by min_price, distance, ykiho limit :limit offset :offset"`로 끝난다.
  - `search_defaultSort_ordersByDistance`: `sort=null`이면 SQL이 `"order by distance, ykiho limit :limit offset :offset"`로 끝난다.
  - `HospitalServiceTest.searchNearby_priceSortWithoutNpayCode_isInvalidInput`: `npayCode=null`, `sort="price"`이면 `BusinessException`이 나고 `errorCode`는 `CommonErrorCode.INVALID_INPUT`이다.
- [ ] **Step 2: 돌려서 실패를 확인한다**
  - 실행: `./gradlew test --tests '*NearbyHospitalQueryTest' --tests '*HospitalServiceTest'`
  - 기대: FAIL(컴파일 오류나 단언 실패).
- [ ] **Step 3: 구현한다**
  - `NearbyHospitalQuery.search`의 `order by` 절을 `condition.sortsByPrice() ? "min_price, distance, ykiho" : "distance, ykiho"`로 고른다.
  - `HospitalService.searchNearby`에서 가격 범위 검사 다음에 `sortsByPrice() && !hasNpayCode()`이면 `INVALID_INPUT`을 던진다.
  - Swagger 설명에 `sort`를 적는다.
- [ ] **Step 4: 돌려서 통과를 확인한다**
  - 같은 명령을 다시 실행한다. 기대: PASS.
  - PostGIS 테스트(`NearbyHospitalPostgisTest`)도 로컬 DB가 있으면 함께 돌린다.
- [ ] **Step 5: 커밋한다**
  - 메시지: `주변 병원 검색에 가격순 정렬(sort=price)을 더한다`

### Task B2: AI 턴 요청에 위치와 프로필 요약을 싣는다

**Files:**

- Create: `src/main/java/com/mediprice/backend/domain/ai/dto/AiTurnContext.java`, `.../ai/dto/AiTurnLocation.java`
- Modify: `.../ai/dto/AiChatTurnRequest.java`, `.../ai/AiTurnCommand.java`, `.../ai/AiService.java`, `.../ai/dto/AiChatTurnResponse.java`
- Test: `src/test/java/com/mediprice/backend/domain/ai/AiApiTest.java`(`FakeAiServer.requests()`로 보낸 본문을 확인), `AiServiceTest.java`

**Interfaces:**

- Produces (프론트 F8이 보낸다):
  - `AiChatTurnRequest(String input, Map state, @Valid @Nullable AiTurnContext context)`
  - `AiTurnContext(@Valid @Nullable AiTurnLocation location, @Nullable @Size(max = 200) String profile)`
  - `AiTurnLocation(@NotNull 위도 Double lat, @NotNull 경도 Double lng, @Size(max = 40) String label)`. 범위는 `KoreaCoordinates`를 쓴다.
  - `AiTurnLocation.coarsened()`: lat과 lng를 소수 둘째 자리로 반올림한 새 값을 돌려준다.
- Produces (AI 서버 A1이 받는다):
  - `AiTurnCommand(Map state, String input, @JsonProperty("profile_summary") String profileSummary, @JsonProperty("location") AiTurnLocation location)`
  - `@JsonInclude(NON_NULL)`이라 null인 값은 키를 빼고 보낸다.
- Produces (프론트가 받는다): `AiChatTurnResponse`에 `List<String> needs`를 더한다. 비어 있으면 `List.of()`이다. AI 서버의 `needs`를 그대로 읽는다.

- [ ] **Step 1: 실패하는 테스트를 쓴다**
  - `AiApiTest.turn_withContext_forwardsCoarsenedLocationAndProfile`
    - 입력: `{"input":"어깨가 아파요","context":{"location":{"lat":37.59876,"lng":126.91543,"label":"내 위치"},"profile":"40대, 알레르기: 페니실린"}}`
    - 기대: AI 서버가 받은 본문의 `location.lat`은 `37.6`, `location.lng`는 `126.92`, `location.label`은 `"내 위치"`, `profile_summary`는 `"40대, 알레르기: 페니실린"`이다.
  - `AiApiTest.turn_withoutContext_omitsKeys`: AI 서버가 받은 본문에 `location`과 `profile_summary` 키가 없다.
  - `AiApiTest.turn_locationOutsideKorea_isBadRequest`: `lat`이 `10.0`이면 400.
  - `AiApiTest.turn_profileTooLong_isBadRequest`: `profile`이 201자면 400.
  - `AiApiTest.turn_needs_passesThrough`: 가짜 AI 서버가 `"needs":["location"]`을 주면 응답 JSON의 `needs`가 `["location"]`이다.
- [ ] **Step 2: 돌려서 실패를 확인한다**
  - 실행: `./gradlew test --tests '*AiApiTest'`. 기대: FAIL.
- [ ] **Step 3: 구현한다**
  - `AiService.sendChatTurn`이 `AiTurnCommand`를 이렇게 만든다: `context == null ? null : context.profile()`, 그리고 `context == null || context.location() == null ? null : context.location().coarsened()`.
  - 서버에 저장된 의료 프로필은 읽지 않는다.
- [ ] **Step 4: 돌려서 통과를 확인한다**
  - 실행: `./gradlew test`. 기대: PASS.
- [ ] **Step 5: 커밋한다**
  - 메시지: `AI 상담 턴에 흐린 위치와 프로필 요약을 받아 AI 서버로 넘긴다`

### Task B3: 의료 프로필 동의 버전을 올린다

**Files:**

- Modify: `src/main/resources/application.yaml:160` (`${CONSENT_MEDICAL_PROFILE_VERSION:2026-11-29}`)
- Modify: `.env.example:39` 주석, 그리고 동의 버전이 적힌 운영 문서(`docs/` 안을 `2026-11-19`로 검색)
- Test: 기존 `MedicalProfile*Test`. 이전 버전 `2026-11-19`로 저장하면 409가 나는 경우를 더한다.

- [ ] **Step 1: 테스트를 쓴다**
  - `MedicalProfileServiceTest.save_withPreviousVersion_requiresConsent`: `consentVersion="2026-11-19"`이면 `MEDICAL_PROFILE_CONSENT_REQUIRED`가 난다.
- [ ] **Step 2: 값을 바꾸고 `./gradlew test`를 돌린다**
  - 기대: PASS.
- [ ] **Step 3: 커밋한다**
  - 메시지: `의료 프로필 동의 버전을 2026-11-29로 올린다(AI 불러오기 고지)`
- [ ] **Step 4: 운영자 확인을 받고 dev에 배포한다**
  - B1~B3을 묶은 PR을 dev로 연다. 병합과 배포는 묻고 한다.
  - dev 환경 변수에 `CONSENT_MEDICAL_PROFILE_VERSION`이 따로 박혀 있으면 함께 바꿔야 한다고 알린다.

---

## Part A. AI 서버 (`mediprice-ai`, `feature/user-context`)

### Task A1: 턴 입력에 위치를 받는다

**Files:**

- Modify: `app/pipeline/state.py`(`TurnRequest`, `TurnResponse`)
- Test: `tests/test_pipeline.py` 또는 `tests/test_api.py`(스키마 검증)

**Interfaces:**

- Produces:
  - `class TurnLocation(BaseModel)`: `lat: float`(33~39), `lng: float`(124~132), `label: str | None`(최대 40자).
  - `TurnRequest.location: TurnLocation | None = None`
  - `TurnResponse.needs: list[Literal["location"]] = []`

- [ ] **Step 1: 실패하는 테스트를 쓴다**
  - `test_turn_request_accepts_location`: `TurnRequest.model_validate({"input":"x","location":{"lat":37.6,"lng":126.92,"label":"내 위치"}})`의 `.location.lat == 37.6`이다.
  - `test_turn_request_rejects_location_outside_korea`: `lat=10`이면 `ValidationError`가 난다.
- [ ] **Step 2: `pytest tests -k turn_request -q`를 돌린다**
  - 기대: FAIL.
- [ ] **Step 3: 모델을 더한다**
- [ ] **Step 4: 같은 명령을 돌린다**
  - 기대: PASS.
- [ ] **Step 5: 커밋한다**
  - 메시지: `feat: 턴 요청에 흐린 위치를 받는다`

### Task A2: 말한 지명이 없으면 위치로 지역을 정한다(좌표는 프롬프트에 넣지 않음)

**Files:**

- Modify: `app/tools/regions.py`
  - `_NEAREST_SGGU_ANY_SQL`을 더한다. `_NEAREST_SGGU_SQL`에서 `sido_cd` 조건을 빼고, `select sido_cd, sggu_cd`로 바꾼다.
  - `nearest_area(lat, lng) -> tuple[str, str] | None`를 더한다.
  - `AreaResolver.from_point`를 더한다.
- Modify: `app/pipeline/turn.py`
  - `TurnPipeline.__init__`가 `resolve_point: PointFn | None = None`을 받는다.
  - `_update_area`에 위치 분기를 더한다.
- Modify: `app/main.py`: `resolve_point=resolver.from_point`로 연결한다.
- Test: `tests/test_regions.py`, `tests/test_pipeline.py`

**Interfaces:**

- Consumes: A1의 `TurnRequest.location`
- Produces:
  - `AreaResolver.from_point(lat: float, lng: float, label: str | None) -> Area | None`
  - 돌려주는 `Area`의 `place`는 `label or "내 위치"`, `lat`과 `lng`는 받은 값이고, `sido_code`와 `sggu_code`는 `nearest_area` 결과다.
  - `PointFn = Callable[[float, float, str | None], Awaitable[Area | None]]`

- [ ] **Step 1: 실패하는 테스트를 쓴다**
  - `test_from_point_uses_nearest_area`: `nearest`를 가짜로 바꿔 `("110000","110016")`을 주면 `Area.sggu_code == "110016"`, `place == "내 위치"`, `lat == 37.6`이다.
  - `test_from_point_none_when_no_hospital_nearby`: 가짜 nearest가 `None`을 주면 결과도 `None`이다.
  - `test_location_sets_area_when_no_place_stated`: 브리프 슬롯에 `place`가 없고 `request.location`이 있으면 결과 상태의 `area.sggu_code`가 가짜 값이다.
  - `test_stated_place_wins_over_location`: 브리프의 `place="수원역"`이면 `resolve_area`가 불리고 `from_point`는 불리지 않는다.
  - `test_coordinates_never_in_prompt`: 가짜 LLM이 받은 모든 프롬프트 문자열에 `"37.6"`과 `"126.92"`가 없다.
- [ ] **Step 2: `pytest tests/test_regions.py tests/test_pipeline.py -q`를 돌린다**
  - 기대: FAIL.
- [ ] **Step 3: 구현한다**
  - `_update_area`의 순서는 이렇다.
    1. 기존처럼 지명이나 지역 추정이 있으면 `resolve_area`를 쓴다.
    2. 그렇지 않고 `location`이 있고, `state.area`가 None이거나 이전 지역도 위치에서 온 것이면 `resolve_point`를 쓴다.
  - "이전 지역도 위치에서 온 것"은 `area.place`가 location의 label과 같은지로 판단한다.
  - `location`을 `_run`까지 넘긴다.
- [ ] **Step 4: 전체 테스트를 돌린다**
  - 실행: `pytest -q`. 기대: PASS.
- [ ] **Step 5: 커밋한다**
  - 메시지: `feat: 말한 지명이 없으면 흐린 위치로 지역을 정한다(좌표는 프롬프트에 넣지 않음)`

### Task A3: 위치가 필요하면 needs로 알리고, 프로필 요약 규칙을 더한다

**Files:**

- Modify: `app/pipeline/turn.py`(결과 턴 만들기), `app/pipeline/brief.py`(`_prompt` 지시문)
- Test: `tests/test_pipeline.py`, `tests/test_output_limits.py`

- [ ] **Step 1: 실패하는 테스트를 쓴다**
  - `test_result_without_area_needs_location`: 결과 턴이고 `state.area is None`이면 `response.needs == ["location"]`이다.
  - `test_result_with_area_needs_nothing`: 지역이 있으면 `response.needs == []`이다.
  - `test_profile_summary_in_brief_prompt`: `profile_summary="40대, 알레르기: 페니실린"`이면 brief 프롬프트에 그 문자열이 `[프로필 요약]` 아래에 있다.
- [ ] **Step 2: 실패를 확인한다**
- [ ] **Step 3: 구현한다**
  - brief 지시문에 "프로필 요약은 항목 고르기에만 참고하고, 이유 문장에 나이·알레르기를 쓰지 않는다"를 더한다.
  - 금지 표현 검사는 그대로 둔다.
- [ ] **Step 4: `pytest -q`와 기존 평가 세트를 돌린다**
  - 평가 세트 명령은 `docs/` 또는 `app/evaluation.py` 사용법을 따른다.
  - 기대: 테스트 PASS. 평가 점수가 기준보다 떨어지지 않아야 한다.
- [ ] **Step 5: 커밋하고 dev로 PR을 연다**
  - 메시지: `feat: 지역이 없는 결과 턴에 needs=location을 알리고 프로필 요약 지시를 더한다`
  - 배포는 묻는다.

---

## Part F. 프론트 (`mediprice-frontend`, `feature/user-centered-ux`)

UI는 vitest가 node 환경이라 컴포넌트 테스트가 없다. 순수 함수는 테스트로 고정하고, 화면은 각 Task 끝에서 `pnpm dev`와 Chrome으로 390·1024·1440px를 확인한다. 위치는 허용, 거부, 동의 안 함, 로그아웃 네 경우를 본다.

### Task F1: 색 토큰과 면 규칙

**Files:**

- Modify: `src/app/globals.css`
  - `--color-*` 값을 리브랜딩 값으로 바꾼다. 출처는 `git show feature/redesign-big-numbers:src/app/globals.css`이고, 값 목록은 스펙 4.2에 있다.
  - `--shadow-*`의 `rgb(15 46 92 / …)`와 `rgb(15 45 91 / …)`를 `rgb(22 32 43 / …)`로 바꾼다.
  - `--shadow-cta-glow`는 `rgb(26 95 216 / 0.28)`로 바꾼다.
- Modify: `src/features/auth/components/my-page-header.tsx`, `my-sub-page-header.tsx`(`bg-primary-tint`를 지운다), `my-side-nav.tsx`(`bg-surface` 판을 `bg-bg rounded-xl shadow-card`로), `src/app/(shell)/(sub)/my/medical-profile/_components/consent-field.tsx`(흰 카드 하나와 `divide-y divide-hairline` 목록으로)
- Modify: `rg -n "bg-primary-tint|bg-surface" src`로 찾은 나머지 중 규칙 1~3에 어긋나는 곳
  - 판단 기준은 이렇다. 바탕 띠나 카드 바탕으로 쓴 `bg-primary-tint`는 지운다. 버튼과 선택 상태의 tint는 남긴다.
- Modify: `src/app/manifest.ts`, `src/app/icon.tsx`, `opengraph-image.tsx` 안의 하드코딩된 옛 파랑과 남색이 있으면 새 값으로 바꾼다.
- Modify: `docs/coding-convention.md` 8장의 값 표

- [ ] **Step 1: 토큰 값을 바꾼다**
  - 대비 주석(AA 근거)은 새 값으로 다시 잰다. 같은 정의를 쓰는 대비 계산 테스트가 있으면 갱신한다(`rg -n "4.5|contrast" src --glob '*.test.ts'`).
- [ ] **Step 2: 면 규칙을 적용한다**
  - 위 파일과 검색 결과를 고친다. 띠를 지운 헤더는 `bg-surface` 페이지 위에 글자만 남긴다.
- [ ] **Step 3: 확인한다**
  - `pnpm check`를 통과한다.
  - Chrome에서 `/my/medical-profile`, `/my`, `/favorites`, `/`, `/items/<코드>`를 1440px과 390px로 본다. 기대: 바탕 하늘색 띠와 하늘색 카드가 없다.
- [ ] **Step 4: 커밋한다**
  - 메시지: `style: 리브랜딩 색 토큰과 한 가지 면 규칙을 적용한다`

### Task F2: 길찾기(네이버·카카오, 출발지, 앱 선택 기억)

**Files:**

- Modify: `src/features/hospitals/detail-links.ts`
- Create: `src/features/hospitals/directions.ts`(링크 고르기), `src/features/hospitals/directions-preference.ts`(localStorage)
- Create: `src/features/hospitals/components/directions-sheet.tsx`(`ResponsiveDialog` 사용)
- Modify: `src/features/hospitals/components/directions-button.tsx`(시트를 열거나 저장된 앱으로 바로 연다)
- Modify: `src/app/(shell)/(sub)/my/account/_components/account-view.tsx`("길찾기 앱 선택 지우기" 줄을 더한다)
- Modify: `src/i18n/messages/ko/common.json`(`common.directions.*`)
- Test: `src/features/hospitals/directions.test.ts`, `directions-preference.test.ts`, 기존 `detail-links` 테스트

**Interfaces:**

- Produces:
  - `type DirectionsApp = 'naver' | 'kakao'`
  - `buildNaverRouteScheme(dest: {lat;lng;name}, appname: string, origin?: LatLng | null): string`
    - origin이 있으면 `slat`, `slng`, `sname=내 위치`를 더한다.
  - `buildKakaoRouteScheme(dest: LatLng, origin?: LatLng | null): string`
    - 형식: `kakaomap://route?ep=<lat>,<lng>&by=PUBTRANS`. origin이 있으면 앞에 `sp=<lat>,<lng>`를 붙인다.
  - `buildKakaoWebUrl(dest: {lat;lng;name}): string`
    - 형식: `https://map.kakao.com/link/to/<encodeURIComponent(name)>,<lat>,<lng>`
  - `buildDirections(input: { app: DirectionsApp; name: string; query: string; position: LatLng | null; origin: LatLng | null; appname: string }): { scheme: string | null; web: string }`
  - `readDirectionsApp(): DirectionsApp | null`, `saveDirectionsApp(app: DirectionsApp | null): void`. 키는 `mediprice:directions-app`이다.
  - `DirectionsButton` props에 `origin?: LatLng | null`을 더한다. 나머지 props는 같다.

- [ ] **Step 1: 실패하는 테스트를 쓴다**
  - `buildKakaoRouteScheme({lat:37.6,lng:126.92}, {lat:37.59,lng:126.91})`의 결과는 `'kakaomap://route?sp=37.59,126.91&ep=37.6,126.92&by=PUBTRANS'`이다.
  - origin이 없으면 `sp`가 없다.
  - `buildNaverRouteScheme(dest, 'https://mediprice.app', origin)`의 쿼리에 `slat=37.59`, `slng=126.91`, `sname=내 위치`가 있다.
  - `buildDirections({..., position: null})`: `scheme === null`이다. naver면 `web`이 `buildNaverMapUrl(query)`이고, kakao면 `https://map.kakao.com/link/search/<query>`이다(Review Focus 2).
  - `readDirectionsApp()`: 저장값이 `'kakao'`면 `'kakao'`다. `'x'`이거나 localStorage가 예외를 던지면 `null`이다.
- [ ] **Step 2: `pnpm vitest run src/features/hospitals`로 실패를 확인한다**
- [ ] **Step 3: 구현한다**
  - 버튼 동작은 이렇다.
    - 저장된 앱이 있으면 바로 연다.
    - 없으면 시트를 연다. 시트에는 "<병원>까지 길찾기", "내 위치에서 대중교통으로 열어요", 두 앱 줄, "다음부터 고른 앱으로 바로 열기" 체크가 있다.
    - 모바일이 아니면 시트 대신 고른 앱의 웹 링크를 새 탭으로 연다.
  - 앱 대기 1.5초 폴백은 지금 코드를 그대로 쓴다.
- [ ] **Step 4: 통과를 확인한다**
  - `pnpm check`. 실제 기기 확인은 F6 끝에서 한 번에 한다.
- [ ] **Step 5: 커밋한다**
  - 메시지: `feat(directions): 카카오맵 길찾기와 출발지, 앱 선택 기억을 더한다`

### Task F3: 내 정보·관심 로딩 속도

**Files:**

- Modify: `src/features/auth/queries.ts`(`sessionQueries.current`의 `staleTime`)
- Modify: `src/app/(shell)/_components/use-nav-items.tsx`, 그리고 하단 탭과 상단 메뉴 링크 컴포넌트(미리 읽기)
- Modify: `src/app/(shell)/(tabs)/favorites/_components/favorites-view.tsx`(필요할 때만)
- Create: `docs/perf/2026-11-29-my-favorites.md`(측정 기록)

- [ ] **Step 1: 고치기 전 시간을 잰다**
  - 조건 1: `pnpm dev`, 로그인 상태, Chrome 네트워크 Fast 4G, 캐시 끔.
  - 조건 2: dev 백엔드를 보는 Vercel 미리보기 배포, 같은 네트워크 조건.
  - `/my`와 `/favorites`에 직접 들어갔을 때 문서 응답, hydrate, `/bff/session`, `/bff/api/users/me/favorites`의 시작과 끝 시간을 표로 적는다.
- [ ] **Step 2: 미리 읽기를 넣는다**
  - 탭이나 메뉴의 내 정보·관심 링크에 `onPointerEnter`/`onTouchStart`/`onFocus`가 오면 `queryClient.prefetchQuery(sessionQueries.current())`를 부른다.
  - 관심 링크라면 세션이 인증 상태일 때 `prefetchQuery(favoriteQueries.list())`도 부른다.
  - 세션 쿼리에 `staleTime: 60_000`을 준다. 단, 로그인·로그아웃·만료 처리에서 이미 `invalidate`나 `clear`를 하는지 확인하고, 하지 않으면 이 값은 넣지 않는다.
- [ ] **Step 3: 다시 재고 표에 적는다**
  - 판단 기준: hydrate 끝에서 목록이 보이기까지의 시간이 줄지 않았고, 대기의 절반 이상이 hydrate 전이면 그때 서버 미리 읽기(BFF 쿠키 → `HydrationBoundary`)를 운영자와 상의한다.
  - 이 Task에서는 서버 미리 읽기를 구현하지 않는다.
- [ ] **Step 4: `pnpm check`를 돌리고 커밋한다**
  - 메시지: `perf: 내 정보·관심 진입 전에 세션과 관심 목록을 미리 읽는다`

### Task F4: 홈(시안 A, 한 상자 두 방식)

**Files:**

- Create: `src/app/(shell)/(tabs)/_components/home-ask.tsx`
  - "어디가 불편하세요?" 상자를 만든다. `components/ui/segmented-control.tsx`로 "증상으로 물어보기 / 이름으로 찾기"를 전환한다.
  - 증상 쪽: 여러 줄 입력, 예시 칩 3개, "AI에게 물어보기" 버튼.
  - 이름 쪽: 기존 `HomeSearchForm`.
- Create: `src/app/(shell)/(tabs)/_components/field-list.tsx`
  - 5개 분야 행(이름과 대표 항목 설명)과 "내 주변 병원" 행(`/map`)을 둔다.
- Create: `src/features/map/components/location-chip.tsx`
  - 상단 바에 "<동> 근처" 또는 "내 위치 근처" 또는 "위치 설정"을 보여 준다. 누르면 위치 게이트를 연다.
  - 동 이름 역지오코딩은 빌더가 판단한다(스펙 6장). 키나 CSP가 없으면 "내 위치 근처"로 쓴다.
- Modify: `src/app/(shell)/(tabs)/page.tsx`
  - 순서: `HomeAsk`, `RecentItemChips`, `FieldList`, `PopularItems`, FAQ, 신뢰 영역.
  - `HowItWorks`와 `HomeHero`는 지운다. `knip`이 남은 파일을 알려 준다.
- Modify: `src/features/npay/catalog.ts`(분야별 `hintKey`), `src/i18n/messages/ko/home.json`
- Modify: `src/features/ai/conversation-store.ts`(첫 질문 넘겨받기)
- Test: `src/features/ai/conversation-store.test.ts`(있으면 갱신, 없으면 만든다)

**Interfaces:**

- Produces:
  - `conversationStore`에 `queueAsk(text: string, mode: 'send' | 'draft'): void`와 `takeQueuedAsk(): { text: string; mode: 'send' | 'draft' } | null`을 더한다. 값은 sessionStorage `mediprice:ai-queued-ask`에 둔다.
  - `/ai` 화면은 처음 그려질 때 `takeQueuedAsk()`를 부른다.
    - `send`면 기존 `send` 액션으로 보낸다. 오늘 남은 횟수, 확인 대화, 비용 안내 같은 기존 규칙을 그대로 지킨다.
    - `draft`면 입력창에만 채운다.
- Consumes: F8의 "내 상황" 판은 홈에서 바로 받지 않는다.

- [ ] **Step 1: 실패하는 테스트를 쓴다**
  - `queueAsk('어깨가 아파요','send')` 뒤 `takeQueuedAsk()`는 `{text:'어깨가 아파요', mode:'send'}`이고, 두 번째 호출은 `null`이다.
  - 앞뒤 공백만 있는 글은 큐에 넣지 않는다.
- [ ] **Step 2: 실패를 확인하고 구현한 뒤 통과를 확인한다**
  - 실행: `pnpm vitest run src/features/ai`.
- [ ] **Step 3: 홈 화면을 구성한다**
  - 시안 A(`../.superpowers/brainstorm/*/content/home.html`)의 순서와 문구를 따르되, 이모지 대신 lucide 아이콘을 쓴다.
- [ ] **Step 4: 확인한다**
  - `pnpm check`를 통과한다.
  - 390과 1440px에서 증상 입력 → `/ai`로 이동해 첫 턴이 한 번만 보내지는지, 새로고침해도 두 번 보내지 않는지 본다.
- [ ] **Step 5: 커밋한다**
  - 메시지: `feat(home): 증상·이름 두 방식 상자와 설명 붙은 분야 목록으로 홈을 바꾼다`

### Task F5: 분야 안내(칩 설명, 잘 모르겠어요, 항목 설명)

**Files:**

- Modify: `src/app/(shell)/(sub)/search/_components/category-header.tsx`
  - 홈 5개 분야의 하위 칩에 한 줄 설명을 붙인다. 끝에 "잘 모르겠어요" 칩을 둔다.
- Modify: `src/features/npay/catalog.ts`
  - 5개 분야 아래 소분류 코드별 설명 키 `subHints: Record<string, string>`를 더한다.
  - 코드 목록은 dev `GET /api/npay-items/categories`에서 그 중분류의 소분류를 읽어 정한다. 문구는 직접 쓴다.
- Modify: `src/app/(shell)/(sub)/items/[code]/_components/item-header.tsx`
  - `detailName`과 `description`을 보여 준다. 없으면 숨긴다.
- Modify: `src/i18n/messages/ko/search.json`, `items.json`
- Test: `src/app/(shell)/(sub)/search/_components/category-tree.test.ts`(있으면 갱신)

**Interfaces:**

- Consumes: F4의 `queueAsk(text, 'draft')`. "잘 모르겠어요"는 `"<분야 이름> 쪽이 궁금해요. "`를 초안으로 넣고 `/ai`로 간다. 바로 보내지 않는다. 횟수를 쓰지 않게 하기 위해서다.
- Produces: `subHintFor(code: string): string | null`

- [ ] **Step 1: 실패하는 테스트를 쓴다**
  - `subHintFor('<물리치료 소분류 코드>')`는 설명 문자열을 돌려준다.
  - 5개 분야 밖의 코드면 `null`이다.
- [ ] **Step 2: 구현하고 `pnpm vitest run`으로 통과를 확인한다**
- [ ] **Step 3: 확인한다**
  - `/search?category=physio`, 그리고 `description`이 있는 항목과 없는 항목 화면을 하나씩 본다.
- [ ] **Step 4: `pnpm check`를 돌리고 커밋한다**
  - 메시지: `feat(category): 홈 분야 하위 칩 설명과 '잘 모르겠어요'를 더하고 항목에 심평원 설명을 보여 준다`

### Task F6: 항목의 내 주변 목록(시안 B, 지도와 목록 시트)

**Files:**

- Run: `pnpm api:generate`. B1이 dev에 배포된 뒤 `sort`가 생성 타입에 들어간다.
- Modify: `src/features/map/queries.ts`
  - `NearbySearch`에 `sort?: 'distance' | 'price'`를 더한다. `toNearbyCondition`이 sort를 넘긴다.
- Create: `src/components/ui/map-sheet.tsx`
  - 지도 위 시트를 만든다. 높이는 세 단계(peek, half, full)이고 끌기와 키보드(위·아래 화살표)를 지원한다. 모바일 전용이다.
  - 지금 `/map`에 쓸 만한 부품이 있으면 그것을 옮겨 쓴다.
- Create: `src/app/(shell)/(sub)/items/[code]/_components/nearby-view.tsx`(지도, 시트, 정렬과 반경, 행)
- Create: `src/app/(shell)/(sub)/items/[code]/_components/item-view.ts`(보기 고르기 순수 함수)
- Create: `src/features/map/pin-price.ts`
- Modify: `src/app/(shell)/(sub)/items/[code]/page.tsx`, `_components/price-results.tsx`
  - 위치가 없을 때는 "내 위치로 가까운 병원 보기" 띠와 기존 목록을 보여 준다.
- Modify: `src/features/map/components/nearby-hospital-card.tsx`, `src/app/(shell)/(sub)/map/_components/selected-hospital-panel.tsx`
  - `DirectionsButton`을 더한다(F2). `origin`에는 기기 위치를 넘긴다.
- Test: `item-view.test.ts`, `src/features/map/pin-price.test.ts`, `src/features/map/queries.test.ts`

**Interfaces:**

- Consumes: B1의 `sort`, F2의 `DirectionsButton`(`origin`), 기존 `resolveLocationAccess`, `useGeolocation`, `withExactDistances`, `locationUsageMutations.record`
- Produces:
  - `formatPinPrice(won: number): string`. 예: 60000 → `'6만'`, 45000 → `'4.5만'`, 9000 → `'9천'`, 1250000 → `'125만'`.
  - `resolveItemView(input: { access: LocationAccess; geo: 'located' | 'denied' | 'unavailable' | 'outside' | 'pending' | 'idle'; consentRevoked: boolean }): 'nearby' | 'regional' | 'waiting'`
  - `toNearbyCondition({...,sort:'price'})`의 결과에 `sort:'price'`가 있다. `npayCode`가 없으면 sort를 빼고 거리순으로 보낸다.

- [ ] **Step 1: 실패하는 테스트를 쓴다**
  - `formatPinPrice`의 위 네 값.
  - `resolveItemView`
    - `{access:'ready', geo:'located', consentRevoked:false}`이면 `'nearby'`다.
    - `geo:'denied'`이면 `'regional'`이다.
    - `consentRevoked:true`이면 `'regional'`이다(Review Focus 1).
    - `access:'signedOut'`이면 `'regional'`이다.
    - `geo:'pending'`이면 `'waiting'`이다.
  - `toNearbyCondition`의 sort 전달과 npayCode가 없을 때의 제거.
- [ ] **Step 2: `pnpm vitest run`으로 실패를 확인한다**
- [ ] **Step 3: 구현한다**
  - 기본 정렬은 가까운 순이다. 반경 선택지는 `RADIUS_OPTIONS`를 쓴다.
  - 행에는 이름, 거리, 가격, 그리고 길찾기·전화(`toTelHref`)·상세 버튼을 둔다.
  - 시트를 올리면 맨 위에 항목 설명(F5)이 보인다.
  - 1024px 이상에서는 지도와 목록을 좌우로 둔다(`/map` 배치).
  - 위치를 처음 잡을 때 `locationUsageMutations.record`를 한 번 부른다.
- [ ] **Step 4: 확인한다**
  - `pnpm check`를 통과한다.
  - Chrome에서 위치 허용, 거부, 동의 안 함, 로그아웃 네 경우를 확인한다.
  - 실제 iOS와 Android 기기에서 네이버와 카카오 길찾기가 대중교통 경로로, 출발지를 넣은 채 열리는지 확인한다. 앱이 없을 때 웹 폴백도 확인한다. 결과를 PR에 적는다.
- [ ] **Step 5: 커밋한다**
  - 메시지: `feat(items): 내 주변 병원을 지도와 목록 시트로, 가까운 순과 가격순으로 보여 준다`

### Task F7: 병원 상세(시안 B, 지도와 정보 시트, 탭)

**Files:**

- Create: `src/features/hospitals/open-status.ts`
- Modify: `src/app/(shell)/(sub)/hospitals/[ykiho]/_components/hospital-detail.tsx`
  - 모바일(1024px 미만)은 위에 `HospitalAreaMap`, 아래에 `MapSheet`(F6)를 둔다.
  - 시트 첫 높이에는 이름, 종별과 거리, 진료 상태, `SelectedItemCard`가 보인다.
  - 시트를 올리면 탭(가격, 진료 시간, 위치, 후기)이 나온다. 기존 `section-nav.tsx`를 탭으로 바꾸고, `PriceList`, `OperatingSection`, `LocationSection`, `ReviewSection`을 다시 쓴다.
  - 데스크톱은 지금 배치를 유지한다.
- Modify: `hospital-header.tsx`(진료 상태 줄), 아래 고정 바(관심, 전화, 길찾기)
- Test: `src/features/hospitals/open-status.test.ts`

**Interfaces:**

- Produces: `openStatus(info: OperatingInfo, now: Date): { state: 'open'; until: string } | { state: 'closed' } | null`
  - 시간은 `Asia/Seoul` 기준으로 계산한다.
  - 시간을 알 수 없거나 형식이 틀리면 `null`이고, 이때는 줄을 숨긴다.
  - 점심시간은 `closed`로 본다.
  - 공휴일은 판정할 수 없으므로 일요일·공휴일 칸은 일요일에만 쓴다.

- [ ] **Step 1: 실패하는 테스트를 쓴다**
  - 평일 09:00~18:30인 병원
    - 화요일 14:00 KST이면 `{state:'open', until:'18:30'}`이다.
    - 화요일 19:00이면 `{state:'closed'}`다.
    - 점심이 13:00~14:00이면 13:30은 `{state:'closed'}`다.
  - 토요일 칸이 비었으면 토요일 10:00은 `null`이다.
  - 시간 문자열이 `'0900'`처럼 4자리여도 읽는다. 실제 응답 형식은 `operating-hours.ts`와 같게 맞춘다.
- [ ] **Step 2: 구현하고 `pnpm vitest run`으로 통과를 확인한다**
- [ ] **Step 3: 화면을 구성하고 확인한다**
  - 390px에서 확인한다: 시트 끌기, 탭 전환, 키보드 Tab 순서(본문이 지도보다 먼저, 1.5항 규칙 유지), 글자 200%.
  - 1440px에서는 회귀가 없는지 본다.
- [ ] **Step 4: `pnpm check`를 돌리고 커밋한다**
  - 메시지: `feat(hospital): 모바일 상세를 지도와 정보 시트·탭으로 바꾸고 진료 상태를 보여 준다`

### Task F8: AI 찾기("내 상황" 판, 불러오기, 경로, 내 주변 연결)

**Files:**

- Create: `src/features/ai/context.ts`(상황 값, 요약, 요청 본문)
- Create: `src/features/ai/components/situation-panel.tsx`(위치, 나이대, 알레르기 세 줄)
- Modify: `src/features/ai/api.ts`(`sendTurn`이 `context`를 받는다), `schemas.ts`(`needs`)
- Modify: `src/features/ai/conversation.ts`, `conversation-store.ts`
  - `Conversation`에 `context: SituationContext`를 더한다.
  - `restart`하면 비운다. sessionStorage에 함께 저장된다.
- Modify: `src/features/ai/components/ai-chat.tsx`(판을 위에 고정), `result-message.tsx`/`result-item-card.tsx`(경로 줄, 주변 2곳, "근처 N곳 더 보기" → `/items/<code>`의 내 주변 보기), `nearby-map-panel.tsx`(2곳으로 줄이고 `DirectionsButton`에 origin을 넘김)
- Modify: `src/i18n/messages/ko/ai.json`
- Test: `src/features/ai/context.test.ts`, `conversation.test.ts`(있으면 갱신)

**Interfaces:**

- Consumes: B2의 요청 형식 `context: { location?: {lat,lng,label}, profile?: string }`과 응답 `needs`, F4의 큐, F6의 내 주변 보기 URL, `medicalProfileApi`, `MEDICAL_CONSENT_VERSION`(F10에서 `2026-11-29`)
- Produces:
  - `type AgeBand = '10s'|'20s'|'30s'|'40s'|'50s'|'60s'|'70plus'|'none'`
  - `type SituationContext = { location: { lat: number; lng: number; label: string; source: 'device' } | null; ageBand: AgeBand | null; allergies: string }`
  - `ageBandFromBirthYear(birthYear: number | null, now: Date): AgeBand | null`
  - `summarizeProfile(ctx: Pick<SituationContext,'ageBand'|'allergies'>): string | null`
    - 예: `'40대, 알레르기: 페니실린'`. 둘 다 비면 `null`이다. 200자에서 자른다.
  - `toTurnContext(ctx: SituationContext): { location?: {lat;lng;label}; profile?: string } | undefined`
    - 위치는 `coarsenLatLng`를 거친다. 값이 하나도 없으면 `undefined`이다.
  - `profileLoadState(profile: MedicalProfile | null): 'none' | 'needsReconsent' | 'ready' | 'empty'`
    - 프로필이 없으면 `'none'`, `consentVersion !== MEDICAL_CONSENT_VERSION`이면 `'needsReconsent'`, 출생 연도와 알레르기가 모두 비었으면 `'empty'`, 그 밖은 `'ready'`.
  - `aiApi.sendTurn(input, state, { signal, context })`

- [ ] **Step 1: 실패하는 테스트를 쓴다**
  - `ageBandFromBirthYear(1984, new Date('2026-11-29'))`는 `'40s'`, `2015`는 `'10s'`, `1950`은 `'70plus'`, `null`은 `null`이다.
  - `summarizeProfile({ageBand:'40s', allergies:' 페니실린 '})`는 `'40대, 알레르기: 페니실린'`이다.
  - `summarizeProfile({ageBand:'none', allergies:''})`는 `null`이다(Review Focus 3).
  - `toTurnContext({location:{lat:37.59876,lng:126.91543,label:'내 위치',source:'device'}, ageBand:null, allergies:''})`의 결과는 `{location:{lat:<coarsen 값>, lng:<coarsen 값>, label:'내 위치'}}`이고 `profile` 키가 없다.
  - `profileLoadState`의 네 경우. 옛 버전 `'2026-11-19'`이면 `'needsReconsent'`다.
  - 리듀서에서 `restart`하면 `context`가 빈 값으로 돌아간다.
- [ ] **Step 2: `pnpm vitest run src/features/ai`로 실패를 확인한다**
- [ ] **Step 3: 구현한다**
  - 판의 위치 줄
    - "현재 위치 쓰기"는 `resolveLocationAccess`가 `ready`일 때만 기기 위치를 잡는다. 아니면 로그인 또는 위치 동의 대화로 보낸다.
    - 비회원에게는 "동네 이름은 대화에 적어 주세요" 안내를 보여 준다.
  - 나이대: `SegmentedControl` 또는 `RadioList`
  - 알레르기: 입력칸과 "프로필에서 불러오기". `profileLoadState`가 `needsReconsent`이면 "다시 동의하고 불러오기"를 보여 주고 `/my/medical-profile`로 보낸다.
  - 직접 입력한 건강 정보가 있으면 보내기 버튼 위에 한 줄로 알린다: "나이대와 알레르기는 이 대화의 분석에만 쓰고 저장하지 않아요".
  - 기기 위치를 실은 턴을 보낼 때마다 `locationUsageMutations.record`를 부른다.
  - 응답의 `needs`에 `'location'`이 있으면 판의 위치 줄을 강조하고 포커스를 옮긴다.
  - 결과 카드 위에 "증상 › 분야 <sdivName> › 항목 <이름>" 경로 줄을 둔다. `sdivName`은 카드가 이미 받는 항목 정보에서 쓴다.
- [ ] **Step 4: 확인한다**
  - `pnpm check`를 통과한다.
  - dev에서 비회원, 회원(동의 없음), 회원(위치 동의), 프로필 옛 버전, 새 버전 다섯 경우로 대화한다. 네트워크 탭에서 요청 본문에 고른 값만 실리는지 확인한다.
- [ ] **Step 5: 커밋한다**
  - 메시지: `feat(ai): '내 상황' 판으로 위치·나이대·알레르기를 받아 보내고 결과에 경로와 주변 병원을 붙인다`

### Task F9: 모바일 첫 방문 안내(시안 B)와 홈 화면 추가

**Files:**

- Create: `src/features/onboarding/tour.ts`(단계와 표시 조건), `src/features/onboarding/install-hint.ts`
- Create: `src/features/onboarding/components/tour.tsx`(밝혀 짚기), `install-hint.tsx`
- Modify: 대상 요소에 `data-tour="ask" | "location" | "fields"`를 단다(F4 컴포넌트)
- Modify: `src/app/(shell)/(tabs)/page.tsx`(투어를 끼운다), `src/app/(shell)/(tabs)/my/_components/my-home.tsx`("사용법 다시 보기")
- Modify: `src/i18n/messages/ko/home.json`
- Test: `tour.test.ts`, `install-hint.test.ts`

**Interfaces:**

- Produces:
  - `TOUR_STEPS = ['ask','location','fields','try'] as const`
  - `shouldShowTour(input: { isMobile: boolean; seen: boolean; forced: boolean }): boolean`
  - `installHintKind(input: { standalone: boolean; hasPromptEvent: boolean; isIos: boolean; dismissed: boolean }): 'prompt' | 'ios' | null`
  - 저장 키: `mediprice:tour-seen`, `mediprice:install-hint-dismissed`(localStorage)

- [ ] **Step 1: 실패하는 테스트를 쓴다**
  - `shouldShowTour`
    - `{isMobile:true, seen:false, forced:false}`이면 true.
    - `seen:true`이면 false.
    - `forced:true`이면 seen과 관계없이 true.
    - `isMobile:false`이면 false.
  - `installHintKind`
    - `standalone:true`이면 `null`.
    - `hasPromptEvent:true`이면 `'prompt'`.
    - `isIos:true`이고 이벤트가 없으면 `'ios'`.
    - `dismissed:true`이면 `null`.
- [ ] **Step 2: 구현하고 `pnpm vitest run src/features/onboarding`로 통과를 확인한다**
- [ ] **Step 3: 화면을 구성한다**
  - 막 위에 대상만 밝힌다(box-shadow 구멍). 각 단계에 짧은 설명, "n / 4", 건너뛰기, 다음을 둔다.
  - 마지막 단계 `try`
    - 문구는 "어디 한번 찾아볼까요?"이다.
    - 증상 상자에 "어깨가 아파서 팔을 못 들겠어요"를 채우고 그 버튼만 누를 수 있게 한다.
    - 비용 안내(`send-cost-hint`)를 보여 준다.
    - 사용자가 누르면 투어가 끝나고 F4 흐름대로 보낸다.
  - 끝나거나 건너뛰면 `installHintKind`에 따라 안내를 한 번 띄운다. `beforeinstallprompt`는 셸에서 잡아 둔다.
  - 포커스는 각 단계 설명에 가두고, Esc는 건너뛰기로 처리한다. `prefers-reduced-motion`을 따른다.
- [ ] **Step 4: 확인한다**
  - `pnpm check`를 통과한다.
  - 390px 시뮬레이터에서 첫 방문, 다시 방문(안 뜸), "사용법 다시 보기", 그리고 iOS Safari의 standalone과 브라우저를 확인한다.
- [ ] **Step 5: 커밋한다**
  - 메시지: `feat(onboarding): 실제 홈을 짚어 주는 첫 방문 안내와 홈 화면 추가 안내를 더한다`

### Task F10: 법률 문구와 동의 버전

**Files:**

- Modify: `src/config/legal.ts`(`MEDICAL_PROFILE: '2026-11-29'`), `src/config/legal-facts.json`(`ai.medicalProfileSentToProvider`는 `"onLoad"` 값을 받게 하고, 스키마도 함께 고친다)
- Modify: `src/i18n/messages/ko/legal.json`
  - `aiProfile` select에 `onLoad` 문구를 더한다: "AI 찾기에서 '프로필에서 불러오기'를 누른 대화에만 나이대와 알레르기 요약을 외부 언어 모델 제공자에게 보냅니다."
  - 처리 목적의 AI 찾기 항목과 국외 이전 표 AI 행(`items`)에 "사용자가 입력하거나 불러온 나이대·알레르기"를 더한다.
  - "주변 병원 찾기" 항목에 "AI 찾기에서도 같은 방식으로 쓰고, 좌표는 지역 판정에만 쓰며 언어 모델에는 보내지 않음"을 더한다.
  - storage 문단에 첫 방문 안내 기록과 길찾기 앱 선택(localStorage)을 더한다.
- Modify: `src/i18n/messages/ko/mypage.json`(의료 프로필 동의의 수집·이용 목적을 스펙 4.5 문구로)
- Modify: `docs/legal-launch-checklist.md`(운영자 확인: 처리방침 변경 고지 방식과 PRIVACY 버전을 그대로 둘지, 외부 모델의 국외 이전·위탁 고지)
- Test: `src/config/legal-config.test.ts`(또는 있는 legal 테스트)

- [ ] **Step 1: 실패하는 테스트를 쓴다**
  - `LEGAL_DOCUMENT_VERSIONS.MEDICAL_PROFILE === '2026-11-29'`이다.
  - `legalFactsSchema`가 `ai.medicalProfileSentToProvider: 'onLoad'`를 받는다.
- [ ] **Step 2: 구현하고 `pnpm check`와 `pnpm launch:check`를 돌린다**
  - `launch:check`는 운영자 값이 비어 있어 실패하는 것이 정상일 수 있다. 실패 목록이 이번 변경 전과 같은지만 확인한다.
- [ ] **Step 3: 확인한다**
  - `/privacy`, `/my/medical-profile`을 본다. 옛 버전으로 동의한 계정은 저장할 때 다시 동의하라고 나오는지, AI 판에서는 `needsReconsent`인지 본다.
- [ ] **Step 4: 커밋한다**
  - 메시지: `docs(legal): AI 불러오기와 위치 처리를 처리방침·의료 프로필 동의에 적고 동의 버전을 올린다`
- [ ] **Step 5: 브랜치 마무리**
  - superpowers:finishing-a-development-branch를 따른다.
  - PR은 `main` 대상으로 열되 병합은 묻는다. 백엔드 B3과 같은 날 배포되어야 한다(버전이 맞지 않으면 프로필 저장이 409).
