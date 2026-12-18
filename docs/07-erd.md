# 07. ERD (DB 설계)

- 상태: 초안
- 최종 수정일: 2026-12-14
- 관련 문서: [05 기능명세서](05-feature-spec.md), [06 API 명세](06-api-spec.md), [ADR-0002](adr/0002-backend-route-handlers-prisma.md), [ADR-0003](adr/0003-auth-social-login.md)
- 실제 스키마: `prisma/schema.prisma` (만든 뒤에는 이 문서와 다르면 스키마가 기준)

> DB는 PostgreSQL, ORM은 Prisma입니다. `[확인 필요]`는 초안에서 가정한 내용입니다.

## 1. 다이어그램

```mermaid
erDiagram
    User ||--o{ Account : "소셜 계정"
    User ||--o{ Session : "로그인 세션"
    User ||--o{ Inquiry : "작성"
    User ||--o{ EventFavorite : "관심 등록"
    User ||--o{ DeviceToken : "기기"
    User ||--o{ PushLog : "받은 알림"
    User |o--o{ Notice : "작성(관리자)"
    User |o--o{ InquiryAnswer : "답변(관리자)"
    Event ||--o{ EventFavorite : ""
    Event |o--o{ PushLog : ""
    Inquiry ||--o| InquiryAnswer : "답변"
    Inquiry |o--o{ Attachment : "첨부"
    Notice |o--o{ Attachment : "첨부"

    User {
        string id PK "cuid"
        string name
        string email "nullable"
        string image
        enum role "USER | ADMIN"
        boolean notifyEvent "관심 행사 알림"
        boolean notifyInquiry "문의 답변 알림"
        datetime agreedTermsAt "약관 동의 시각"
        datetime createdAt
    }
    Account {
        string id PK
        string userId FK
        string provider "kakao | google | apple"
        string providerAccountId
        string refresh_token
    }
    Session {
        string id PK
        string sessionToken UK
        string userId FK
        datetime expires
    }
    Notice {
        int id PK
        string title
        text content
        boolean isPinned
        int viewCount
        string authorId FK "nullable"
        string sourceId UK "nullable, 공원 새소식 글 번호"
        boolean isEdited "직접 고친 글"
        datetime createdAt
        datetime deletedAt "소프트 삭제"
    }
    Event {
        int id PK
        string title
        date startDate
        date endDate
        string time
        string place
        string target
        string fee
        string contact
        string imageUrl
        text content
        string sourceId UK "서울시·KOPIS 번호"
        string sourceUrl
        boolean isEdited
        datetime deletedAt
    }
    EventFavorite {
        string userId PK,FK
        int eventId PK,FK
        datetime createdAt
    }
    Faq {
        int id PK
        enum category
        string question
        text answer
        int sortOrder
    }
    Inquiry {
        int id PK
        string userId FK
        enum category
        string title
        text content
        enum status "RECEIVED | ANSWERED"
        datetime createdAt
    }
    InquiryAnswer {
        int id PK
        int inquiryId FK,UK
        string adminId FK "nullable"
        text content
        datetime createdAt
        datetime updatedAt
    }
    Attachment {
        string id PK
        string uploaderId FK
        int noticeId FK "nullable"
        int inquiryId FK "nullable"
        string storageKey
        string fileName
        string mimeType
        int size
    }
    DeviceToken {
        string id PK
        string userId FK
        string token UK
        string platform "ios"
        datetime lastSeenAt
    }
    PushLog {
        string id PK
        string userId FK
        enum type "EVENT_REMINDER | INQUIRY_ANSWERED"
        int eventId FK "nullable"
        int inquiryId "nullable"
        datetime sentAt
    }
```

Auth.js가 쓰는 `Account`, `Session`, `VerificationToken`은 [Prisma 어댑터 기본 모델](https://authjs.dev/getting-started/adapters/prisma)을 그대로 쓰고 다이어그램에는 주요 컬럼만 적었습니다.

## 2. 테이블 설명

| 테이블 | 설명 | 관련 기능 | 주요 제약 |
| --- | --- | --- | --- |
| User | 회원. 알림 설정도 여기에 둠 | FN-070, 072, 081 | `email` unique(빈 값 허용), `role` 기본 USER |
| Account | 소셜 계정 연결 (Auth.js) | FN-070 | (`provider`, `providerAccountId`) unique |
| Session | 로그인 세션 (Auth.js) | FN-070, 071 | `sessionToken` unique |
| Notice | 공지사항 | FN-030, 031, 091 | 고정 공지 3개 제한은 API에서 확인 |
| Event | 행사 | FN-040, 041, 092 | `endDate >= startDate`. 상태 컬럼 없음(날짜로 계산). `sourceId`가 숫자면 서울시(FN-096), `PF`로 시작하면 공연예술통합전산망(FN-097), `PARK`로 시작하면 공원 새소식(FN-098)에서 온 행사 |
| EventFavorite | 회원 ↔ 행사 관심 등록 | FN-042, 073 | (`userId`, `eventId`) 복합 PK → 중복 등록 불가 |
| Faq | 자주하는 질문 | FN-050, 093 | (`category`, `sortOrder`)로 정렬 |
| Inquiry | 1:1 문의 | FN-060~062 | 답변이 있으면 수정·삭제 불가(API에서 확인) |
| InquiryAnswer | 문의 답변 | FN-094 | `inquiryId` unique → 문의 1개에 답변 1개 |
| Attachment | 공지·문의 첨부파일 정보. 파일 자체는 외부 저장소에 둠 | FN-060, 091 | `noticeId`, `inquiryId` 중 최대 하나만 값이 있음 |
| DeviceToken | 푸시 알림용 Expo 푸시 토큰 ([ADR-0009](adr/0009-push-expo.md)) | FN-080 | `token` unique. 회원 1명이 여러 기기 가능 |
| PushLog | 보낸 푸시 기록 | FN-082, 083 | (`userId`, `type`, `eventId`) unique → 같은 행사 알림 중복 발송 방지 |

## 3. 설계 결정

| 결정 | 이유 |
| --- | --- |
| 행사 상태(진행 중·예정·종료)를 저장하지 않음 | 날짜가 지나면 저절로 바뀌어야 해서, 저장하면 매일 갱신 작업이 필요함. 조회할 때 오늘(KST)과 비교해 계산 |
| 행사 날짜는 `date` 타입(`@db.Date`) | 시간대 때문에 날짜가 하루 밀리는 문제를 막음 |
| 답변을 별도 테이블(InquiryAnswer)로 분리 | 답변에 작성자·작성일·수정일이 따로 있음. 나중에 여러 번 답변하는 구조로 바꾸기 쉬움 |
| 알림 설정을 User 컬럼으로 둠 | 설정이 2개뿐이라 테이블을 따로 만들 필요가 없음 |
| 공지·행사는 소프트 삭제(`deletedAt`) | 실수로 지웠을 때 되살릴 수 있음. 조회할 때 `deletedAt IS NULL` 조건을 항상 붙임 |
| 문의·FAQ는 실제 삭제 | 문의는 회원이 지우면 남길 이유가 없고, FAQ는 이력이 필요 없음 |
| 첨부파일은 먼저 올리고 나중에 연결 | 문의 작성 중 파일을 바로 업로드하므로(FN-060) 처음엔 `inquiryId`가 비어 있음. 24시간 지나도 연결되지 않은 파일은 정리 작업으로 삭제 |
| 공지 조회수 중복 방지는 DB에 저장하지 않음 | 쿠키로 하루 1회만 올림. 조회 기록 테이블은 만들지 않음 |
| ID: 회원 관련은 cuid 문자열, 콘텐츠는 자동 증가 숫자 | 회원 ID는 주소에 노출돼도 추측하기 어렵게, 공지·행사는 `/notice/12`처럼 짧은 주소를 위해 숫자 사용 |

## 4. 회원 탈퇴 시 삭제 범위 (FN-072)

| 테이블 | User 삭제 시 | Prisma `onDelete` |
| --- | --- | --- |
| Account, Session | 함께 삭제 | Cascade |
| EventFavorite, DeviceToken, PushLog | 함께 삭제 | Cascade |
| Inquiry → InquiryAnswer, Attachment | 함께 삭제 (저장소의 파일도 삭제) `[확인 필요]` | Cascade |
| Notice.authorId, InquiryAnswer.adminId | 글은 남기고 작성자만 비움 | SetNull |
| Attachment.uploaderId | 연결된 문의가 지워지며 함께 삭제. 공지 첨부는 남김 | SetNull |

## 5. 인덱스

| 테이블 | 인덱스 | 쓰이는 곳 |
| --- | --- | --- |
| Notice | (`isPinned`, `createdAt`) | 공지 목록 정렬 |
| Event | (`startDate`), (`endDate`) | 상태 필터, 알림 대상 찾기 |
| Faq | (`category`, `sortOrder`) | 분류별 목록 |
| Inquiry | (`userId`, `createdAt`), (`status`, `createdAt`) | 내 문의, 관리자 미답변 목록 |
| DeviceToken | (`userId`) | 알림 발송 |

검색(FN-002)은 처음엔 `ILIKE '%검색어%'`로 만들고, 느려지면 PostgreSQL `pg_trgm` 인덱스를 추가한다.

## 6. Prisma 스키마 초안

```prisma
enum Role {
  USER
  ADMIN
}
enum InquiryCategory {
  RENTAL
  FILMING
  FACILITY
  EVENT
  ETC
}
enum InquiryStatus {
  RECEIVED
  ANSWERED
}
enum FaqCategory {
  USAGE
  RENTAL
  FACILITY
  ETC
}
enum PushType {
  EVENT_REMINDER
  INQUIRY_ANSWERED
}

model User {
  id             String    @id @default(cuid())
  name           String?
  email          String?   @unique
  emailVerified  DateTime?
  image          String?
  role           Role      @default(USER)
  notifyEvent    Boolean   @default(true)
  notifyInquiry  Boolean   @default(true)
  agreedTermsAt  DateTime?
  createdAt      DateTime  @default(now())
  updatedAt      DateTime  @updatedAt

  accounts       Account[]
  sessions       Session[]
  inquiries      Inquiry[]
  favorites      EventFavorite[]
  devices        DeviceToken[]
  pushLogs       PushLog[]
  notices        Notice[]
  answers        InquiryAnswer[]
  attachments    Attachment[]
}

// Account, Session, VerificationToken: Auth.js Prisma 어댑터 기본 모델 (onDelete: Cascade)

model Notice {
  id          Int          @id @default(autoincrement())
  title       String       @db.VarChar(100)
  content     String
  isPinned    Boolean      @default(false)
  viewCount   Int          @default(0)
  authorId    String?
  author      User?        @relation(fields: [authorId], references: [id], onDelete: SetNull)
  attachments Attachment[]
  createdAt   DateTime     @default(now())
  updatedAt   DateTime     @updatedAt
  deletedAt   DateTime?

  @@index([isPinned, createdAt])
}

model Event {
  id         Int             @id @default(autoincrement())
  title      String          @db.VarChar(100)
  startDate  DateTime        @db.Date
  endDate    DateTime        @db.Date
  time       String?
  place      String          @db.VarChar(50)
  target     String?
  fee        String?
  contact    String?
  imageUrl   String?
  content    String
  sourceId   String?         @unique
  sourceUrl  String?
  isEdited   Boolean         @default(false)
  favorites  EventFavorite[]
  pushLogs   PushLog[]
  createdAt  DateTime        @default(now())
  updatedAt  DateTime        @updatedAt
  deletedAt  DateTime?

  @@index([startDate])
  @@index([endDate])
}

model EventFavorite {
  userId    String
  eventId   Int
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  event     Event    @relation(fields: [eventId], references: [id], onDelete: Cascade)
  createdAt DateTime @default(now())

  @@id([userId, eventId])
}

model Faq {
  id        Int         @id @default(autoincrement())
  category  FaqCategory
  question  String      @db.VarChar(200)
  answer    String
  sortOrder Int         @default(0)
  createdAt DateTime    @default(now())
  updatedAt DateTime    @updatedAt

  @@index([category, sortOrder])
}

model Inquiry {
  id          Int             @id @default(autoincrement())
  userId      String
  user        User            @relation(fields: [userId], references: [id], onDelete: Cascade)
  category    InquiryCategory
  title       String          @db.VarChar(50)
  content     String
  status      InquiryStatus   @default(RECEIVED)
  answer      InquiryAnswer?
  attachments Attachment[]
  createdAt   DateTime        @default(now())
  updatedAt   DateTime        @updatedAt

  @@index([userId, createdAt])
  @@index([status, createdAt])
}

model InquiryAnswer {
  id        Int      @id @default(autoincrement())
  inquiryId Int      @unique
  inquiry   Inquiry  @relation(fields: [inquiryId], references: [id], onDelete: Cascade)
  adminId   String?
  admin     User?    @relation(fields: [adminId], references: [id], onDelete: SetNull)
  content   String
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}

model Attachment {
  id         String   @id @default(cuid())
  uploaderId String?
  uploader   User?    @relation(fields: [uploaderId], references: [id], onDelete: SetNull)
  noticeId   Int?
  notice     Notice?  @relation(fields: [noticeId], references: [id], onDelete: Cascade)
  inquiryId  Int?
  inquiry    Inquiry? @relation(fields: [inquiryId], references: [id], onDelete: Cascade)
  storageKey String
  fileName   String
  mimeType   String
  size       Int
  createdAt  DateTime @default(now())
}

model DeviceToken {
  id         String   @id @default(cuid())
  userId     String
  user       User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  token      String   @unique
  platform   String   @default("ios")
  createdAt  DateTime @default(now())
  lastSeenAt DateTime @default(now())

  @@index([userId])
}

model PushLog {
  id        String   @id @default(cuid())
  userId    String
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  type      PushType
  eventId   Int?
  event     Event?   @relation(fields: [eventId], references: [id], onDelete: SetNull)
  inquiryId Int?
  sentAt    DateTime @default(now())

  @@unique([userId, type, eventId])
}
```

## 7. 열린 질문

- [ ] 같은 이메일의 다른 소셜 계정: `email`이 unique라서 Auth.js는 기본적으로 두 번째 로그인을 막는다(`OAuthAccountNotLinked`). 기능명세서의 "별도 계정으로 만든다"와 맞지 않으므로 ① 이메일 unique를 풀거나 ② 자동 연결을 허용하거나 ③ 안내 후 막기 중 정해야 함
- [ ] 카카오는 이메일 제공이 선택 동의, Apple은 가린 이메일을 줄 수 있음 → `email`을 필수로 두지 않음(현재 안)
- [ ] 탈퇴 시 문의 기록 삭제 범위 (기능명세서와 함께 결정)
- [x] 첨부파일 저장소: Cloudflare R2 ([ADR-0006](adr/0006-file-storage-r2.md)). `storageKey`는 R2 객체 키, 버킷은 용도(공개/비공개)로 정함

## 8. 변경 이력

| 날짜 | 변경 | 마이그레이션 이름 |
| --- | --- | --- |
| 2026-12-14 | 초안 작성 (Auth.js 3개 포함 테이블 13개) | 아직 없음 |
| 2026-12-15 | 첫 마이그레이션 적용 (스키마 6장 그대로, Prisma 7 `prisma-client` 생성기) | `20261214171034_init` |
