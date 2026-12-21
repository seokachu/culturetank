# App Store 심사 준비 (탱크산책)

App Store Connect(앱 ID 6848823794)에 그대로 옮겨 적는 값들. 실제 등록은 사용자가 직접 한다.

## 1. 앱 정보

| 항목 | 값 |
| --- | --- |
| 이름 | 탱크산책 |
| 부제 (30자) | 공원 행사와 길찾기를 한 손에 |
| 기본 언어 | 한국어 |
| 카테고리 | 여행 (보조: 라이프스타일) |
| 연령 등급 | 4+ (모든 질문 "없음") |
| 저작권 | 2026 Seoyoung Park |
| 개인정보 처리방침 URL | https://culturetank.vercel.app/privacy |
| 지원 URL | https://culturetank.vercel.app/faq |
| 마케팅 URL | https://culturetank.vercel.app |

## 2. 설명

**프로모션 텍스트 (170자)**

석유비축기지를 고쳐 만든 마포의 문화공원, 이번 주에 열리는 행사부터 탱크별 이야기까지 한곳에서 둘러보세요.

**설명**

탱크산책은 마포 매봉산 자락의 옛 석유비축기지를 고쳐 만든 문화공원을 더 편하게 둘러보도록 돕는 앱이에요.

- 행사 소식: 공원에서 열리는 공연·전시·마켓을 날짜별로 보고, 관심 행사로 저장해 두면 시작 전에 알림을 받아요.
- 탱크 안내: T0부터 T6까지 탱크마다 어떤 공간인지 사진과 함께 소개해요.
- 오시는 길: 카카오맵·네이버 지도·티맵 중 쓰는 앱으로 바로 길찾기를 시작해요.
- 문의하기: 궁금한 점을 남기면 답변이 달릴 때 알림으로 알려 드려요.

이 앱은 개인 포트폴리오로 만든 비공식 앱이며, 실제 공원 운영 기관과 관계가 없어요. 행사·운영 정보는 공개된 자료를 정리한 것이라 실제와 다를 수 있으니, 방문 전에 공식 안내를 함께 확인해 주세요.

**키워드 (100자)**

문화비축기지,공원,마포,상암,행사,전시,공연,산책,나들이,길찾기,월드컵공원,매봉산

## 3. 앱 개인정보 (App Privacy)

추적: 하지 않음. 아래 항목은 모두 "사용자와 연결됨", "추적에 사용 안 함", 목적은 "앱 기능".

| 데이터 | 언제 |
| --- | --- |
| 이름 | 로그인할 때 (닉네임) |
| 이메일 주소 | 로그인할 때 |
| 사용자 ID | 소셜 계정 식별자 |
| 기기 ID | 푸시 알림을 켤 때 (알림 기기 토큰) |
| 고객 지원 | 문의 내용 |
| 사진 또는 비디오 | 문의에 첨부한 사진 |
| 제품 상호 작용 | 저장한 관심 행사 |

## 4. 심사 메모 (App Review Information)

로그인 정보: 심사용 계정 없음. 앱의 마이 탭 → "Apple로 계속하기"로 바로 가입·로그인할 수 있다.

메모에 붙여 넣을 글 (영어):

> Tank Walk is an unofficial personal portfolio app for a public culture park in Seoul (Oil Tank Culture Park). It is not affiliated with the park operator; this is stated in the app footer and the terms.
>
> Sign-in: please use "Apple로 계속하기" (Sign in with Apple) on the My tab. No demo account is needed. Account deletion: My tab → 회원 탈퇴.
>
> Native features beyond the website: a native tab bar, push notifications for saved events and inquiry replies, launching Kakao Map / Naver Map / TMAP for directions, Sign in with Apple, and an offline screen.

## 5. 스크린샷

원본은 6.9인치(1320×2868) 5장. App Store Connect의 필수 칸은 6.3인치라 1206×2622로 줄여 올린다(다른 크기는 자동으로 맞춰진다). 파일 이름 번호 순서: 홈, 행사 목록, 행사 상세, 탱크 안내, 오시는 길. [`docs/assets/app-store/`](assets/app-store/)에 있다. 마이 화면은 개인정보가 나올 수 있어 뺐다.

## 6. 남은 일

- [x] Apple 로그인이 들어간 빌드 5를 TestFlight에서 확인 (로그인·로그아웃·탈퇴, 2026-12-20)
- [x] 스크린샷 5장
- [x] Apple 로그인 회원 탈퇴 때 Apple 연결 해지: 빌드 7에서 확인, Apple 해지 메일 받음 (FN-072, 2026-12-21)
- [x] App Store Connect에 소개 글, 스크린샷, 빌드 7, 부제, 카테고리, 연령 등급, 개인정보 항목 입력
- [x] 심사 연락처, 판매 지역(대한민국만)·가격(무료), 개인정보 항목 게시 (2026-12-22)
- [x] 스크린샷 5장 다시 찍어 교체 (2026-12-22)
- [x] 새 아이콘이 들어간 빌드 8로 교체
- [x] 콘텐츠 권한 답변: 서울시 포스터는 공공누리 제1유형, KOPIS 포스터는 쓰지 않음, 사진은 직접 찍은 것만
- [x] 심사 제출 (빌드 8, 2026-12-22). 승인되면 자동 공개
