# 06. API 명세

- 상태: 작성 전
- 최종 수정일:
- 관련 문서: [05 기능명세서](05-feature-spec.md), [07 ERD](07-erd.md)

## 공통 규칙

- Base URL: `/api`
- 형식: JSON (`Content-Type: application/json`), 파일 업로드만 `multipart/form-data`
- 인증: Auth.js 세션 쿠키(httpOnly). 웹과 웹뷰가 같은 방식 사용
- 날짜: ISO 8601 (`2026-12-13T09:00:00+09:00`)
- 목록 응답: `{ "items": [...], "page": 1, "pageSize": 10, "total": 42 }`
- 에러 응답:

```json
{ "error": { "code": "VALIDATION_ERROR", "message": "제목을 입력해 주세요.", "field": "title" } }
```

| HTTP | code | 의미 |
| --- | --- | --- |
| 400 | VALIDATION_ERROR | 입력값 오류 |
| 401 | UNAUTHORIZED | 로그인 필요 |
| 403 | FORBIDDEN | 권한 없음 |
| 404 | NOT_FOUND | 데이터 없음 |
| 500 | INTERNAL_ERROR | 서버 오류 |

## API 목록

| API ID | 메서드 | 경로 | 설명 | 권한 | 기능 ID |
| --- | --- | --- | --- | --- | --- |
| API-001 | GET | `/api/notices` | 공지 목록 | 전체 | FN-001 |
| API-002 |  |  |  |  |  |

---

## API 상세 (API마다 아래 블록을 복사해서 사용)

### API-001 `GET /api/notices`

**Query**

| 이름 | 타입 | 필수 | 설명 |
| --- | --- | --- | --- |
| page | number | N | 기본 1 |
| keyword | string | N | 제목 검색 |

**Response 200**

```json
{
  "items": [
    { "id": 1, "title": "", "isPinned": false, "createdAt": "" }
  ],
  "page": 1,
  "pageSize": 10,
  "total": 0
}
```

**Errors**: 400 VALIDATION_ERROR
