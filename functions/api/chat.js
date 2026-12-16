
import {
  json,
  getUserFromRequest
} from "../_shared.js";

export async function onRequestPost({ request, env }) {
  try {
    // Проверяем, что пользователь вошёл в аккаунт.
    const user = await getUserFromRequest(request, env);

    if (!user) {
      return json({ error: "Сначала войди в аккаунт." }, 401);
    }

    if (!env.OPENAI_API_KEY) {
      return json({ error: "API-ключ ChatGPT ещё не настроен." }, 503);
    }

    const body = await request.json();
    const message = String(body.message || "").trim();

    if (!message) {
      return json({ error: "Напиши сообщение." }, 400);
    }

    if (message.length > 10000) {
      return json({ error: "Сообщение слишком длинное." }, 400);
    }

    const response = await fetch(
      "https://api.openai.com/v1/responses",
      {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${env.OPENAI_API_KEY}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          model: env.OPENAI_MODEL || "gpt-6.3-astra",
          instructions: "Ты дружелюбный помощник сайта patanya66ии. Отвечай на русском языке, если пользователь не попросил другой язык.",
          input: message,
          store: false,
          max_output_tokens: 1500
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return json({
        error: "Ошибка при обращении к ChatGPT. Проверь настройки API."
      }, 502);
    }

    const reply = (data.output || [])
      .filter(item => item.type === "message")
      .flatMap(item => item.content || [])
      .filter(item => item.type === "output_text")
      .map(item => item.text)
      .join("\n");

    if (!reply) {
      return json({ error: "ChatGPT не вернул ответ." }, 502);
    }

    return json({ success: true, reply });

  } catch (error) {
    return json({ error: "Не удалось связаться с ChatGPT." }, 500);
  }
}
