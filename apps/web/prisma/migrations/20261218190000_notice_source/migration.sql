-- AlterTable
ALTER TABLE "Notice" ADD COLUMN     "isEdited" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "sourceId" TEXT;

-- 이미 직접 옮겨 적은 공지는 글 번호를 이어서, 자동으로 가져올 때 두 번 들어가거나 덮어쓰지 않게 한다
UPDATE "Notice" n SET "sourceId" = s.num, "isEdited" = true
FROM (SELECT DISTINCT ON (num) id, num FROM (SELECT id, "deletedAt", substring("content" from 'parks\.seoul\.go\.kr[^\s]*bIdx=(\d+)') AS num FROM "Notice") x WHERE num IS NOT NULL ORDER BY num, ("deletedAt" IS NOT NULL), id) s
WHERE n.id = s.id;

-- CreateIndex
CREATE UNIQUE INDEX "Notice_sourceId_key" ON "Notice"("sourceId");
