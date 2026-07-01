"use client";

import { useState } from "react";

const LANGUAGES = [
  { value: "auto", label: "Detectar automaticamente" },
  { value: "javascript", label: "JavaScript" },
  { value: "typescript", label: "TypeScript" },
  { value: "python", label: "Python" },
  { value: "java", label: "Java" },
  { value: "csharp", label: "C#" },
  { value: "cpp", label: "C++" },
  { value: "c", label: "C" },
  { value: "go", label: "Go" },
  { value: "rust", label: "Rust" },
  { value: "php", label: "PHP" },
  { value: "ruby", label: "Ruby" },
  { value: "swift", label: "Swift" },
  { value: "kotlin", label: "Kotlin" },
  { value: "html", label: "HTML" },
  { value: "css", label: "CSS" },
  { value: "sql", label: "SQL" },
  { value: "bash", label: "Bash/Shell" },
  { value: "json", label: "JSON" },
  { value: "yaml", label: "YAML" },
  { value: "markdown", label: "Markdown" },
];

export default function Home() {
  const [code, setCode] = useState("");
  const [language, setLanguage] = useState("auto");
  const [explanation, setExplanation] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const handleExplain = async () => {
    if (!code.trim()) {
      setError("Cole um código primeiro");
      return;
    }

    setLoading(true);
    setError("");
    setExplanation("");

    try {
      const response = await fetch("/api/explicar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: code.trim(), language }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Erro ao explicar o código");
      }

      setExplanation(data.explanation);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro inesperado");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(explanation);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-950 flex flex-col px-4 py-8 md:py-12">
      <main className="w-full max-w-4xl mx-auto flex flex-col gap-6 flex-1">
        <header className="text-center">
          <h1 className="text-4xl md:text-5xl font-bold text-white tracking-tight">
            ExplicaCode
          </h1>
          <p className="text-gray-400 mt-2 text-lg">
            Cole seu código e entenda o que ele faz
          </p>
        </header>

        <section className="bg-gray-900/50 border border-gray-800 rounded-2xl p-6 md:p-8 space-y-6">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label htmlFor="code-input" className="text-sm font-medium text-gray-300">
                Código
              </label>
              <select
                id="language-select"
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="bg-gray-800 border border-gray-700 text-white text-sm px-3 py-1.5 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                {LANGUAGES.map((lang) => (
                  <option key={lang.value} value={lang.value}>
                    {lang.label}
                  </option>
                ))}
              </select>
            </div>
            <textarea
              id="code-input"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Tab") {
                  e.preventDefault();
                  const start = e.currentTarget.selectionStart;
                  const end = e.currentTarget.selectionEnd;
                  setCode(
                    code.substring(0, start) + "  " + code.substring(end)
                  );
                  setTimeout(() => {
                    e.currentTarget.selectionStart = e.currentTarget.selectionEnd = start + 2;
                  }, 0);
                }
              }}
              placeholder="Cole seu código aqui...&#10;&#10;Exemplo:&#10;function soma(a, b) {&#10;  return a + b;&#10;}"
              className="w-full min-h-[280px] md:min-h-[350px] bg-gray-950 border border-gray-700 text-white text-sm font-mono p-4 rounded-xl resize-y focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent placeholder-gray-600"
              spellCheck={false}
              disabled={loading}
            />
          </div>

          <div className="flex items-center justify-between pt-2">
            <p className="text-xs text-gray-500">
              A chave da IA fica no servidor. Seu código não é salvo.
            </p>
            <button
              onClick={handleExplain}
              disabled={loading || !code.trim()}
              className="group px-8 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-700 disabled:cursor-not-allowed text-white font-medium rounded-xl transition-colors flex items-center gap-2"
            >
              {loading ? (
                <>
                  <svg
                    className="animate-spin h-5 w-5"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    />
                  </svg>
                  Explicando...
                </>
              ) : (
                <>
                  <svg
                    className="h-5 w-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"
                    />
                  </svg>
                  Explicar
                </>
              )}
            </button>
          </div>

          {error && (
            <div
              className="bg-red-900/30 border border-red-800 text-red-300 px-4 py-3 rounded-lg text-sm"
              role="alert"
            >
              {error}
            </div>
          )}
        </section>

        {explanation && (
          <section className="bg-gray-900/50 border border-gray-800 rounded-2xl p-6 md:p-8 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold text-white">Explicação</h2>
              <button
                onClick={handleCopy}
                className="px-4 py-2 bg-gray-800 hover:bg-gray-700 text-white text-sm font-medium rounded-lg transition-colors flex items-center gap-2"
              >
                {copied ? (
                  <>
                    <svg
                      className="h-4 w-4 text-green-400"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                    Copiado!
                  </>
                ) : (
                  <>
                    <svg
                      className="h-4 w-4"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3"
                      />
                    </svg>
                    Copiar
                  </>
                )}
              </button>
            </div>
            <div
              className="prose prose-invert max-w-none text-gray-200 whitespace-pre-wrap"
              dangerouslySetInnerHTML={{
                __html: explanation
                  .replace(/&/g, "&")
                  .replace(/</g, "<")
                  .replace(/>/g, ">")
                  .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
                  .replace(/\*(.*?)\*/g, "<em>$1</em>")
                  .replace(/`([^`]+)`/g, "<code class='bg-gray-800 px-1 py-0.5 rounded text-sm'>$1</code>")
                  .replace(/```(\w*)\n([\s\S]*?)```/g, "<pre class='bg-gray-900 p-4 rounded-lg overflow-x-auto'><code class='language-$1'>$2</code></pre>")
                  .replace(/\n/g, "<br />")
              }}
            />
          </section>
        )}

        {!explanation && !loading && (
          <section className="bg-gray-900/50 border border-gray-800 rounded-2xl p-12 md:p-16 text-center">
            <svg
              className="mx-auto h-16 w-16 text-gray-700"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
              />
            </svg>
            <p className="mt-4 text-gray-500 text-lg">
              A explicação aparecerá aqui
            </p>
          </section>
        )}

        <footer className="text-center text-gray-600 text-sm mt-auto py-4">
          <p>ExplicaCode — Feito para estudantes e devs iniciantes</p>
        </footer>
      </main>
    </div>
  );
}