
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

    if (!env.YANDEX_API_KEY || !env.YANDEX_FOLDER_ID) {
      return json({
        error: "Не настроены ключ или Folder ID Яндекса."
      }, 503);
    }

    const body = await request.json();
    const message = String(body.message || "").trim();

    if (!message) {
      return json({ error: "Напиши сообщение." }, 400);
    }

    if (message.length > 10000) {
      return json({ error: "Сообщение слишком длинное." }, 400);
    }

    const folderId = env.YANDEX_FOLDER_ID;

    const response = await fetch(
      "https://ai.api.cloud.yandex.net/v1/responses",
      {
        method: "POST",
        headers: {
          "Authorization": `Api-Key ${env.YANDEX_API_KEY}`,
          "Content-Type": "application/json",
          "x-folder-id": folderId
        },
        body: JSON.stringify({
          model: `gpt://${folderId}/yandexgpt-lite`,
          instructions:
            "Ты дружелюбный помощник сайта patanya66ии. " +
            "Отвечай на русском языке, если пользователь не попросил другой язык.",
          input: message,
          max_output_tokens: 1500
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      console.error("YANDEX ERROR:", response.status, data);

      return json({
        error: "Ошибка YandexGPT: " +
          (data.message ||
           data.error?.message ||
           JSON.stringify(data)),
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
      return json({
        error: "Яндекс не вернул текстовый ответ."
      }, 502);
    }

    return json({
      success: true,
      reply
    });

  } catch (error) {
    console.error("YANDEX CHAT ERROR:", error);

    return json({
      error: "Ошибка сервера: " +
        String(error.message || error)
    }, 500);
  }
}
