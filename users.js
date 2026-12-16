
import {
  json,
  getUserFromRequest
} from "../../_shared.js";

export async function onRequestGet({ request, env }) {
  try {
    const admin = await getUserFromRequest(request, env);

    if (!admin || admin.role !== "admin" ||
        admin.username !== "patanya66off") {
      return json({ error: "Доступ запрещён." }, 403);
    }

    const result = await env.DB.prepare(`
      SELECT id, username, role, created_at
      FROM users
      ORDER BY id DESC
    `).all();

    return json({
      success: true,
      users: result.results
    });

  } catch (error) {
    return json({ error: "Не удалось получить пользователей." }, 500);
  }
}
