import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const { code, language } = await request.json();

    if (!code || typeof code !== "string" || code.trim().length === 0) {
      return NextResponse.json(
        { error: "Código não fornecido ou vazio" },
        { status: 400 }
      );
    }

    const apiKey = process.env.OPENROUTER_API_KEY;
    if (!apiKey) {
      console.error("OPENROUTER_API_KEY não configurada");
      return NextResponse.json(
        { error: "Serviço de IA não configurado" },
        { status: 500 }
      );
    }

    const languageLabel = language && language !== "auto" ? language : "detectar automaticamente";
    const prompt = `Explique o seguinte código de forma simples e didática, em português, para um estudante ou desenvolvedor iniciante. A linguagem é: ${languageLabel}.

Código:
\`\`\`${language !== "auto" ? language : ""}
${code.trim()}
\`\`\`

Explique:
1. O que o código faz (resumo geral)
2. Explicação linha a linha das partes importantes
3. Conceitos principais usados
4. Exemplo prático de uso (se aplicável)

Use linguagem simples, evite jargão desnecessário. Formate com markdown.`;

    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "HTTP-Referer": "https://explicacode.com",
        "X-Title": "ExplicaCode",
      },
      body: JSON.stringify({
        model: "deepseek/deepseek-v4-flash",
        messages: [
          {
            role: "system",
            content: "Você é um professor de programação paciente e didático. Explica código de forma clara, passo a passo, em português, para estudantes e iniciantes. Use formatação markdown quando ajudar."
          },
          {
            role: "user",
            content: prompt
          }
        ],
        temperature: 0.3,
        max_tokens: 2000,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error("Erro OpenRouter:", response.status, errorData);
      return NextResponse.json(
        { error: "Erro ao chamar a IA. Tente novamente." },
        { status: 502 }
      );
    }

    const data = await response.json();
    const explanation = data.choices?.[0]?.message?.content;

    if (!explanation) {
      return NextResponse.json(
        { error: "Resposta vazia da IA" },
        { status: 502 }
      );
    }

    return NextResponse.json({ explanation });
  } catch (error) {
    console.error("Erro na API /api/explicar:", error);
    return NextResponse.json(
      { error: "Erro interno do servidor" },
      { status: 500 }
    );
  }
}