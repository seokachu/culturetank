# 06. API 명세

- 상태: 초안
- 최종 수정일: 2026-12-15
- 관련 문서: [05 기능명세서](05-feature-spec.md), [07 ERD](07-erd.md), [ADR-0002](adr/0002-backend-route-handlers-prisma.md), [ADR-0003](adr/0003-auth-social-login.md)

> `[확인 필요]`는 초안에서 가정한 내용입니다.

## 1. 구조

```mermaid
flowchart LR
    SC[서버 컴포넌트<br/>페이지 렌더링] --> SV[service 함수<br/>lib/services/*]
    CL[브라우저·웹뷰 앱<br/>버튼·폼] --> RH[Route Handler<br/>app/api/*]
    CRON[예약 작업] --> RH
    RH --> SV
    SV --> DB[(PostgreSQL<br/>Prisma)]
    SV --> ST[(Cloudflare R2)]
    SV --> PUSH[Expo 푸시 서비스]
```

- 화면을 그릴 때의 조회(공지 목록 등)는 서버 컴포넌트가 `service` 함수를 직접 부른다. 같은 함수를 Route Handler도 부르므로 결과가 같다.
- 버튼·폼에서 일어나는 요청(관심 등록, 문의 등록, 관리자 작업)과 웹뷰 앱의 요청은 Route Handler(`/api/*`)를 거친다.
- 권한 확인과 입력값 검증(Zod)은 Route Handler가 아니라 `service` 함수 안에서도 한 번 더 한다. 서버 컴포넌트 경로로 우회하지 못하게 하기 위해서다.

## 2. 공통 규칙

| 항목 | 규칙 |
| --- | --- |
| Base URL | `/api` |
| 형식 | JSON (`Content-Type: application/json`) |
| 인증 | Auth.js 세션 쿠키(httpOnly, `SameSite=Lax`, `Secure`). 웹과 웹뷰가 같은 방식 사용 |
| CSRF | 상태를 바꾸는 요청(POST·PUT·PATCH·DELETE)은 `Origin` 헤더가 우리 도메인인지 확인 |
| 날짜 | 시각은 ISO 8601(`2026-12-15T09:00:00+09:00`), 날짜만 있는 값은 `YYYY-MM-DD`(KST) |
| ID | 공지·행사·FAQ·문의는 숫자, 회원·첨부파일·기기는 문자열 |
| 목록 응답 | `{ "items": [...], "page": 1, "pageSize": 10, "total": 42 }` |
| 페이지 | `page` 1부터. 범위를 넘으면 빈 `items`와 `total`을 돌려줌(화면이 마지막 페이지로 이동) |
| 캐시 | 공개 조회 API는 `Cache-Control: s-maxage=60, stale-while-revalidate=300` `[확인 필요]`. 로그인 사용자 정보가 섞인 응답은 `private, no-store` |
| 요청 제한 | 문의 등록·업로드는 회원당 1시간 10회. DB에 만들어진 행 수로 센다 |

에러 응답

```json
{ "error": { "code": "VALIDATION_ERROR", "message": "제목을 2자 이상 입력해 주세요.", "field": "title" } }
```

| HTTP | code | 의미 |
| --- | --- | --- |
| 400 | VALIDATION_ERROR | 입력값 오류. `field`에 문제 칸 이름 |
| 401 | UNAUTHORIZED | 로그인 필요 |
| 403 | FORBIDDEN | 권한 없음 (회원이 관리자 API 호출 등) |
| 404 | NOT_FOUND | 데이터 없음, 또는 남의 문의(존재 여부를 숨김) |
| 409 | CONFLICT | 현재 상태에서 할 수 없음 (답변 달린 문의 수정, 고정 공지 3개 초과) |
| 413 | PAYLOAD_TOO_LARGE | 파일 용량 초과 |
| 415 | UNSUPPORTED_MEDIA_TYPE | 허용하지 않는 파일 형식 |
| 429 | TOO_MANY_REQUESTS | 요청 제한 초과. `Retry-After` 헤더 포함 |
| 500 | INTERNAL_ERROR | 서버 오류. 사용자에게 상세 원인을 보여주지 않음 |

## 3. API 목록

권한: 전체 / 회원 / 관리자 / 시스템(예약 작업, 비밀 키로 호출).

| API ID | 메서드 | 경로 | 설명 | 권한 | 기능 ID |
| --- | --- | --- | --- | --- | --- |
| **공지** | | | | | |
| API-001 | GET | `/api/notices` | 공지 목록·검색 | 전체 | FN-011, FN-030 |
| API-002 | GET | `/api/notices/{id}` | 공지 상세 (조회수 증가) | 전체 | FN-031 |
| **행사** | | | | | |
| API-010 | GET | `/api/events` | 행사 목록·상태 필터 | 전체 | FN-011, FN-040 |
| API-011 | GET | `/api/events/{id}` | 행사 상세 | 전체 | FN-041 |
| API-012 | PUT | `/api/events/{id}/favorite` | 관심 등록 | 회원 | FN-042 |
| API-013 | DELETE | `/api/events/{id}/favorite` | 관심 해제 | 회원 | FN-042, FN-073 |
| API-014 | GET | `/api/me/favorites` | 내 관심 행사 목록 | 회원 | FN-073 |
| **FAQ·검색** | | | | | |
| API-020 | GET | `/api/faqs` | FAQ 목록·검색 | 전체 | FN-050 |
| API-030 | GET | `/api/search` | 통합 검색 | 전체 | FN-002 |
| **문의·파일** | | | | | |
| API-040 | POST | `/api/inquiries` | 문의 등록 | 회원 | FN-060 |
| API-041 | POST | `/api/uploads` | 파일 업로드 시작 (업로드 주소 발급) | 회원 | FN-060, FN-091, FN-092 |
| API-046 | POST | `/api/uploads/{id}/complete` | 파일 업로드 완료 확인 | 회원 | FN-060, FN-091, FN-092 |
| API-047 | DELETE | `/api/uploads/{id}` | 연결 전 파일 삭제 | 회원 | FN-060 |
| API-042 | GET | `/api/inquiries` | 내 문의 목록 | 회원 | FN-061 |
| API-043 | GET | `/api/inquiries/{id}` | 내 문의 상세·답변 | 회원 | FN-062 |
| API-044 | PATCH | `/api/inquiries/{id}` | 내 문의 수정 (접수 상태만) | 회원 | FN-062 |
| API-045 | DELETE | `/api/inquiries/{id}` | 내 문의 삭제 (접수 상태만) | 회원 | FN-062 |
| **회원** | | | | | |
| - | GET·POST | `/api/auth/*` | 로그인·로그아웃·세션 (Auth.js가 만듦) | 전체 | FN-070, FN-071 |
| API-051 | GET | `/api/me` | 내 정보 (이름, 역할, 약관 동의 여부) | 회원 | FN-001, FN-070 |
| API-052 | POST | `/api/me/agreements` | 약관·개인정보 처리방침 동의 | 회원 | FN-070 |
| API-053 | PATCH | `/api/me` | 닉네임 변경 | 회원 | FN-074 |
| API-050 | DELETE | `/api/me` | 회원 탈퇴 | 회원 | FN-072 |
| **푸시 알림** | | | | | |
| API-060 | PUT | `/api/me/devices` | 기기 토큰 등록·갱신 | 회원 | FN-080 |
| API-063 | DELETE | `/api/me/devices/{token}` | 기기 토큰 삭제 (로그아웃) | 회원 | FN-080 |
| API-061 | GET | `/api/me/notification-settings` | 알림 설정 조회 | 회원 | FN-081 |
| API-062 | PATCH | `/api/me/notification-settings` | 알림 설정 변경 | 회원 | FN-081 |
| **관리자** | | | | | |
| API-100 | POST | `/api/admin/notices` | 공지 등록 | 관리자 | FN-091 |
| API-101 | PATCH | `/api/admin/notices/{id}` | 공지 수정·고정 | 관리자 | FN-091 |
| API-102 | DELETE | `/api/admin/notices/{id}` | 공지 삭제 (소프트 삭제) | 관리자 | FN-091 |
| API-110 | POST | `/api/admin/events` | 행사 등록 | 관리자 | FN-092 |
| API-111 | PATCH | `/api/admin/events/{id}` | 행사 수정 | 관리자 | FN-092 |
| API-112 | DELETE | `/api/admin/events/{id}` | 행사 삭제 (소프트 삭제) | 관리자 | FN-092 |
| API-113 | POST | `/api/admin/events/sync` | 공개 데이터 행사 바로 가져오기 | 관리자 | FN-096, 097 |
| API-120 | POST | `/api/admin/faqs` | FAQ 등록 | 관리자 | FN-093 |
| API-121 | PATCH | `/api/admin/faqs/{id}` | FAQ 수정 | 관리자 | FN-093 |
| API-122 | DELETE | `/api/admin/faqs/{id}` | FAQ 삭제 | 관리자 | FN-093 |
| API-123 | POST | `/api/admin/faqs/{id}/move` | FAQ 순서 위·아래 이동 | 관리자 | FN-093 |
| API-103 | GET | `/api/admin/inquiries` | 전체 문의 목록 | 관리자 | FN-094 |
| API-105 | GET | `/api/admin/inquiries/{id}` | 문의 상세 | 관리자 | FN-094 |
| API-104 | PUT | `/api/admin/inquiries/{id}/answer` | 답변 등록·수정 | 관리자 | FN-083, FN-094 |
| API-130 | GET | `/api/admin/dashboard` | 미답변 문의 수, 진행 중 행사 수 | 관리자 | FN-095 |
| **예약 작업** | | | | | |
| API-900 | POST | `/api/cron/event-reminders` | 내일 시작 행사 알림 발송 (매일 10:00 KST) | 시스템 | FN-082 |
| API-901 | POST | `/api/cron/cleanup-uploads` | 24시간 지난 미연결 파일 삭제 (매일) | 시스템 | FN-060 |
| API-902 | POST | `/api/cron/sync-events` | 공개 데이터 행사와 공원 새소식 가져오기 (매일 05:00 KST) | 시스템 | FN-096, 097, 098 |

`/api/admin/*`은 모든 요청에서 `role = ADMIN`을 확인한다(FN-090). `/api/cron/*`은 `Authorization: Bearer {CRON_SECRET}` 헤더가 맞을 때만 실행한다.

---

## 4. API 상세

### API-001 `GET /api/notices`

**Query**

| 이름 | 타입 | 필수 | 규칙 | 기본값 |
| --- | --- | --- | --- | --- |
| page | number | N | 1 이상 정수 | 1 |
| pageSize | number | N | 1~20 (메인은 5) | 10 |
| keyword | string | N | 앞뒤 공백 제거 후 2~50자, 제목+본문 검색 | - |

**Response 200**

```json
{
  "items": [
    { "id": 12, "title": "12월 휴관일 안내", "isPinned": true, "isNew": true, "createdAt": "2026-12-14T10:00:00+09:00" }
  ],
  "page": 1,
  "pageSize": 10,
  "total": 42
}
```

- 정렬: 고정 공지 먼저(최대 3개), 그다음 최신순. `deletedAt`이 있는 글은 빼고 돌려준다.
- `isNew`: 작성 후 3일 이내.

**Errors**: 400 VALIDATION_ERROR

### API-002 `GET /api/notices/{id}`

**Response 200**

```json
{
  "id": 12,
  "title": "12월 휴관일 안내",
  "content": "<p>...</p>",
  "isPinned": true,
  "viewCount": 128,
  "createdAt": "2026-12-14T10:00:00+09:00",
  "attachments": [ { "id": "clx...", "fileName": "휴관일.pdf", "size": 120394, "url": "https://..." } ],
  "prev": { "id": 11, "title": "..." },
  "next": null
}
```

- 조회수는 `viewed_notices` 쿠키에 오늘 본 글 ID가 없을 때만 1 올린다.
- `content`는 저장할 때 위험한 HTML을 걸러낸 값이다.

**Errors**: 404 NOT_FOUND (없는 글, 삭제된 글)

### API-010 `GET /api/events`

**Query**

| 이름 | 타입 | 필수 | 규칙 | 기본값 |
| --- | --- | --- | --- | --- |
| status | string | N | `ongoing`, `upcoming`, `ended`, `all` | `ongoing` |
| page | number | N | 1 이상 | 1 |
| pageSize | number | N | 1~18 | 9 |

**Response 200**

```json
{
  "items": [
    {
      "id": 7,
      "title": "겨울 야외 영화제",
      "startDate": "2026-12-20",
      "endDate": "2026-12-27",
      "place": "문화마당",
      "imageUrl": "https://...",
      "status": "upcoming",
      "isFavorite": false
    }
  ],
  "page": 1,
  "pageSize": 9,
  "total": 15
}
```

- `status`는 저장된 값이 아니라 오늘(KST)과 비교해 계산한다(ERD 3장).
- `isFavorite`는 로그인했을 때만 계산하고, 비회원이면 항상 `false`다. 회원 응답은 `private, no-store`.

**Errors**: 400 VALIDATION_ERROR

### API-011 `GET /api/events/{id}`

API-010 항목에 `time`, `target`, `fee`, `contact`, `content`, `favoriteCount`를 더해 돌려준다.

**Errors**: 404 NOT_FOUND

### API-012 `PUT /api/events/{id}/favorite` · API-013 `DELETE /api/events/{id}/favorite`

같은 요청을 여러 번 보내도 결과가 같다(PUT은 이미 있으면 그대로, DELETE는 없어도 성공).

**Response 200**

```json
{ "eventId": 7, "isFavorite": true }
```

**Errors**: 401 UNAUTHORIZED, 404 NOT_FOUND, 409 CONFLICT (종료된 행사에 등록)

### API-014 `GET /api/me/favorites`

**Query**: `status` (`ongoing` / `upcoming` / `ended` / `all`, 기본 `all`)

**Response 200**: API-010과 같은 목록 형식. 정렬은 시작일이 가까운 순.

### API-020 `GET /api/faqs`

**Query**

| 이름 | 타입 | 필수 | 규칙 |
| --- | --- | --- | --- |
| category | string | N | `USAGE`, `RENTAL`, `FACILITY`, `ETC`. 없으면 전체 |
| keyword | string | N | 2~50자, 질문+답변 검색 |

**Response 200**: 페이지 없이 전체를 돌려준다(FAQ는 수십 개 수준).

```json
{ "items": [ { "id": 3, "category": "RENTAL", "question": "대관 신청은 언제까지 하나요?", "answer": "<p>...</p>" } ] }
```

### API-030 `GET /api/search`

**Query**: `q` (필수, 2~50자)

**Response 200**

```json
{
  "q": "공연",
  "notices": { "items": [ { "id": 12, "title": "..." } ], "total": 3 },
  "events":  { "items": [ { "id": 7, "title": "...", "status": "upcoming" } ], "total": 5 },
  "faqs":    { "items": [ { "id": 3, "question": "..." } ], "total": 1 }
}
```

종류별 최대 5개. 처음에는 `ILIKE`로 찾고, 느려지면 `pg_trgm` 인덱스를 붙인다(ERD 5장).

**Errors**: 400 VALIDATION_ERROR (`q` 없음, 1자)

### API-041 `POST /api/uploads` · API-046 `POST /api/uploads/{id}/complete`

파일은 서버를 거치지 않고 저장소로 바로 올린다. 서버리스 환경은 요청 본문 크기 제한(Vercel 기준 4.5MB)이 있어서 10MB 파일을 서버로 받을 수 없기 때문이다. 저장소는 Cloudflare R2([ADR-0006](adr/0006-file-storage-r2.md)).

```mermaid
sequenceDiagram
    participant C as 브라우저·앱
    participant A as /api/uploads
    participant S as Cloudflare R2
    C->>A: 1. POST /api/uploads (파일 이름, 형식, 크기, 용도)
    A->>A: 형식·용량·요청 제한 확인, Attachment 행 생성
    A-->>C: attachmentId, 업로드 주소(몇 분만 유효)
    C->>S: 2. PUT 파일
    C->>A: 3. POST /api/uploads/{id}/complete
    A->>S: 실제 크기·파일 앞부분 확인
    A-->>C: 확인 완료
    C->>A: 4. 문의 등록 때 attachmentIds 함께 전송
```

**Request (API-041)**

```json
{ "fileName": "대관문의.pdf", "mimeType": "application/pdf", "size": 2048000, "purpose": "INQUIRY" }
```

| purpose | 허용 형식 | 최대 용량 | 권한 |
| --- | --- | --- | --- |
| INQUIRY | jpg, png, pdf | 10MB | 회원 |
| NOTICE | jpg, png, pdf, hwp, docx | 10MB | 관리자 |
| EVENT_IMAGE | jpg, png, webp | 5MB | 관리자 |

**Response 201**

```json
{ "attachmentId": "clx...", "uploadUrl": "https://...", "expiresAt": "2026-12-15T10:10:00+09:00" }
```

**API-046**: 저장소의 실제 크기와 파일 앞부분(파일 형식 서명)을 확인한다. 맞지 않으면 파일을 지우고 415를 돌려준다. 업로드 주소는 `pending/` 아래에만 쓸 수 있고, 새 위치로 복사한 사본을 검사해 통과한 파일만 문의·공지에 연결할 수 있다.

**Errors**: 400, 401, 403 (회원이 NOTICE·EVENT_IMAGE 요청), 413, 415, 429

### API-040 `POST /api/inquiries`

**Request**

```json
{
  "category": "RENTAL",
  "title": "주말 촬영 대관 문의",
  "content": "12월 셋째 주 토요일에 ...",
  "attachmentIds": ["clx..."],
  "agreePrivacy": true
}
```

| 필드 | 규칙 |
| --- | --- |
| category | `RENTAL`, `FILMING`, `FACILITY`, `EVENT`, `ETC` |
| title | 2~50자 |
| content | 10~2000자 |
| attachmentIds | 최대 3개. 내가 올렸고, 업로드 완료됐고, 아직 다른 글에 연결되지 않은 파일만 |
| agreePrivacy | `true`여야 함 |

**Response 201**

```json
{ "id": 31, "status": "RECEIVED", "createdAt": "2026-12-15T10:00:00+09:00" }
```

- 요청 헤더 `Idempotency-Key`(화면에서 만든 임의 값)가 같은 요청은 한 번만 저장한다. 등록 버튼을 여러 번 눌러도 문의가 하나만 생기게 하기 위해서다.

**Errors**: 400, 401, 429

### API-042 `GET /api/inquiries` · API-043 `GET /api/inquiries/{id}`

로그인한 회원의 문의만 돌려준다. 다른 회원의 문의 ID로 요청하면 404를 돌려준다(403이 아님).

**Response 200 (API-043)**

```json
{
  "id": 31,
  "category": "RENTAL",
  "title": "주말 촬영 대관 문의",
  "content": "...",
  "status": "ANSWERED",
  "createdAt": "2026-12-15T10:00:00+09:00",
  "attachments": [ { "id": "clx...", "fileName": "대관문의.pdf", "size": 2048000, "url": "https://..." } ],
  "answer": { "content": "...", "createdAt": "2026-12-16T14:00:00+09:00", "updatedAt": null },
  "canEdit": false
}
```

첨부파일 `url`은 몇 분만 유효한 서명된 주소다(문의 첨부는 비공개).

### API-044 `PATCH /api/inquiries/{id}` · API-045 `DELETE /api/inquiries/{id}`

`status = RECEIVED`일 때만 가능. 요청 형식은 API-040과 같고 보낸 필드만 바꾼다.

**Errors**: 404, 409 CONFLICT (`code` 메시지: "답변이 등록된 문의는 수정할 수 없어요.")

### API-051 `GET /api/me` · API-052 `POST /api/me/agreements`

```json
{ "id": "clu...", "name": "홍길동", "image": "https://...", "role": "USER", "providers": ["kakao"], "agreedTermsAt": null }
```

`agreedTermsAt`이 `null`이면 화면이 약관 동의 화면을 띄운다. API-052는 `{ "terms": true, "privacy": true }`를 받아 동의 시각을 저장한다.

### API-053 `PATCH /api/me`

`{ "name": "탱크산책" }`을 받아 저장하고 같은 모양으로 돌려준다. 규칙에 맞지 않으면 400.

### API-050 `DELETE /api/me`

**Request**: `{ "confirm": "탈퇴" }` (실수 방지용 확인 문구)

처리 순서

1. 문의 첨부파일을 저장소에서 삭제
2. Apple 로그인 회원이면 Apple 토큰 해지 API 호출
3. User 삭제 → 연결된 데이터는 ERD 4장 규칙대로 함께 삭제
4. 세션 쿠키 삭제

**Response 204**

**Errors**: 401, 409 CONFLICT (마지막 관리자)

### API-060 `PUT /api/me/devices` · API-063 `DELETE /api/me/devices/{token}`

**Request (API-060)**

```json
{ "token": "ExponentPushToken[xxxxxxxxxxxxxxxxxxxxxx]", "platform": "ios" }
```

같은 토큰이 이미 있으면 회원과 `lastSeenAt`만 갱신한다(기기 주인이 바뀐 경우 포함). **Response 204**

### API-061 `GET` · API-062 `PATCH /api/me/notification-settings`

```json
{ "notifyEvent": true, "notifyInquiry": false }
```

PATCH는 보낸 필드만 바꾼다. **Response 200**: 바뀐 전체 설정.

### API-100 `POST /api/admin/notices` · API-101 `PATCH` · API-102 `DELETE`

**Request**

```json
{ "title": "12월 휴관일 안내", "content": "<p>...</p>", "isPinned": true, "attachmentIds": ["clx..."] }
```

- `content`는 저장 전에 허용 목록 방식으로 HTML을 걸러낸다.
- 고정 공지가 이미 3개인데 `isPinned: true`면 409.
- 저장 후 공지 목록·메인 페이지 캐시를 새로 만든다(`revalidatePath`).

**Response**: 201 `{ "id": 12 }` / 200 수정된 공지 / 204 삭제

### API-110 `POST /api/admin/events` · API-111 `PATCH` · API-112 `DELETE`

**Request**

```json
{
  "title": "겨울 야외 영화제",
  "startDate": "2026-12-20",
  "endDate": "2026-12-27",
  "time": "매일 18:00~20:00",
  "place": "문화마당",
  "target": "누구나",
  "fee": "무료",
  "contact": "02-000-0000",
  "imageAttachmentId": "clx...",
  "content": "<p>...</p>"
}
```

- `endDate >= startDate`가 아니면 400 (`field: "endDate"`).
- 삭제 확인 Modal의 "관심 등록한 회원 N명"은 API-011의 `favoriteCount`로 보여준다.

### API-120~123 FAQ 관리

`{ "category": "RENTAL", "question": "...", "answer": "..." }`. 새 FAQ는 분류의 맨 뒤에 붙는다. API-123은 `{ "direction": "up" | "down" }`을 받아 바로 위·아래 항목과 `sortOrder`를 맞바꾼다(트랜잭션).

### API-103 `GET /api/admin/inquiries`

**Query**: `status` (`RECEIVED` / `ANSWERED` / 전체), `category`, `page`. 기본 정렬은 미답변 중 오래된 순.

### API-104 `PUT /api/admin/inquiries/{id}/answer`

**Request**: `{ "content": "답변 내용 (10~2000자)" }`

1. 답변이 없으면 만들고 문의 상태를 `ANSWERED`로 바꾼다(한 트랜잭션).
2. 처음 만든 경우에만 작성자에게 푸시를 보낸다(FN-083). 푸시가 실패해도 200을 돌려준다.
3. 이미 있으면 내용만 바꾸고 `updatedAt`을 남긴다.

**Response 200**: `{ "inquiryId": 31, "status": "ANSWERED", "created": true }`

### API-130 `GET /api/admin/dashboard`

```json
{ "unansweredInquiries": 4, "oldestUnansweredAt": "2026-12-10T09:00:00+09:00", "ongoingEvents": 3, "upcomingEvents": 5 }
```

### API-900 `POST /api/cron/event-reminders`

1. 시작일이 내일(KST)인 행사를 찾는다.
2. 관심 등록했고 `notifyEvent = true`인 회원의 기기 토큰을 모은다.
3. `PushLog`에 (회원, EVENT_REMINDER, 행사)가 없는 대상에게만 보내고 기록한다.
4. Expo 푸시 서비스로 묶어서 보내고([ADR-0009](adr/0009-push-expo.md)), 발송 결과가 `DeviceNotRegistered`인 토큰은 삭제한다.

**Response 200**: `{ "events": 2, "sent": 37, "skipped": 4, "invalidTokens": 1 }`

### API-902 `POST /api/cron/sync-events` · API-113 `POST /api/admin/events/sync`

**Response 200**: `{ "found": 6, "created": 1, "updated": 0, "kept": 5, "limited": false, "failed": [] }` (`limited`: 서울시 인증키가 없어 5개까지만 확인함, `failed`: 받지 못한 곳의 이름. 모두 실패하면 500)

---

## 5. 열린 질문

- [x] 파일 저장소: Cloudflare R2 ([ADR-0006](adr/0006-file-storage-r2.md))
- [ ] 예약 작업 실행 방법 (Vercel Cron 등, 배포처와 함께 결정)
- [ ] 요청 제한 저장 위치 (DB 테이블 / Redis)
- [ ] 공지·행사 본문 형식 (HTML / 마크다운) — 에디터 선택과 함께 결정
