
import {
  json,
  deleteSession,
  clearSessionCookie
} from "../_shared.js";

export async function onRequestPost({ request, env }) {
  try {
    await deleteSession(request, env);

    return json(
      { success: true, message: "Ты вышел из аккаунта." },
      200,
      { "Set-Cookie": clearSessionCookie() }
    );
  } catch (error) {
    return json({ error: "Не удалось выйти." }, 500);
  }
}
