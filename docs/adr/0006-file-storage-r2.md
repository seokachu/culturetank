# ADR-0006: 파일 저장소는 Cloudflare R2로 한다

- 상태: 확정
- 날짜: 2026-12-15

## 배경

문의 첨부(10MB), 공지 첨부, 행사 대표 이미지를 저장할 곳이 필요하다. 서버리스 함수는 요청 본문 크기 제한(Vercel 기준 4.5MB)이 있어 파일을 서버로 받지 않고 저장소로 바로 올려야 한다([06 API 명세 API-041](../06-api-spec.md#api-041-post-apiuploads--api-046-post-apiuploadsidcomplete)). 문의 첨부는 본인과 관리자만 볼 수 있어야 한다.

## 선택지

| 선택지 | 장점 | 단점 |
| --- | --- | --- |
| Cloudflare R2 | S3와 같은 API(AWS SDK 그대로 사용), 서명된 업로드·다운로드 주소, 내려받기 비용 없음, 무료 10GB/월 | Cloudflare 계정·버킷·CORS 설정을 직접 해야 함 |
| Vercel Blob | Vercel 배포와 바로 연결, 브라우저 직접 업로드 기능 제공 | Vercel에 묶임, 배운 내용을 다른 곳에 옮기기 어려움 |
| AWS S3 | 업계 표준 | 내려받기 비용, IAM 설정이 처음엔 복잡함 |

## 결정

Cloudflare R2를 쓰고 `@aws-sdk/client-s3`, `@aws-sdk/s3-request-presigner`로 연결한다.

- 버킷 2개: `culturetank-public`(행사 이미지, 공지 첨부, 공개 주소 사용), `culturetank-private`(문의 첨부, 서명된 주소로만 읽기)
- 업로드: API-041이 몇 분만 유효한 서명된 PUT 주소를 발급하고, 브라우저가 R2로 직접 올린다.
- 확인: API-046이 R2에서 실제 크기와 파일 앞부분을 읽어 형식을 확인한다. 검사 전 파일은 비공개 버킷의 `pending/`에 두고, 통과한 사본만 원래 버킷으로 옮긴다.
- 다운로드: 비공개 파일은 요청할 때마다 몇 분만 유효한 서명된 GET 주소를 만든다.
- 버킷 CORS는 우리 도메인의 PUT만 허용한다.

## 영향

- 환경 변수: `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_PUBLIC_BUCKET`, `R2_PRIVATE_BUCKET`, `R2_PUBLIC_URL`
- 행사 이미지는 업로드 후 크기를 줄인 사본을 만들지, Next.js 이미지 최적화에 맡길지 구현할 때 정한다.
- S3 API를 쓰므로 나중에 AWS S3로 옮겨도 코드 변경이 적다.
