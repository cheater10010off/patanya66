
import {
  json,
  getUserFromRequest
} from "../../../_shared.js";

export async function onRequestDelete({ request, env, params }) {
  try {
    const admin = await getUserFromRequest(request, env);

    if (!admin || admin.role !== "admin" ||
        admin.username !== "patanya66off") {
      return json({ error: "Доступ запрещён." }, 403);
    }

    const id = Number(params.id);

    if (!Number.isSafeInteger(id) || id <= 0) {
      return json({ error: "Неверный ID пользователя." }, 400);
    }

    if (id === admin.id) {
      return json({ error: "Нельзя удалить собственный аккаунт." }, 400);
    }

    const user = await env.DB.prepare(
      "SELECT username FROM users WHERE id = ?"
    ).bind(id).first();

    if (!user) {
      return json({ error: "Пользователь не найден." }, 404);
    }

    if (user.username.toLowerCase() === "patanya66off") {
      return json({ error: "Нельзя удалить администратора." }, 403);
    }

    await env.DB.prepare(
      "DELETE FROM users WHERE id = ?"
    ).bind(id).run();

    return json({ success: true, message: "Пользователь удалён." });

  } catch (error) {
    return json({ error: "Не удалось удалить пользователя." }, 500);
  }
}
