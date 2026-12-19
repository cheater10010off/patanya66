export async function onRequestPost({ request, env }) {
  try {
    if (!env.OPENAI_API_KEY) {
      return Response.json(
        { error: "Не найден OPENAI_API_KEY в Cloudflare." },
        { status: 500 }
      );
    }

    const body = await request.json();
    const message = String(body.message || "").trim();

    if (!message) {
      return Response.json(
        { error: "Напиши сообщение." },
        { status: 400 }
      );
    }

    if (message.length > 5000) {
      return Response.json(
        { error: "Сообщение слишком длинное. Максимум 5000 символов." },
        { status: 400 }
      );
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
          instructions: "Ты — помощник сайта patanya66ии. Отвечай на русском языке, дружелюбно и понятно.",
          input: message,
          max_output_tokens: 1000
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return Response.json(
        {
          error: data.error?.message || "Ошибка OpenAI API."
        },
        { status: response.status }
      );
    }

    const answer = (data.output || [])
      .filter(item => item.type === "message")
      .flatMap(item => item.content || [])
      .filter(item => item.type === "output_text")
      .map(item => item.text)
      .join("\n");

    return Response.json({
      answer: answer || "ИИ не вернул текст."
    });

  } catch (error) {
    return Response.json(
      { error: "Ошибка сервера: " + error.message },
      { status: 500 }
    );
  }
}
