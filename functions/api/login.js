
import {
  json,
  verifyPassword,
  createSession,
  sessionCookie
} from "../_shared.js";

export async function onRequestPost({ request, env }) {
  try {
    const body = await request.json();
    const username = String(body.username || "").trim();
    const password = String(body.password || "");

    if (!username || !password) {
      return json({ error: "Заполни имя и пароль." }, 400);
    }

    const user = await env.DB.prepare(
      "SELECT id, username, password_hash FROM users WHERE username = ?"
    ).bind(username).first();

    if (!user || !(await verifyPassword(password, user.password_hash))) {
      return json({ error: "Неверное имя или пароль." }, 401);
    }

    const token = await createSession(env, user.id);

    return json({
      success: true,
      username: user.username
    }, 200, {
      "Set-Cookie": sessionCookie(token)
    });

  } catch (error) {
    return json({ error: "Ошибка входа." }, 500);
  }
}
