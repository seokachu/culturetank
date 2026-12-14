// v1 동결본(레포 루트 v1/)을 public/v1 로 복사한다. 원본은 하나만 두고 커밋하지 않는다. (ADR-0001, ADR-0010)
import { cpSync, rmSync } from "node:fs";
import { fileURLToPath } from "node:url";

const src = fileURLToPath(new URL("../../../v1", import.meta.url));
const dest = fileURLToPath(new URL("../public/v1", import.meta.url));

rmSync(dest, { recursive: true, force: true });
cpSync(src, dest, { recursive: true });
console.log("v1 copied →", dest);
