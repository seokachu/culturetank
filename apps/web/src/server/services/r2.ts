import "server-only";
import { CopyObjectCommand, DeleteObjectCommand, GetObjectCommand, HeadObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

// Cloudflare R2 (S3 호환). 키 앞부분 "public/" 은 공개 버킷, 나머지는 비공개 버킷.
const client = new S3Client({
  region: "auto",
  endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
  credentials: { accessKeyId: process.env.R2_ACCESS_KEY_ID ?? "", secretAccessKey: process.env.R2_SECRET_ACCESS_KEY ?? "" },
});

const bucketOf = (key: string) => (key.startsWith("public/") ? process.env.R2_PUBLIC_BUCKET! : process.env.R2_PRIVATE_BUCKET!);
const EXPIRES = 60 * 10;

/** 크기도 서명에 넣어, 처음 알린 크기와 다른 파일은 저장소가 받지 않는다 */
export const r2PresignPut = (key: string, mimeType: string, size: number) =>
  getSignedUrl(client, new PutObjectCommand({ Bucket: bucketOf(key), Key: key, ContentType: mimeType, ContentLength: size }), { expiresIn: EXPIRES });

export const r2PresignGet = (key: string, fileName: string) =>
  getSignedUrl(
    client,
    new GetObjectCommand({ Bucket: bucketOf(key), Key: key, ResponseContentDisposition: `attachment; filename*=UTF-8''${encodeURIComponent(fileName)}` }),
    { expiresIn: EXPIRES },
  );

export const r2PublicUrl = (key: string) => `${process.env.R2_PUBLIC_BASE_URL}/${key}`;

export async function r2Inspect(key: string) {
  try {
    const head = await client.send(new HeadObjectCommand({ Bucket: bucketOf(key), Key: key }));
    const obj = await client.send(new GetObjectCommand({ Bucket: bucketOf(key), Key: key, Range: "bytes=0-15" }));
    const bytes = await obj.Body!.transformToByteArray();
    return { size: head.ContentLength ?? 0, head: bytes };
  } catch {
    return null;
  }
}

export async function r2Copy(from: string, to: string, mimeType: string) {
  await client.send(
    new CopyObjectCommand({ Bucket: bucketOf(to), Key: to, CopySource: `${bucketOf(from)}/${from}`, ContentType: mimeType, MetadataDirective: "REPLACE" }),
  );
}

export async function r2Delete(key: string) {
  await client.send(new DeleteObjectCommand({ Bucket: bucketOf(key), Key: key }));
}
