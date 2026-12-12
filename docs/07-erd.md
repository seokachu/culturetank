# 07. ERD (DB 설계)

- 상태: 작성 전
- 최종 수정일:
- 관련 문서: [06 API 명세](06-api-spec.md)
- 실제 스키마: `prisma/schema.prisma` (이 문서와 다르면 스키마가 기준)

## 다이어그램

```mermaid
erDiagram
    User ||--o{ Inquiry : writes
    User {
        string id PK
        string name
        string email
        string role "USER | ADMIN"
        datetime createdAt
    }
    Notice {
        int id PK
        string title
        string content
        boolean isPinned
        datetime createdAt
    }
    Inquiry {
        int id PK
        string userId FK
        string title
        string content
        string status "RECEIVED | ANSWERED"
        datetime createdAt
    }
```

<!-- Auth.js가 쓰는 Account, Session 테이블은 어댑터 기본값을 따른다. -->

## 테이블 설명

| 테이블 | 설명 | 주요 제약 |
| --- | --- | --- |
| User | 회원 | email unique |
| Notice | 공지사항 |  |
| Inquiry | 1:1 문의 |  |

## 변경 이력

| 날짜 | 변경 | 마이그레이션 이름 |
| --- | --- | --- |
|  |  |  |
