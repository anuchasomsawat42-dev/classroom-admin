import { NextRequest, NextResponse } from "next/server";

const DEFAULT_GOOGLE_SCRIPT_URL =
  "https://script.google.com/macros/s/AKfycbzQfAEyPGa2o0TVVsnF043HP2PhegMFvo3fP2XJHLpt_2mN5FtxOkn88y4SmMD64CDUpw/exec";

function getEndpoint() {
  return (
    process.env.GOOGLE_SCRIPT_API_URL ||
    process.env.NEXT_PUBLIC_GOOGLE_SCRIPT_API_URL ||
    DEFAULT_GOOGLE_SCRIPT_URL
  );
}

function getSecret() {
  return (
    process.env.GOOGLE_SCRIPT_API_SECRET ||
    process.env.NEXT_PUBLIC_GOOGLE_SCRIPT_API_SECRET ||
    ""
  );
}

function getErrorMessage(data: unknown, fallback: string) {
  if (data && typeof data === "object" && "error" in data) {
    const value = data.error;
    if (typeof value === "string" && value.trim()) {
      return value.trim();
    }
  }

  return fallback;
}

async function callGoogleScript(action: string, payload: Record<string, unknown>) {
  const response = await fetch(getEndpoint(), {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      action,
      secret: getSecret(),
      ...payload
    }),
    cache: "no-store"
  });

  const text = await response.text();
  let data: unknown = null;

  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = {
      ok: false,
      error: text || "Google Apps Script ส่งข้อมูลกลับไม่ถูกต้อง"
    };
  }

  if (!response.ok) {
    return {
      ok: false as const,
      status: 502,
      body: {
        ok: false,
        error: `Google Apps Script ตอบกลับ ${response.status}`,
        details: data
      }
    };
  }

  if (data && typeof data === "object" && "ok" in data && data.ok === false) {
    return {
      ok: false as const,
      status: 502,
      body: {
        ok: false,
        error: getErrorMessage(data, "Google Apps Script ทำงานไม่สำเร็จ"),
        details: data
      }
    };
  }

  return {
    ok: true as const,
    status: 200,
    body: data
  };
}

export async function GET(request: NextRequest) {
  try {
    const classroom_key = request.nextUrl.searchParams.get("classroom_key") || "";
    const result = await callGoogleScript("listHomeroomFromNext", { classroom_key });
    return NextResponse.json(result.body, { status: result.status });
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        error: error instanceof Error ? error.message : "ไม่สามารถดึงข้อมูลโฮมรูมได้"
      },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const payload = await request.json();
    const result = await callGoogleScript("saveHomeroomFromNext", payload);
    return NextResponse.json(result.body, { status: result.status });
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        error: error instanceof Error ? error.message : "ไม่สามารถส่งข้อมูลโฮมรูมได้"
      },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const payload = await request.json();
    const result = await callGoogleScript("removeHomeroomFromNext", payload);
    return NextResponse.json(result.body, { status: result.status });
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        error: error instanceof Error ? error.message : "ไม่สามารถลบบันทึกโฮมรูมได้"
      },
      { status: 500 }
    );
  }
}
