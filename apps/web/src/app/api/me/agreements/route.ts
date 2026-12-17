import { handle } from "@/server/api";
import { requireUser } from "@/server/session";
import { agreeTerms } from "@/server/services/me";

// API-052
export const POST = handle(async () => agreeTerms(await requireUser()));
