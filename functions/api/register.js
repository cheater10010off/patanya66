
import {
  json,
  hashPassword,
  createSession,
  sessionCookie
} from "../_shared.js";

export async function onRequestPost({ request, env }) {
  try {
    const body = await request.json();
    const username = String(body.username || "").trim();
    const password = String(body.password || "");

    if (!/^[a-zA-Z0-9_]{3,20}$/.test(username)) {
      return json({
        error: "Имя должно содержать 3–20 символов: латинские буквы, цифры или _."
      }, 400);
    }

    if (password.length < 8 || password.length > 128) {
      return json({
        error: "Пароль должен содержать от 8 до 128 символов."
      }, 400);
    }

    // Имя администратора нельзя занять через регистрацию.
    if (username.toLowerCase() === "patanya66off") {
      return json({ error: "Это имя зарезервировано." }, 403);
    }

    const exists = await env.DB.prepare(
      "SELECT id FROM users WHERE username = ?"
    ).bind(username).first();

    if (exists) {
      return json({ error: "Такой аккаунт уже существует." }, 409);
    }

    const passwordHash = await hashPassword(password);

    const result = await env.DB.prepare(
      "INSERT INTO users (username, password_hash, role) VALUES (?, ?, 'user')"
    ).bind(username, passwordHash).run();

    const token = await createSession(env, result.meta.last_row_id);

    return json({
      success: true,
      username
    }, 201, {
      "Set-Cookie": sessionCookie(token)
    });

  } catch (error) {
    return json({ error: "Не удалось создать аккаунт." }, 500);
  }
}
