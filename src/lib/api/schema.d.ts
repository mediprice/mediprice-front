/* eslint-disable */
// 자동 생성 파일입니다. 직접 수정하지 말고 `pnpm api:generate`로 갱신하세요.
export interface paths {
    "/api/users/me/medical-profile": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * 내 의료 프로필 조회
         * @description 내 의료 프로필을 조회합니다. consentVersion·consentedAt은 유효한 건강 정보 수집·이용 동의의 버전과 시각이며, 동의 기록 없이 저장된 예전 프로필이면 null입니다. 저장한 적이 없으면 404 MEDICAL_PROFILE_NOT_FOUND입니다.
         */
        get: operations["get"];
        /**
         * 내 의료 프로필 저장
         * @description 내 의료 프로필을 저장합니다. 없으면 만들고, 있으면 통째로 교체합니다. 건강 정보는 민감정보라 별도 동의가 필요합니다. 사용자가 체크한 동의 문서의 버전을 consentVersion으로 보내면 MEDICAL_PROFILE 동의를 같은 트랜잭션에서 기록합니다(이미 동의 중이면 처음 동의 시각 유지). consentVersion이 없으면 400 INVALID_INPUT, 현재 버전(GET /api/users/me/consents의 MEDICAL_PROFILE.currentVersion)과 다르면 409 MEDICAL_PROFILE_CONSENT_REQUIRED입니다.
         */
        put: operations["save"];
        post?: never;
        /**
         * 내 의료 프로필 삭제
         * @description 내 의료 프로필을 삭제합니다. 동의 기록은 남으므로, 동의까지 철회하려면 DELETE /api/users/me/consents/MEDICAL_PROFILE을 사용합니다(프로필도 함께 삭제).
         */
        delete: operations["remove"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/users/me/location-usages": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * 위치 이용 기록
         * @description 현재 위치를 쓸 때마다 호출해 이용 사실을 남깁니다. 좌표는 받지도 저장하지도 않고 회원·목적·동의 버전·시각만 저장합니다. 현재 버전의 LOCATION 동의가 없으면 403 LOCATION_CONSENT_REQUIRED(철회했거나 동의 후 버전이 바뀐 경우 포함)이며 이때는 위치를 쓰면 안 됩니다. purpose가 없거나 모르는 값이면 400 INVALID_INPUT입니다. 회원이 탈퇴해도 기록은 남습니다.
         */
        post: operations["recordLocationUsage"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/users/me/favorites/{ykiho}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * 병원 찜
         * @description 병원을 찜합니다. 이미 찜했어도 204를 돌려주고, 없는 병원이면 404입니다.
         */
        post: operations["add"];
        /**
         * 병원 찜 해제
         * @description 찜을 해제합니다. 찜하지 않은 병원이어도 204를 돌려줍니다.
         */
        delete: operations["remove_1"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/users/me/consents": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * 내 동의 현황 조회
         * @description 항목별로 현재 버전, 현재 버전 동의 여부, 동의가 유효한 가장 최근 버전과 시각, 다시 동의가 필요한지를 돌려줍니다. requiredConsentsMissing이 true면 필수 항목 중 현재 버전에 동의하지 않은 것이 있습니다 (가입 직후이거나 약관이 바뀐 경우). 같은 값이 GET /api/users/me 응답에도 있습니다.
         */
        get: operations["getConsents"];
        put?: never;
        /**
         * 동의 저장
         * @description 항목별 동의(agreed=true) 또는 거부·철회(agreed=false)를 저장하고 바뀐 동의 현황을 돌려줍니다. version은 화면에 보여 준 문서의 버전이며 currentVersion과 같아야 합니다. 이미 동의한 항목을 다시 보내도 처음 동의한 시각은 바뀌지 않습니다. 필수 항목에 false를 보내면 400 CONSENT_WITHDRAWAL_NOT_ALLOWED, MEDICAL_PROFILE에 false를 보내면 철회와 같아 의료 프로필이 삭제됩니다. 요청 IP와 User-Agent를 동의 근거로 함께 저장합니다.
         */
        post: operations["saveConsents"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/reviews/{reviewId}/reports": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * 후기 신고
         * @description 없는 후기면 404, 내 후기면 400, 이미 신고했으면 409입니다.
         */
        post: operations["report"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/reviews/{reviewId}/claims": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * 권리침해 신고
         * @description 후기에 대한 권리침해 신고를 접수하고 후기를 바로 임시조치(숨김)합니다. 로그인하지 않아도 되며, 로그인했으면 회원 번호를 함께 남깁니다. agreement는 true여야 하고(아니면 400), privacyNoticeVersion은 GET /api/claims/privacy-notice의 버전과 같아야 합니다(아니면 409). 이미 임시조치 중인 후기면 신고만 추가되고 기한은 늘지 않습니다. 같은 신청인의 이전 신고가 기각되어 다시 공개된 후기면 숨기지 않고 접수만 해 관리자가 확인합니다(응답 형식은 같음). 공개 중이거나 임시조치 중인 후기가 아니면 404입니다. 같은 IP(1시간·하루)나 같은 신청인 이메일·회원(1시간·24시간)이 낼 수 있는 신고 수를 넘으면 429입니다.
         */
        post: operations["submit"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/reviews/{reviewId}/claims/objection": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * 재게시 요청
         * @description 임시조치된 내 후기에 재게시 요청(이의 제기)을 남깁니다. 관리자가 처리할 때 참고합니다. 처리 대기 중인 신고마다 한 번만 낼 수 있고, 나중에 새 신고가 붙으면 다시 낼 수 있습니다. 내 후기 목록의 temporaryMeasure.objectionAvailable로 낼 수 있는지 알 수 있습니다. 없는 후기면 404 REVIEW_NOT_FOUND, 남의 후기면 403, 처리 대기 신고가 없으면 404 ACTIVE_CLAIM_NOT_FOUND, 이미 냈으면 409입니다.
         */
        post: operations["submitObjection"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/hospitals/{ykiho}/reviews": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * 병원 후기 목록 조회
         * @description 병원의 후기를 한 페이지씩 조회합니다. 로그인하지 않아도 호출할 수 있고, 로그인했으면 내가 쓴 후기에 mine=true가 붙습니다. 없는 병원이면 404입니다.
         */
        get: operations["getHospitalReviews"];
        put?: never;
        /**
         * 병원 후기 작성
         * @description 병원에 후기를 씁니다. 없는 병원이나 비급여 항목이면 404입니다.
         */
        post: operations["create"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/auth/refresh": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * 토큰 재발급
         * @description Refresh Token으로 새 토큰을 발급합니다. 쓴 Refresh Token은 다시 쓸 수 없습니다. 토큰이 올바르지 않으면 INVALID_REFRESH_TOKEN, 방금(30초 안) 다른 요청이 같은 토큰으로 재발급했으면 REFRESH_TOKEN_ALREADY_ROTATED(새 쿠키는 그 요청의 응답이 가지고 있으니 세션을 지우지 않는다), 만료됐으면 EXPIRED_REFRESH_TOKEN, 회원이 없으면 USER_NOT_FOUND입니다. 이미 재발급에 쓴 토큰이 그 뒤에 다시 오면 INVALID_REFRESH_TOKEN이고, 서버 설정(jwt.refresh-reuse-revoke-all)이 켜져 있으면 탈취로 보고 그 회원의 Refresh Token을 모두 폐기합니다.
         */
        post: operations["refresh"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/auth/logout": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * 로그아웃
         * @description Refresh Token을 폐기합니다.
         */
        post: operations["logout"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/ai/speech/transcribe": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * 음성 → 텍스트 변환
         * @description 요청 본문에 음성 바이트를 그대로 보내고 Content-Type을 audio/webm, audio/wav, audio/mp4, audio/mpeg, audio/ogg 중 하나로 지정합니다. 최대 5MB(약 60초)이며 넘으면 413 AI_AUDIO_TOO_LARGE, 다른 형식이면 415입니다. 상담 턴과 별도로 하루 10회 한도가 있습니다. 바꾼 텍스트는 사용자가 확인·수정한 뒤 상담 턴으로 보냅니다.
         */
        post: operations["transcribe"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/ai/chat/turn": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * AI 상담 한 턴
         * @description 사용자의 말을 보내면 AI가 되묻거나(kind=question) 관련 비급여 항목을 고릅니다(kind=result). 응답의 state를 다음 턴 요청에 그대로 보내고, 첫 턴에는 state를 null로 보냅니다. 사용자가 장소를 말하면(예: 응암역 근처) area에 지역(sidoCode, sgguCode, label)과 장소(place, lat, lng)를 담아 줍니다. sidoCode·sgguCode는 가격 목록·병원 검색에, lat·lng는 주변 병원 조회에 그대로 쓸 수 있습니다. 시군구까지 모르면 sgguCode는 null, 장소 이름이나 좌표를 모르면 place와 lat·lng는 null(좌표는 둘 다 함께)입니다. 장소를 말하지 않았거나 AI가 보낸 지역 코드·이름 형식이 틀리면 area는 null입니다. context에 위치(location: lat, lng, label)와 나이대·알레르기 요약(profile, 최대 200자)을 실을 수 있고 둘 다 선택입니다. 위치는 소수 둘째 자리(약 1km)로 흐려서 AI 서버에 넘기고 지역 판정에만 쓰며, 서버에 저장된 의료 프로필은 읽지 않습니다. 위치가 국내 범위 밖이거나 label이 40자, profile이 200자를 넘으면 400 INVALID_INPUT입니다. AI가 위치 같은 정보가 더 필요하면 needs(예: ["location"])로 알리고, 없으면 빈 목록입니다. state를 고쳐서 너무 크게(약 32KB 초과) 또는 잘못된 형식으로 보내면 400 INVALID_INPUT입니다. 하루 한도는 비로그인 3회(IP 기준), 로그인 20회이며 응답의 remainingTurns로 남은 횟수를 알려 줍니다. 한도를 넘으면 429 AI_QUOTA_EXCEEDED입니다. AI 서버 오류로 실패한 턴은 남은 횟수를 줄이지 않습니다.
         */
        post: operations["sendChatTurn"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/users/me": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * 내 정보 조회
         * @description 로그인한 회원의 정보를 조회합니다. requiredConsentsMissing이 true면 필수 동의(이용약관·개인정보·만 14세)를 현재 버전으로 받지 않은 상태이니 동의 화면을 보여 주고 POST /api/users/me/consents로 저장합니다. 회원이 없으면 USER_NOT_FOUND(401)입니다.
         */
        get: operations["me"];
        put?: never;
        post?: never;
        /**
         * 회원 탈퇴
         * @description 회원을 탈퇴 처리합니다. 회원 정보, 동의 기록, 의료 프로필, 찜한 병원, 최근 기록, 내가 한 후기 신고, 로그인 토큰은 즉시 삭제됩니다. **작성한 후기는 삭제되지 않습니다.** 작성자 연결만 끊겨 탈퇴한 회원의 후기(authorName null)로 남고, 별점·내용·병원·비급여 항목·낸 금액·방문일은 그대로 공개됩니다. 후기까지 지우려면 탈퇴 전에 DELETE /api/reviews/{reviewId}로 직접 삭제해야 합니다. 관리자였다면 관리자 API 접속 기록(admin_audit_log)은 법정 보관 기간 동안 남습니다. 성공하면 프론트는 가지고 있던 토큰을 지워야 합니다. 회원이 없으면 USER_NOT_FOUND(401)입니다.
         */
        delete: operations["withdraw"];
        options?: never;
        head?: never;
        /**
         * 내 정보 수정
         * @description 내 이름을 수정하고 바뀐 회원 정보를 돌려줍니다. 회원이 없으면 USER_NOT_FOUND(401)입니다.
         */
        patch: operations["updateMe"];
        trace?: never;
    };
    "/api/reviews/{reviewId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /**
         * 내 후기 삭제
         * @description 없는 후기면 404, 남의 후기면 403입니다.
         */
        delete: operations["remove_2"];
        options?: never;
        head?: never;
        /**
         * 내 후기 수정
         * @description 보낸 값만 바꿉니다. 없는 후기면 404, 남의 후기면 403입니다.
         */
        patch: operations["update"];
        trace?: never;
    };
    "/api/admin/reports/{reportId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        /**
         * 신고 처리
         * @description action이 HIDE_REVIEW면 후기를 숨기고, DISMISS면 신고를 기각합니다. 없는 신고면 404, 이미 처리한 신고면 409입니다.
         */
        patch: operations["resolve"];
        trace?: never;
    };
    "/api/admin/claims/{claimId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * 권리침해 신고 조회
         * @description 권리침해 신고 한 건을 신고된 후기 내용과 함께 조회합니다. 없는 신고면 404입니다.
         */
        get: operations["getClaim"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        /**
         * 권리침해 신고 처리
         * @description action이 RESTORE면 후기를 다시 공개하고, DELETE_REVIEW면 삭제 처리(DELETED, 다시 공개하지 않음)하고, KEEP_HIDDEN이면 계속 숨깁니다(HIDDEN). 회원 신고로 이미 숨긴 후기는 RESTORE·KEEP_HIDDEN이어도 상태를 바꾸지 않습니다. 같은 후기에 붙은 다른 처리 대기 신고도 같은 결과로 처리됩니다. claimantNotified·authorNotified를 true로 보내면 이 신고에 알린 시각을 함께 기록합니다. 없는 신고면 404, 이미 처리한 신고면 409입니다.
         */
        patch: operations["resolveClaim"];
        trace?: never;
    };
    "/api/admin/claims/{claimId}/notifications": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        /**
         * 권리침해 신고 알림 기록
         * @description 메일 발송 기능이 없어 관리자가 신청인·작성자에게 직접 알린 뒤 그 사실을 기록합니다. true로 보낸 대상만 지금 시각으로 기록하고, 이미 기록한 시각은 바꾸지 않습니다. 처리 전(임시조치 직후)이나 후 언제든 기록할 수 있습니다. 없는 신고면 404입니다.
         */
        patch: operations["markClaimNotified"];
        trace?: never;
    };
    "/api/users/me/reviews": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * 내 후기 목록 조회
         * @description 내가 쓴 후기를 최신순으로 조회합니다. 숨김 처리된 후기도 포함합니다.
         */
        get: operations["getMyReviews"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/users/me/histories": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * 내 최근 기록 조회
         * @description 내 최근 기록을 최신순으로 조회합니다. 로그인한 채로 병원 상세, 비급여 항목 상세, 병원 검색을 하면 자동으로 쌓입니다.
         */
        get: operations["getHistories"];
        put?: never;
        post?: never;
        /**
         * 내 최근 기록 전체 삭제
         * @description 내 최근 기록을 모두 지웁니다.
         */
        delete: operations["removeAll"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/users/me/favorites": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * 내 찜한 병원 목록 조회
         * @description 내가 찜한 병원을 최근에 찜한 순으로 조회합니다.
         */
        get: operations["getFavorites"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/users/me/export": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * 내 정보 내려받기
         * @description 개인정보 열람 요구에 대응해 서비스가 나에 대해 저장한 정보를 JSON 하나로 돌려줍니다: 회원 정보, 동의 기록(버전별, 동의 근거 IP·User-Agent 포함), 의료 프로필(없으면 null), 찜한 병원, 최근 기록, 내가 쓴 후기(숨김 포함), 내가 한 후기 신고. 토큰 등 인증 정보는 담지 않습니다. 목록은 최근 것부터이며 페이지를 나누지 않습니다. 회원이 없으면 USER_NOT_FOUND(401)입니다.
         */
        get: operations["export"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/stats": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * 데이터 규모 조회
         * @description 비급여 가격이 있는 병원 수, 가격이 있는 비급여 항목 수, 가격 행 수와 데이터 기준일을 조회합니다. 결과는 서버에서 최대 10분 동안 재사용하므로 바로 반영되지 않을 수 있습니다.
         */
        get: operations["getStats"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/regions/sido": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * 시도 목록 조회
         * @description 전체 시도 목록을 조회합니다.
         */
        get: operations["getSidoList"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/regions/sido/{sidoCode}/sggu": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * 시군구 목록 조회
         * @description 시도에 속한 시군구 목록을 조회합니다. 없는 시도 코드면 404입니다.
         */
        get: operations["getSgguList"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/npay-items": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * 비급여 항목 검색
         * @description 키워드와 카테고리 코드로 비급여 항목을 코드 순으로 한 페이지씩 검색합니다. 조건은 모두 선택입니다. withPriceSummary=true면 항목마다 priceSummary에 그 지역의 가격 요약(항목 가격 요약 API에 같은 sidoCode를 보낸 응답과 같은 값, 가격이 없으면 최저·최고·평균 null에 건수 0)을 함께 주고, 주지 않으면 priceSummary는 null입니다. pricedFirst=true면 그 지역에 가격이 있는 항목을 먼저 주고 그 안에서는 코드 순입니다(가격 있는 항목 목록은 서버가 최대 10분 동안 재사용합니다). 지역은 sidoCode(최대 5개, 쉼표 구분 또는 반복)로 정하며 합친 범위로 보고, 없으면 전국입니다. sidoCode는 검색 결과를 좁히지 않고 withPriceSummary·pricedFirst와 함께일 때만 쓰입니다. 시도 코드가 숫자 6자리가 아니거나 5개를 넘거나, withPriceSummary·pricedFirst가 true/false가 아니면 400입니다.
         */
        get: operations["searchItems"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/npay-items/{npayCode}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * 비급여 항목 상세 조회
         * @description 비급여 항목 상세를 조회합니다. 로그인했으면 최근 본 기록에 남기고, 없는 코드면 404입니다.
         */
        get: operations["getItem"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/npay-items/{npayCode}/prices": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * 항목별 병원 가격 목록 조회
         * @description 비급여 항목의 병원별 가격을 한 페이지씩 조회합니다. 시도·시군구·종별로 좁힐 수 있고 정렬은 price_asc(기본) 또는 price_desc입니다. 시도는 최대 5개를 쉼표로 구분하거나 sidoCode를 여러 번 보내면 그 시도들을 합쳐 한 목록으로 정렬·페이지합니다. minPrice·maxPrice(원, 양 끝 포함, 각각 선택)를 주면 그 범위의 가격만 보여 줍니다. 시도 2개 이상과 시군구를 함께 보내거나, 시도 코드가 숫자 6자리가 아니거나, minPrice·maxPrice가 음수이거나 minPrice가 maxPrice보다 크면 400, 없는 코드면 404입니다.
         */
        get: operations["getPrices"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/npay-items/{npayCode}/price-summary": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * 항목 가격 요약 조회
         * @description 비급여 항목의 최저·최고·평균 가격과 건수를 조회합니다. 시도·시군구·종별로 좁힐 수 있고, 시도를 여러 개(최대 5개, 쉼표 구분 또는 반복) 보내면 합친 범위로 계산합니다. minPrice·maxPrice(원, 양 끝 포함, 각각 선택)를 주면 가격 목록과 같은 조건으로 그 범위의 가격만 집계합니다. 시도 2개 이상과 시군구를 함께 보내거나, 시도 코드가 숫자 6자리가 아니거나, minPrice·maxPrice가 음수이거나 minPrice가 maxPrice보다 크면 400, 없는 코드면 404입니다.
         */
        get: operations["getPriceSummary"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/npay-items/popular": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * 인기 비급여 항목 조회
         * @description 최근 30일(기본값) 동안 로그인 회원이 상세를 본 비급여 항목을 본 회원 수가 많은 순으로 조회합니다. 개인을 짐작할 수 없도록 본 회원이 5명(기본값)보다 적은 항목은 빼고 순위만 주며, 그런 항목이 없으면 빈 목록입니다. 지역별 순위는 없습니다. limit는 1~50이고 기본 10이며, 결과는 서버에서 최대 10분 동안 재사용합니다.
         */
        get: operations["getPopularItems"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/npay-items/categories": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * 비급여 카테고리 목록 조회
         * @description 비급여 카테고리를 중분류 > 소분류 구조로 조회합니다.
         */
        get: operations["getCategories"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/institution-types": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * 요양기관 종별 목록 조회
         * @description 요양기관 종별 목록을 조회합니다. 병원 검색의 종별 필터에 사용합니다.
         */
        get: operations["getClassList"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/hospitals": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * 병원 검색
         * @description 키워드(필수)와 시도·시군구·종별 조건으로 병원을 한 페이지씩 검색합니다. 시도는 최대 5개를 쉼표로 구분하거나 sidoCode를 여러 번 보내면 합친 범위로 검색하고, 시도 2개 이상과 시군구를 함께 보내면 400입니다. 로그인했으면 첫 페이지 조회 시 검색어를 최근 기록에 남깁니다.
         */
        get: operations["search"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/hospitals/{ykiho}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * 병원 상세 조회
         * @description 병원 상세 정보를 조회합니다. 로그인했으면 최근 본 기록에 남기고, 없는 병원이면 404입니다.
         */
        get: operations["getHospital"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/hospitals/{ykiho}/prices": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * 병원 비급여 가격 목록 조회
         * @description 병원의 비급여 가격을 한 페이지씩 조회합니다. 카테고리 코드와 키워드로 좁힐 수 있고, 없는 병원이면 404입니다.
         */
        get: operations["getPrices_1"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/hospitals/{ykiho}/prices/history": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * 병원 비급여 가격 추이 조회
         * @description 병원의 비급여 항목 하나에 대한 월별 가격 추이를 조회합니다. 기간(YYYY-MM)이 거꾸로면 400, 없는 병원이나 항목이면 404입니다.
         */
        get: operations["getPriceHistory"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/hospitals/{ykiho}/offerings": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * 병원에서 받을 수 있는 비급여 항목 조회
         * @description 병원이 가격을 공개한 비급여 항목을 항목마다 한 줄로, 그 병원의 최저가·최고가·가격 수와 함께 항목 코드 순으로 조회합니다. 페이지 없이 전부 주고, 가격이 없으면 빈 배열, 없는 병원이면 404입니다.
         */
        get: operations["getOfferings"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/hospitals/sitemap": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * 사이트맵용 병원 목록 조회
         * @description 비급여 가격이 있는 병원의 고유키와 마지막 수정일(오늘까지 적용을 시작한 가격 중 가장 늦은 적용 시작일, 없으면 null)을 ykiho 순으로 한 페이지씩 조회합니다. size는 1~5000이고 기본 1000입니다.
         */
        get: operations["getSitemap"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/hospitals/nearby": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * 주변 병원 조회
         * @description 위도·경도(필수)와 반경(m, 기본 1000) 안의 병원을 가까운 순으로 조회합니다. 종별과 비급여 코드로 좁힐 수 있고, 비급여 코드를 주면 그 항목 가격이 있는 병원만 병원별 최저가(응답의 minPrice)와 함께 줍니다. 비급여 코드와 함께 minPrice·maxPrice(원, 양 끝 포함, 각각 선택)를 주면 그 범위 안의 가격만으로 최저가를 구하고 범위 밖 가격만 있는 병원은 뺍니다. 비급여 코드가 없으면 가격 범위로 거르지 않지만, 그때도 minPrice·maxPrice가 음수이거나 minPrice가 maxPrice보다 크면 400입니다. sort는 distance(기본, 가까운 순) 또는 price(최저가 오름차순, 같으면 가까운 순)이고, price는 비급여 코드가 있어야 하며 없으면 400입니다. pricedOnly=true면 비급여 가격이 하나라도 있는 병원만, categoryCodes(중분류 코드, 반복, 최대 10개)를 주면 그 분류 항목의 가격이 있는 병원만 주고, 두 경우 모두 병원별 가격 공개 항목 수(itemCount)를 함께 줍니다. categoryCodes는 비급여 코드와 함께 쓸 수 없습니다(400). 없는 비급여 코드면 404입니다.
         */
        get: operations["searchNearby"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/comparisons": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * 병원 비교표 조회
         * @description 병원 여러 곳의 비급여 항목 가격을 비교표로 조회합니다. ykihos는 필수이며 쉼표로 구분해 최대 5개, npayCodes는 선택이며 쉼표로 구분해 최대 20개입니다. 예: /api/comparisons?ykihos=A,B,C&npayCodes=MX1220000. 없는 병원이나 항목이면 404입니다.
         */
        get: operations["compare"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/claims/privacy-notice": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * 권리침해 신고 안내문 버전 조회
         * @description 신고를 받을 수 있는지(available)와 신고 요청에 담아 보낼 개인정보 수집·이용 안내문의 현재 버전을 돌려줍니다. available이 false면 서버에 안내문 버전이 설정되지 않아 신고 API가 503을 냅니다. 로그인하지 않아도 호출할 수 있습니다.
         */
        get: operations["getNotice"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/ai/live-fee": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * 최신 가격 확인
         * @description 병원의 비급여 가격을 심평원 웹사이트에서 실시간으로 가져와 DB(주 1회 갱신) 값과 비교합니다. 사용자가 "최신 가격 확인"을 눌렀을 때만 호출합니다. 공식 API가 아니어서 실패하면 502 AI_UNAVAILABLE입니다. `/api/**` 전체 제한과 별도로 클라이언트 IP별 기본 5분에 10회까지 받으며, 넘으면 429 RATE_LIMITED와 Retry-After(초) 헤더로 응답합니다.
         */
        get: operations["getLiveFee"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/reports": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * 신고 목록 조회
         * @description 신고를 한 페이지씩 조회합니다. condition의 status는 PENDING 또는 RESOLVED이고, 없으면 전체를 조회합니다. page는 0부터, size는 1~100(기본 20)입니다.
         */
        get: operations["getReports"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/claims": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * 권리침해 신고 목록 조회
         * @description 권리침해 신고를 먼저 들어온 순으로 한 페이지씩 조회합니다. condition의 status는 PENDING, EXPIRED_PENDING(임시조치 기한이 지났는데 미처리), RESOLVED이고, 없으면 전체를 조회합니다. 신청인 이름·이메일이 들어 있으니 처리에 필요한 범위에서만 봅니다. page는 0부터, size는 1~100(기본 20)입니다.
         */
        get: operations["getClaims"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/batch-status": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * 데이터 동기화 상태 조회
         * @description 데이터 동기화(배치) Job별 최근 실행과 Step 결과를 조회합니다.
         */
        get: operations["getBatchStatus"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/users/me/histories/{historyId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /**
         * 내 최근 기록 삭제
         * @description 내 최근 기록 하나를 지웁니다. 없는 기록이거나 다른 회원의 기록이면 404입니다.
         */
        delete: operations["remove_3"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/users/me/consents/{type}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /**
         * 선택 동의 철회
         * @description 선택 항목의 동의를 철회합니다. 지금 철회할 수 있는 항목은 MEDICAL_PROFILE뿐이며, 철회하면 같은 트랜잭션에서 의료 프로필이 삭제됩니다. 동의하지 않은 상태여도 204입니다. 필수 항목이면 400 CONSENT_WITHDRAWAL_NOT_ALLOWED, 없는 항목 이름이면 400 INVALID_INPUT입니다.
         */
        delete: operations["withdrawConsent"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
}
export type webhooks = Record<string, never>;
export interface components {
    schemas: {
        MedicalProfileRequest: {
            /** Format: int32 */
            birthYear?: number;
            gender?: string;
            chronicConditions?: string;
            medications?: string;
            allergies?: string;
            note?: string;
            consentVersion: string;
        };
        MedicalProfileResponse: {
            /** Format: int32 */
            birthYear: number | null;
            gender: string | null;
            chronicConditions: string | null;
            medications: string | null;
            allergies: string | null;
            note: string | null;
            /** Format: date-time */
            updatedAt: string;
            consentVersion: string | null;
            /** Format: date-time */
            consentedAt: string | null;
        };
        LocationUsageRequest: {
            /** @enum {string} */
            purpose: "NEARBY_HOSPITALS";
        };
        ConsentDecision: {
            /** @enum {string} */
            type: "TERMS" | "PRIVACY" | "AGE_14" | "MEDICAL_PROFILE" | "LOCATION";
            version: string;
            agreed: boolean;
        };
        ConsentSaveRequest: {
            consents: components["schemas"]["ConsentDecision"][];
        };
        ConsentStateResponse: {
            /** @enum {string} */
            type: "TERMS" | "PRIVACY" | "AGE_14" | "MEDICAL_PROFILE" | "LOCATION";
            required: boolean;
            currentVersion: string;
            agreed: boolean;
            agreedVersion: string | null;
            /** Format: date-time */
            agreedAt: string | null;
            /** Format: date-time */
            withdrawnAt: string | null;
            reconsentRequired: boolean;
        };
        ConsentStatusResponse: {
            requiredConsentsMissing: boolean;
            consents: components["schemas"]["ConsentStateResponse"][];
        };
        ReviewReportRequest: {
            /** @enum {string} */
            reason: "SPAM" | "ABUSE" | "FALSE_INFO" | "PRIVACY" | "ETC";
            detail?: string;
        };
        ReviewClaimRequest: {
            claimantName: string;
            /** Format: email */
            claimantEmail: string;
            /** @enum {string} */
            claimantRole: "SELF" | "HOSPITAL" | "AGENT";
            /** @enum {string} */
            reason: "DEFAMATION" | "PRIVACY" | "FALSE_FACT" | "COPYRIGHT" | "OTHER";
            description: string;
            agreement: boolean;
            privacyNoticeVersion: string;
        };
        ReviewClaimResponse: {
            /** Format: int64 */
            id: number;
            /** Format: date-time */
            temporaryUntil: string;
        };
        ClaimObjectionRequest: {
            content: string;
        };
        ReviewCreateRequest: {
            /** Format: int32 */
            rating: number;
            content: string;
            npayCode?: string;
            /** Format: int64 */
            paidAmount?: number;
            /** Format: date */
            visitedOn?: string;
        };
        ReviewResponse: {
            /** Format: int64 */
            id: number;
            ykiho: string;
            hospitalName: string | null;
            authorName: string | null;
            mine: boolean;
            /** Format: int32 */
            rating: number;
            content: string;
            npayCode: string | null;
            /** Format: int64 */
            paidAmount: number | null;
            /** Format: date */
            visitedOn: string | null;
            /** @enum {string} */
            status: "ACTIVE" | "HIDDEN" | "TEMPORARILY_HIDDEN" | "DELETED";
            /** Format: date-time */
            createdAt: string;
            /** Format: date-time */
            updatedAt: string;
            temporaryMeasure: components["schemas"]["TemporaryMeasureResponse"] | null;
        };
        TemporaryMeasureResponse: {
            /** Format: date-time */
            hiddenUntil: string;
            reasons: ("DEFAMATION" | "PRIVACY" | "FALSE_FACT" | "COPYRIGHT" | "OTHER")[];
            objectionAvailable: boolean;
        };
        RefreshRequest: {
            refreshToken: string;
        };
        TokenResponse: {
            accessToken: string;
            refreshToken: string;
            tokenType: string;
            /** Format: int64 */
            expiresIn: number;
        };
        AiTranscriptionResponse: {
            text: string;
        };
        AiChatTurnRequest: {
            input: string;
            state?: {
                [key: string]: unknown;
            };
            context?: components["schemas"]["AiTurnContext"] | null;
        };
        AiTurnContext: {
            location?: components["schemas"]["AiTurnLocation"] | null;
            profile?: string | null;
        };
        AiTurnLocation: {
            /** Format: double */
            lat: number;
            /** Format: double */
            lng: number;
            label?: string | null;
        };
        AiArea: {
            sidoCode: string;
            sgguCode: string | null;
            label: string;
            place: string | null;
            /** Format: double */
            lat: number | null;
            /** Format: double */
            lng: number | null;
        };
        AiChatTurnResponse: {
            state: {
                [key: string]: unknown;
            };
            kind: string;
            reply: string;
            questions: components["schemas"]["AiQuestion"][];
            items: components["schemas"]["AiItemPick"][];
            emergencyBanner: boolean;
            area: components["schemas"]["AiArea"] | null;
            needs: string[];
            /** Format: int32 */
            remainingTurns: number | null;
        };
        AiItemPick: {
            code: string;
            reason: string;
        };
        AiQuestion: {
            about: string;
            text: string;
            options: string[];
        };
        UpdateMeRequest: {
            name: string;
        };
        UserResponse: {
            /** Format: int64 */
            id: number;
            email: string;
            name: string | null;
            profileImageUrl: string | null;
            role: string;
            requiredConsentsMissing: boolean;
        };
        ReviewUpdateRequest: {
            /** Format: int32 */
            rating?: number;
            content?: string;
            /** Format: int64 */
            paidAmount?: number;
            /** Format: date */
            visitedOn?: string;
        };
        ResolveReportRequest: {
            /** @enum {string} */
            action: "HIDE_REVIEW" | "DISMISS";
        };
        AdminReportResponse: {
            /** Format: int64 */
            id: number;
            /** Format: int64 */
            reporterId: number;
            reason: string;
            detail: string | null;
            status: string;
            action: string | null;
            /** Format: int64 */
            resolvedBy: number | null;
            /** Format: date-time */
            resolvedAt: string | null;
            /** Format: date-time */
            createdAt: string;
            review: components["schemas"]["ReportedReview"] | null;
        };
        ReportedReview: {
            /** Format: int64 */
            id: number;
            ykiho: string;
            /** Format: int64 */
            authorId: number | null;
            /** Format: int32 */
            rating: number;
            content: string;
            status: string;
            /** Format: date-time */
            createdAt: string;
        };
        ResolveClaimRequest: {
            /** @enum {string} */
            action: "RESTORE" | "DELETE_REVIEW" | "KEEP_HIDDEN";
            note: string;
            claimantNotified?: boolean;
            authorNotified?: boolean;
        };
        AdminClaimResponse: {
            /** Format: int64 */
            id: number;
            /** Format: int64 */
            reviewId: number | null;
            /** Format: int64 */
            claimantUserId: number | null;
            claimantName: string;
            claimantEmail: string;
            /** @enum {string} */
            claimantRole: "SELF" | "HOSPITAL" | "AGENT";
            /** @enum {string} */
            reason: "DEFAMATION" | "PRIVACY" | "FALSE_FACT" | "COPYRIGHT" | "OTHER";
            description: string;
            privacyNoticeVersion: string;
            /** @enum {string} */
            status: "PENDING" | "EXPIRED_PENDING" | "RESOLVED";
            /** Format: date-time */
            temporaryUntil: string;
            objection: string | null;
            /** Format: date-time */
            objectedAt: string | null;
            /** @enum {string|null} */
            action: "RESTORE" | "DELETE_REVIEW" | "KEEP_HIDDEN" | null;
            resolutionNote: string | null;
            /** Format: int64 */
            resolvedBy: number | null;
            /** Format: date-time */
            resolvedAt: string | null;
            /** Format: date-time */
            claimantNotifiedAt: string | null;
            /** Format: date-time */
            authorNotifiedAt: string | null;
            /** Format: date-time */
            createdAt: string;
            review: components["schemas"]["ReportedReview"] | null;
        };
        ClaimNotificationRequest: {
            claimantNotified?: boolean;
            authorNotified?: boolean;
        };
        PageQuery: {
            /** Format: int32 */
            page?: number;
            /** Format: int32 */
            size?: number;
        };
        PageResponseReviewResponse: {
            content: components["schemas"]["ReviewResponse"][];
            /** Format: int32 */
            page: number;
            /** Format: int32 */
            size: number;
            /** Format: int64 */
            totalElements: number;
            /** Format: int32 */
            totalPages: number;
        };
        PageResponseViewHistoryResponse: {
            content: components["schemas"]["ViewHistoryResponse"][];
            /** Format: int32 */
            page: number;
            /** Format: int32 */
            size: number;
            /** Format: int64 */
            totalElements: number;
            /** Format: int32 */
            totalPages: number;
        };
        ViewHistoryResponse: {
            /** Format: int64 */
            id: number;
            /** @enum {string} */
            type: "HOSPITAL" | "NPAY_ITEM" | "KEYWORD";
            targetKey: string;
            title: string | null;
            /** Format: date-time */
            viewedAt: string;
        };
        FavoriteHospitalResponse: {
            ykiho: string;
            available: boolean;
            name: string | null;
            className: string | null;
            address: string | null;
            phone: string | null;
            /** Format: date-time */
            favoritedAt: string;
        };
        PageResponseFavoriteHospitalResponse: {
            content: components["schemas"]["FavoriteHospitalResponse"][];
            /** Format: int32 */
            page: number;
            /** Format: int32 */
            size: number;
            /** Format: int64 */
            totalElements: number;
            /** Format: int32 */
            totalPages: number;
        };
        ExportedAccount: {
            /** Format: int64 */
            id: number;
            email: string;
            name: string | null;
            profileImageUrl: string | null;
            provider: string;
            providerId: string;
            role: string;
            /** Format: date-time */
            createdAt: string;
            /** Format: date-time */
            lastLoginAt: string | null;
        };
        ExportedConsent: {
            /** @enum {string} */
            type: "TERMS" | "PRIVACY" | "AGE_14" | "MEDICAL_PROFILE" | "LOCATION";
            version: string;
            agreed: boolean;
            /** Format: date-time */
            agreedAt: string | null;
            /** Format: date-time */
            withdrawnAt: string | null;
            ipAddress: string | null;
            userAgent: string | null;
            /** Format: date-time */
            recordedAt: string;
        };
        ExportedFavorite: {
            ykiho: string;
            hospitalName: string | null;
            /** Format: date-time */
            favoritedAt: string;
        };
        ExportedLocationUsage: {
            purpose: string;
            consentVersion: string;
            /** Format: date-time */
            usedAt: string;
        };
        ExportedReview: {
            /** Format: int64 */
            id: number;
            ykiho: string;
            npayCode: string | null;
            /** Format: int32 */
            rating: number;
            content: string;
            /** Format: int64 */
            paidAmount: number | null;
            /** Format: date */
            visitedOn: string | null;
            /** @enum {string} */
            status: "ACTIVE" | "HIDDEN" | "TEMPORARILY_HIDDEN" | "DELETED";
            /** Format: date-time */
            createdAt: string;
            /** Format: date-time */
            updatedAt: string;
        };
        ExportedReviewReport: {
            /** Format: int64 */
            reviewId: number;
            /** @enum {string} */
            reason: "SPAM" | "ABUSE" | "FALSE_INFO" | "PRIVACY" | "ETC";
            detail: string | null;
            /** @enum {string} */
            status: "PENDING" | "RESOLVED";
            /** Format: date-time */
            createdAt: string;
        };
        ExportedViewHistory: {
            /** @enum {string} */
            type: "HOSPITAL" | "NPAY_ITEM" | "KEYWORD";
            targetKey: string;
            /** Format: date-time */
            viewedAt: string;
        };
        MyDataExportResponse: {
            /** Format: date-time */
            exportedAt: string;
            account: components["schemas"]["ExportedAccount"];
            consents: components["schemas"]["ExportedConsent"][];
            medicalProfile: components["schemas"]["MedicalProfileResponse"] | null;
            favorites: components["schemas"]["ExportedFavorite"][];
            viewHistories: components["schemas"]["ExportedViewHistory"][];
            reviews: components["schemas"]["ExportedReview"][];
            reviewReports: components["schemas"]["ExportedReviewReport"][];
            locationUsages: components["schemas"]["ExportedLocationUsage"][];
        };
        StatsResponse: {
            /** Format: int64 */
            hospitalCount: number;
            /** Format: int64 */
            npayItemCount: number;
            /** Format: int64 */
            priceCount: number;
            /** Format: date */
            dataDate: string | null;
        };
        SidoResponse: {
            code: string;
            name: string;
        };
        SgguResponse: {
            code: string;
            name: string;
            sidoCode: string;
        };
        NpayItemSearchCondition: {
            keyword?: string;
            categoryCode?: string;
        };
        NpayItemPriceCondition: {
            sidoCode?: string[];
            withPriceSummary?: boolean;
            pricedFirst?: boolean;
        };
        NpayItemResponse: {
            code: string;
            name: string;
            mdivCode: string | null;
            mdivName: string | null;
            sdivCode: string | null;
            sdivName: string | null;
            priceSummary: components["schemas"]["PriceSummaryResponse"] | null;
        };
        PageResponseNpayItemResponse: {
            content: components["schemas"]["NpayItemResponse"][];
            /** Format: int32 */
            page: number;
            /** Format: int32 */
            size: number;
            /** Format: int64 */
            totalElements: number;
            /** Format: int32 */
            totalPages: number;
        };
        PriceSummaryResponse: {
            npayCode: string;
            /** Format: int64 */
            minPrice: number | null;
            /** Format: int64 */
            maxPrice: number | null;
            /** Format: int64 */
            avgPrice: number | null;
            /** Format: int64 */
            priceCount: number;
            /** Format: int64 */
            hospitalCount: number;
        };
        NpayItemDetailResponse: {
            code: string;
            name: string;
            mdivCode: string | null;
            mdivName: string | null;
            sdivCode: string | null;
            sdivName: string | null;
            detailCode: string | null;
            detailName: string | null;
            description: string | null;
            /** Format: date */
            startDate: string | null;
            /** Format: date */
            endDate: string | null;
        };
        PriceSearchCondition: {
            sidoCode?: string[];
            sgguCode?: string;
            institutionCode?: string;
            /** Format: int64 */
            minPrice?: number;
            /** Format: int64 */
            maxPrice?: number;
            priceRangeReversed?: boolean;
        };
        PriceSortCondition: {
            sort?: string;
        };
        HospitalPriceResponse: {
            ykiho: string;
            hospitalName: string;
            className: string | null;
            sidoName: string | null;
            sgguName: string | null;
            address: string | null;
            itemName: string | null;
            /** Format: int64 */
            price: number;
            /** Format: date */
            startDate: string | null;
        };
        PageResponseHospitalPriceResponse: {
            content: components["schemas"]["HospitalPriceResponse"][];
            /** Format: int32 */
            page: number;
            /** Format: int32 */
            size: number;
            /** Format: int64 */
            totalElements: number;
            /** Format: int32 */
            totalPages: number;
        };
        PopularItemCondition: {
            /** Format: int32 */
            limit?: number;
        };
        PopularNpayItemResponse: {
            /** Format: int32 */
            rank: number;
            npayCode: string;
            name: string;
            mdivName: string | null;
            sdivName: string | null;
        };
        NpayCategoryResponse: {
            code: string;
            name: string | null;
            subCategories: components["schemas"]["SubCategory"][];
        };
        SubCategory: {
            code: string | null;
            name: string | null;
        };
        InstitutionClassResponse: {
            code: string;
            name: string;
        };
        HospitalSearchCondition: {
            keyword: string;
            sidoCode?: string[];
            sgguCode?: string;
            institutionCode?: string;
        };
        HospitalSummaryResponse: {
            ykiho: string;
            name: string;
            className: string | null;
            sidoName: string | null;
            sgguName: string | null;
            address: string | null;
            phone: string | null;
        };
        PageResponseHospitalSummaryResponse: {
            content: components["schemas"]["HospitalSummaryResponse"][];
            /** Format: int32 */
            page: number;
            /** Format: int32 */
            size: number;
            /** Format: int64 */
            totalElements: number;
            /** Format: int32 */
            totalPages: number;
        };
        ClosedNotice: {
            sunday: string | null;
            holiday: string | null;
        };
        DayHours: {
            day: string;
            start: string | null;
            end: string | null;
        };
        Emergency: {
            dayYn: string | null;
            nightYn: string | null;
        };
        HospitalDetailResponse: {
            ykiho: string;
            name: string;
            className: string | null;
            sidoName: string | null;
            sgguName: string | null;
            emdongName: string | null;
            postNo: string | null;
            address: string | null;
            phone: string | null;
            homepage: string | null;
            /** Format: double */
            latitude: number | null;
            /** Format: double */
            longitude: number | null;
            /** Format: int32 */
            doctorCount: number | null;
            /** Format: date */
            openedDate: string | null;
            operatingInfo: components["schemas"]["OperatingInfo"] | null;
        };
        OperatingInfo: {
            hours: components["schemas"]["DayHours"][];
            lunch: components["schemas"]["WeekSchedule"];
            reception: components["schemas"]["WeekSchedule"];
            closed: components["schemas"]["ClosedNotice"];
            parking: components["schemas"]["Parking"];
            emergency: components["schemas"]["Emergency"];
        };
        Parking: {
            count: string | null;
            feeYn: string | null;
            note: string | null;
        };
        WeekSchedule: {
            weekday: string | null;
            saturday: string | null;
        };
        ReviewSortCondition: {
            sort?: string;
        };
        HospitalPriceCondition: {
            categoryCode?: string;
            keyword?: string;
        };
        HospitalItemPriceResponse: {
            npayCode: string;
            itemName: string;
            categoryName: string | null;
            hospitalItemName: string | null;
            /** Format: int64 */
            price: number;
            /** Format: date */
            startDate: string | null;
        };
        PageResponseHospitalItemPriceResponse: {
            content: components["schemas"]["HospitalItemPriceResponse"][];
            /** Format: int32 */
            page: number;
            /** Format: int32 */
            size: number;
            /** Format: int64 */
            totalElements: number;
            /** Format: int32 */
            totalPages: number;
        };
        PriceHistoryCondition: {
            npayCode: string;
            from?: string;
            to?: string;
            reversed?: boolean;
        };
        Point: {
            month: string;
            /** Format: int64 */
            price: number;
        };
        PriceHistoryResponse: {
            ykiho: string;
            npayCode: string;
            series: components["schemas"]["Series"][];
        };
        Series: {
            hospitalItemName: string | null;
            points: components["schemas"]["Point"][];
        };
        HospitalOfferingResponse: {
            npayCode: string;
            name: string;
            subcategoryName: string | null;
            categoryCode: string | null;
            categoryName: string | null;
            /** Format: int64 */
            minPrice: number;
            /** Format: int64 */
            maxPrice: number;
            /** Format: int32 */
            priceCount: number;
        };
        SitemapPageQuery: {
            /** Format: int32 */
            page?: number;
            /** Format: int32 */
            size?: number;
        };
        HospitalSitemapResponse: {
            ykiho: string;
            /** Format: date */
            lastModified: string | null;
        };
        PageResponseHospitalSitemapResponse: {
            content: components["schemas"]["HospitalSitemapResponse"][];
            /** Format: int32 */
            page: number;
            /** Format: int32 */
            size: number;
            /** Format: int64 */
            totalElements: number;
            /** Format: int32 */
            totalPages: number;
        };
        NearbyCondition: {
            /** Format: double */
            lat: number;
            /** Format: double */
            lng: number;
            /** Format: int32 */
            radius?: number;
            institutionCode?: string;
            npayCode?: string;
            /** Format: int64 */
            minPrice?: number;
            /** Format: int64 */
            maxPrice?: number;
            sort?: string;
            pricedOnly?: boolean;
            categoryCodes?: string[];
            priceRangeReversed?: boolean;
        };
        NearbyHospitalResponse: {
            ykiho: string;
            name: string;
            className: string | null;
            address: string | null;
            phone: string | null;
            /** Format: double */
            latitude: number | null;
            /** Format: double */
            longitude: number | null;
            /** Format: int64 */
            distanceMeters: number;
            /** Format: int64 */
            minPrice: number | null;
            /** Format: int32 */
            itemCount: number | null;
        };
        PageResponseNearbyHospitalResponse: {
            content: components["schemas"]["NearbyHospitalResponse"][];
            /** Format: int32 */
            page: number;
            /** Format: int32 */
            size: number;
            /** Format: int64 */
            totalElements: number;
            /** Format: int32 */
            totalPages: number;
        };
        ComparisonCondition: {
            ykihos: string[];
            npayCodes?: string[];
        };
        ComparisonResponse: {
            hospitals: components["schemas"]["HospitalColumn"][];
            items: components["schemas"]["ItemRow"][];
            truncated: boolean;
        };
        HospitalColumn: {
            ykiho: string;
            name: string;
            className: string | null;
            sidoName: string | null;
            sgguName: string | null;
            address: string | null;
            phone: string | null;
        };
        ItemRow: {
            npayCode: string;
            itemName: string;
            categoryName: string | null;
            prices: components["schemas"]["PriceCell"][];
            cheapestYkiho: string | null;
        };
        PriceCell: {
            ykiho: string;
            /** Format: int64 */
            minPrice: number | null;
            /** Format: int64 */
            maxPrice: number | null;
            /** Format: int64 */
            priceCount: number;
        };
        ClaimNoticeResponse: {
            available: boolean;
            privacyNoticeVersion: string | null;
        };
        AiLiveFeeCondition: {
            ykiho: string;
            npayCode?: string;
        };
        AiLiveFeeItem: {
            code: string;
            name: string;
            /** Format: int64 */
            dbMinPrice: number | null;
            /** Format: int64 */
            dbMaxPrice: number | null;
            /** Format: int64 */
            webMinPrice: number | null;
            /** Format: int64 */
            webMaxPrice: number | null;
            webPublishedMonth: string | null;
            changed: boolean;
        };
        AiLiveFeeResponse: {
            ykiho: string;
            yoyangCode: string;
            source: string;
            /** Format: date-time */
            fetchedAt: string;
            items: components["schemas"]["AiLiveFeeItem"][];
        };
        ReportListCondition: {
            /** @enum {string} */
            status?: "PENDING" | "RESOLVED";
        };
        PageResponseAdminReportResponse: {
            content: components["schemas"]["AdminReportResponse"][];
            /** Format: int32 */
            page: number;
            /** Format: int32 */
            size: number;
            /** Format: int64 */
            totalElements: number;
            /** Format: int32 */
            totalPages: number;
        };
        ClaimListCondition: {
            /** @enum {string} */
            status?: "PENDING" | "EXPIRED_PENDING" | "RESOLVED";
        };
        PageResponseAdminClaimResponse: {
            content: components["schemas"]["AdminClaimResponse"][];
            /** Format: int32 */
            page: number;
            /** Format: int32 */
            size: number;
            /** Format: int64 */
            totalElements: number;
            /** Format: int32 */
            totalPages: number;
        };
        BatchStatusResponse: {
            available: boolean;
            jobs: components["schemas"]["JobStatus"][];
        };
        JobStatus: {
            jobName: string;
            /** Format: int64 */
            executionId: number;
            status: string | null;
            exitCode: string | null;
            exitMessage: string | null;
            /** Format: date-time */
            startTime: string | null;
            /** Format: date-time */
            endTime: string | null;
            steps: components["schemas"]["StepStatus"][];
        };
        StepStatus: {
            stepName: string;
            status: string | null;
            /** Format: int64 */
            readCount: number;
            /** Format: int64 */
            writeCount: number;
            /** Format: int64 */
            skipCount: number;
            /** Format: date-time */
            startTime: string | null;
            /** Format: date-time */
            endTime: string | null;
        };
    };
    responses: never;
    parameters: never;
    requestBodies: never;
    headers: never;
    pathItems: never;
}
export type $defs = Record<string, never>;
export interface operations {
    get: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["MedicalProfileResponse"];
                };
            };
        };
    };
    save: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["MedicalProfileRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["MedicalProfileResponse"];
                };
            };
        };
    };
    remove: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description 삭제됨 */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    recordLocationUsage: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["LocationUsageRequest"];
            };
        };
        responses: {
            /** @description 기록됨 */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    add: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description 병원 고유키 */
                ykiho: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description 찜함 */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    remove_1: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description 병원 고유키 */
                ykiho: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description 해제됨 */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    getConsents: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ConsentStatusResponse"];
                };
            };
        };
    };
    saveConsents: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ConsentSaveRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ConsentStatusResponse"];
                };
            };
        };
    };
    report: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description 후기 번호 */
                reviewId: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ReviewReportRequest"];
            };
        };
        responses: {
            /** @description 접수됨 */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    submit: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description 후기 번호 */
                reviewId: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ReviewClaimRequest"];
            };
        };
        responses: {
            /** @description 접수됨 */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ReviewClaimResponse"];
                };
            };
        };
    };
    submitObjection: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description 후기 번호 */
                reviewId: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ClaimObjectionRequest"];
            };
        };
        responses: {
            /** @description 접수됨 */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    getHospitalReviews: {
        parameters: {
            query: {
                sortCondition: components["schemas"]["ReviewSortCondition"];
                pageQuery: components["schemas"]["PageQuery"];
            };
            header?: never;
            path: {
                /** @description 병원 고유키 */
                ykiho: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["PageResponseReviewResponse"];
                };
            };
        };
    };
    create: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description 병원 고유키 */
                ykiho: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ReviewCreateRequest"];
            };
        };
        responses: {
            /** @description 작성된 후기 */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ReviewResponse"];
                };
            };
        };
    };
    refresh: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["RefreshRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["TokenResponse"];
                };
            };
        };
    };
    logout: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["RefreshRequest"];
            };
        };
        responses: {
            /** @description 폐기됨 */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    transcribe: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "audio/webm": string;
                "audio/wav": string;
                "audio/mp4": string;
                "audio/mpeg": string;
                "audio/ogg": string;
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["AiTranscriptionResponse"];
                };
            };
        };
    };
    sendChatTurn: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["AiChatTurnRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["AiChatTurnResponse"];
                };
            };
        };
    };
    me: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["UserResponse"];
                };
            };
        };
    };
    withdraw: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description 탈퇴됨 */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    updateMe: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UpdateMeRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["UserResponse"];
                };
            };
        };
    };
    remove_2: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description 후기 번호 */
                reviewId: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description 삭제됨 */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    update: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description 후기 번호 */
                reviewId: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ReviewUpdateRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ReviewResponse"];
                };
            };
        };
    };
    resolve: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description 신고 번호 */
                reportId: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ResolveReportRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["AdminReportResponse"];
                };
            };
        };
    };
    getClaim: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description 권리침해 신고 번호 */
                claimId: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["AdminClaimResponse"];
                };
            };
        };
    };
    resolveClaim: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description 권리침해 신고 번호 */
                claimId: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ResolveClaimRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["AdminClaimResponse"];
                };
            };
        };
    };
    markClaimNotified: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description 권리침해 신고 번호 */
                claimId: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ClaimNotificationRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["AdminClaimResponse"];
                };
            };
        };
    };
    getMyReviews: {
        parameters: {
            query: {
                pageQuery: components["schemas"]["PageQuery"];
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["PageResponseReviewResponse"];
                };
            };
        };
    };
    getHistories: {
        parameters: {
            query: {
                pageQuery: components["schemas"]["PageQuery"];
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["PageResponseViewHistoryResponse"];
                };
            };
        };
    };
    removeAll: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description 삭제됨 */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    getFavorites: {
        parameters: {
            query: {
                pageQuery: components["schemas"]["PageQuery"];
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["PageResponseFavoriteHospitalResponse"];
                };
            };
        };
    };
    export: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["MyDataExportResponse"];
                };
            };
        };
    };
    getStats: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["StatsResponse"];
                };
            };
        };
    };
    getSidoList: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["SidoResponse"][];
                };
            };
        };
    };
    getSgguList: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description 시도 코드 (예: 110000) */
                sidoCode: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["SgguResponse"][];
                };
            };
        };
    };
    searchItems: {
        parameters: {
            query: {
                condition: components["schemas"]["NpayItemSearchCondition"];
                /** @description 지역 가격 조건 (모두 선택). sidoCode: 가격 요약과 가격 유무를 볼 시도 코드, 최대 5개(쉼표 구분 또는 반복), 비우면 전국. 검색 결과를 좁히지 않고 withPriceSummary·pricedFirst와 함께일 때만 쓰인다. withPriceSummary: true면 항목마다 priceSummary를 채운다(기본 false, 이때 priceSummary는 null). pricedFirst: true면 그 지역에 가격이 있는 항목을 먼저 주고 그 안에서는 코드 순이다(기본 false). */
                priceCondition: components["schemas"]["NpayItemPriceCondition"];
                pageQuery: components["schemas"]["PageQuery"];
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["PageResponseNpayItemResponse"];
                };
            };
        };
    };
    getItem: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description 비급여 코드 (예: MX1220000) */
                npayCode: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["NpayItemDetailResponse"];
                };
            };
        };
    };
    getPrices: {
        parameters: {
            query: {
                condition: components["schemas"]["PriceSearchCondition"];
                sortCondition: components["schemas"]["PriceSortCondition"];
                pageQuery: components["schemas"]["PageQuery"];
            };
            header?: never;
            path: {
                /** @description 비급여 코드 (예: MX1220000) */
                npayCode: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["PageResponseHospitalPriceResponse"];
                };
            };
        };
    };
    getPriceSummary: {
        parameters: {
            query: {
                condition: components["schemas"]["PriceSearchCondition"];
            };
            header?: never;
            path: {
                /** @description 비급여 코드 (예: MX1220000) */
                npayCode: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["PriceSummaryResponse"];
                };
            };
        };
    };
    getPopularItems: {
        parameters: {
            query: {
                condition: components["schemas"]["PopularItemCondition"];
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["PopularNpayItemResponse"][];
                };
            };
        };
    };
    getCategories: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["NpayCategoryResponse"][];
                };
            };
        };
    };
    getClassList: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["InstitutionClassResponse"][];
                };
            };
        };
    };
    search: {
        parameters: {
            query: {
                condition: components["schemas"]["HospitalSearchCondition"];
                pageQuery: components["schemas"]["PageQuery"];
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["PageResponseHospitalSummaryResponse"];
                };
            };
        };
    };
    getHospital: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description 병원 고유키 */
                ykiho: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["HospitalDetailResponse"];
                };
            };
        };
    };
    getPrices_1: {
        parameters: {
            query: {
                condition: components["schemas"]["HospitalPriceCondition"];
                pageQuery: components["schemas"]["PageQuery"];
            };
            header?: never;
            path: {
                /** @description 병원 고유키 */
                ykiho: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["PageResponseHospitalItemPriceResponse"];
                };
            };
        };
    };
    getPriceHistory: {
        parameters: {
            query: {
                condition: components["schemas"]["PriceHistoryCondition"];
            };
            header?: never;
            path: {
                /** @description 병원 고유키 */
                ykiho: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["PriceHistoryResponse"];
                };
            };
        };
    };
    getOfferings: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description 병원 고유키 */
                ykiho: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["HospitalOfferingResponse"][];
                };
            };
        };
    };
    getSitemap: {
        parameters: {
            query: {
                pageQuery: components["schemas"]["SitemapPageQuery"];
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["PageResponseHospitalSitemapResponse"];
                };
            };
        };
    };
    searchNearby: {
        parameters: {
            query: {
                condition: components["schemas"]["NearbyCondition"];
                pageQuery: components["schemas"]["PageQuery"];
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["PageResponseNearbyHospitalResponse"];
                };
            };
        };
    };
    compare: {
        parameters: {
            query: {
                condition: components["schemas"]["ComparisonCondition"];
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ComparisonResponse"];
                };
            };
        };
    };
    getNotice: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ClaimNoticeResponse"];
                };
            };
        };
    };
    getLiveFee: {
        parameters: {
            query: {
                condition: components["schemas"]["AiLiveFeeCondition"];
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["AiLiveFeeResponse"];
                };
            };
        };
    };
    getReports: {
        parameters: {
            query: {
                condition: components["schemas"]["ReportListCondition"];
                pageQuery: components["schemas"]["PageQuery"];
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["PageResponseAdminReportResponse"];
                };
            };
        };
    };
    getClaims: {
        parameters: {
            query: {
                condition: components["schemas"]["ClaimListCondition"];
                pageQuery: components["schemas"]["PageQuery"];
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["PageResponseAdminClaimResponse"];
                };
            };
        };
    };
    getBatchStatus: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["BatchStatusResponse"];
                };
            };
        };
    };
    remove_3: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description 기록 번호 */
                historyId: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description 삭제됨 */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    withdrawConsent: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description 철회할 동의 항목 */
                type: "TERMS" | "PRIVACY" | "AGE_14" | "MEDICAL_PROFILE" | "LOCATION";
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description 철회됨 */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
}
