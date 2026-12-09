import { convertPage } from "@/lib/page-markdown/convert";
import { ConvertError } from "@/lib/page-markdown/guard";
import { ERROR_MESSAGES, FALLBACK_ERROR } from "@/lib/page-markdown/messages";

export const runtime = "nodejs";

export async function POST(request: Request) {
  let url = "";
  try {
    const body = await request.json();
    url = typeof body?.url === "string" ? body.url : "";
  } catch {
    // 본문이 없으면 빈 URL로 처리해 invalid_url 오류를 낸다.
  }
  try {
    return Response.json(await convertPage(url));
  } catch (error) {
    if (error instanceof ConvertError) {
      return Response.json({ error: ERROR_MESSAGES[error.code] }, { status: 422 });
    }
    return Response.json({ error: FALLBACK_ERROR }, { status: 500 });
  }
}
