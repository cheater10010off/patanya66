
import {
  json,
  getUserFromRequest
} from "../_shared.js";

export async function onRequestPost({ request, env }) {
  try {
    const user = await getUserFromRequest(request, env);

    if (!user) {
      return json({ error: "Сначала войди в аккаунт." }, 401);
    }

    if (!env.OPENAI_API_KEY) {
      return json({ error: "API-ключ OpenAI не настроен." }, 503);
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
          model: "gpt-4o-mini",
          instructions: "Ты дружелюбный помощник сайта patanya66ии. Отвечай на русском языке, если пользователь не попросил другой язык.",
          input: message,
          store: false,
          max_output_tokens: 1500
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      console.error("OPENAI ERROR:", response.status, data.error);

      return json({
        error: "OpenAI API: " +
          (data.error?.message || "Неизвестная ошибка"),
        code: data.error?.code || null,
        status: response.status
      }, 502);
    }

    const reply = (data.output || [])
      .filter(item => item.type === "message")
      .flatMap(item => item.content || [])
      .filter(item => item.type === "output_text")
      .map(item => item.text)
      .join("\n");

    if (!reply) {
      return json({ error: "ИИ не вернул ответ." }, 502);
    }

    return json({
      success: true,
      reply
    });

  } catch (error) {
    console.error("CHAT ERROR:", error);

    return json({
      error: "Ошибка сервера: " + String(error.message || error)
    }, 500);
  }
}
