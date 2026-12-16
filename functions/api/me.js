
import {
  json,
  getUserFromRequest
} from "../_shared.js";

export async function onRequestGet({ request, env }) {
  try {
    const user = await getUserFromRequest(request, env);

    if (!user) {
      return json({ loggedIn: false }, 401);
    }

    return json({
      loggedIn: true,
      user: {
        id: user.id,
        username: user.username,
        role: user.role
      }
    });
  } catch (error) {
    return json({ error: "Ошибка проверки аккаунта." }, 500);
  }
}
