// Cloudflare Pages Function: finishes GitHub sign-in and hands the token to
// the editor window that opened this popup, using Decap CMS's message protocol.
interface Env {
  GITHUB_CLIENT_ID: string;
  GITHUB_CLIENT_SECRET: string;
}

export async function onRequestGet({
  request,
  env,
}: {
  request: Request;
  env: Env;
}) {
  const url = new URL(request.url);
  const cookieState = request.headers
    .get("Cookie")
    ?.match(/(?:^|;\s*)decap_oauth_state=([^;]+)/)?.[1];
  const code = url.searchParams.get("code");
  let message: string;
  if (!code || !cookieState || cookieState !== url.searchParams.get("state")) {
    message = failure("Sign-in expired or was not started here. Try again.");
  } else {
    const response = await fetch(
      "https://github.com/login/oauth/access_token",
      {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
          "User-Agent": "arief-gusti-blog-editor",
        },
        body: JSON.stringify({
          client_id: env.GITHUB_CLIENT_ID,
          client_secret: env.GITHUB_CLIENT_SECRET,
          code,
        }),
      },
    );
    const result = (await response.json()) as {
      access_token?: string;
      error_description?: string;
    };
    message = result.access_token
      ? `authorization:github:success:${JSON.stringify({ token: result.access_token, provider: "github" })}`
      : failure(result.error_description || "GitHub sign-in failed.");
  }
  // Only this site's own editor window receives the token.
  const html = `<!doctype html><meta charset="utf-8"><title>Signing in…</title>
<script>
  const origin = ${JSON.stringify(url.origin)};
  const message = ${JSON.stringify(message)};
  window.addEventListener("message", (event) => {
    if (event.origin !== origin || event.data !== "authorizing:github") return;
    window.opener.postMessage(message, origin);
  });
  window.opener.postMessage("authorizing:github", origin);
</script>`;
  return new Response(html, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store",
      "Set-Cookie":
        "decap_oauth_state=; Path=/api/callback; HttpOnly; Secure; SameSite=Lax; Max-Age=0",
    },
  });
}

function failure(error: string) {
  return `authorization:github:error:${JSON.stringify({ message: error })}`;
}
