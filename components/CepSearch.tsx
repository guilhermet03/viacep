"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import type { Cep } from "@/types/cep";

export default function CepSearch() {
  const [cep, setCep] = useState("");
  const [resultado, setResultado] = useState<Cep | null>(null);
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState("");

  function formatarCep(valor: string) {
    const numeros = valor.replace(/\D/g, "").slice(0, 8);
    if (numeros.length > 5) {
      return numeros.replace(/^(\d{5})(\d{1,3})$/, "$1-$2");
    }
    return numeros;
  }

  async function buscarCep(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const numero = cep.replace(/\D/g, "");

    if (numero.length !== 8) {
      setErro("Digite um CEP válido com 8 números.");
      setResultado(null);
      return;
    }

    setLoading(true);
    setErro("");
    setResultado(null);

    try {
      const response = await fetch(`https://viacep.com.br/ws/${numero}/json/`);

      if (!response.ok) {
        throw new Error("connection");
      }

      const data: unknown = await response.json();

      if (typeof data !== "object" || data === null || !("cep" in data)) {
        throw new Error("invalid");
      }

      const endereco = data as Cep;

      if (endereco.erro) {
        setErro("CEP não encontrado. Verifique os números.");
        return;
      }

      if (
        typeof endereco.localidade !== "string" ||
        typeof endereco.uf !== "string"
      ) {
        throw new Error("invalid");
      }

      setResultado(endereco);
    } catch (error) {
      if (error instanceof Error && error.message === "invalid") {
        setErro("A API retornou uma resposta inválida.");
      } else {
        setErro("Não foi possível conectar à API. Tente novamente.");
      }
    } finally {
      setLoading(false);
    }
  }

  function novaConsulta() {
    setCep("");
    setResultado(null);
    setErro("");
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-950 p-6">
      <div className="w-full max-w-lg rounded-2xl bg-white p-8 shadow-2xl">
        <div className="mb-6 text-center">
          <h1 className="text-3xl font-bold text-slate-900">Consulta de CEP</h1>
          <p className="mt-2 text-slate-500">
            Encontre endereços de qualquer lugar do Brasil.
          </p>
        </div>

        <form onSubmit={buscarCep}>
          <label htmlFor="cep" className="mb-2 block font-medium text-slate-700">
            Digite o CEP
          </label>

          <div className="flex gap-2">
            <input
              id="cep"
              type="text"
              inputMode="numeric"
              autoComplete="postal-code"
              placeholder="00000-000"
              maxLength={9}
              value={cep}
              onChange={(e) => {
                setCep(formatarCep(e.target.value));
                setErro("");
              }}
              disabled={loading}
              className="min-w-0 flex-1 rounded-xl border border-slate-300 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-100"
            />

            <button
              type="submit"
              disabled={loading}
              className="rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? "Buscando..." : "Buscar"}
            </button>
          </div>
        </form>

        {loading && (
          <div
            role="status"
            aria-live="polite"
            className="mt-6 rounded-xl bg-blue-50 p-4 text-center text-blue-700"
          >
            Consultando CEP, aguarde...
          </div>
        )}

        {erro && !loading && (
          <div
            role="alert"
            className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          >
            {erro}
          </div>
        )}

        {resultado && !loading && (
          <section
            aria-live="polite"
            className="mt-6 rounded-xl bg-slate-50 p-5"
          >
            <div className="mb-4 border-b border-slate-200 pb-3">
              <h2 className="text-xl font-bold text-slate-800">
                Endereço encontrado!
              </h2>
              <p className="text-sm text-green-600">
                Consulta realizada com sucesso.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {[
                ["CEP", resultado.cep],
                ["Logradouro", resultado.logradouro],
                ["Complemento", resultado.complemento],
                ["Bairro", resultado.bairro],
                ["Cidade", resultado.localidade],
                ["Estado", resultado.estado],
                ["UF", resultado.uf],
                ["DDD", resultado.ddd],
              ].map(([label, valor]) => (
                <div key={label}>
                  <span className="text-sm text-slate-500">{label}</span>
                  <p className="font-medium text-slate-900">
                    {valor || "Não informado"}
                  </p>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={novaConsulta}
              className="mt-6 w-full rounded-xl border border-slate-300 py-3 font-medium text-slate-700 transition hover:bg-slate-200"
            >
              Nova consulta
            </button>
          </section>
        )}
      </div>
    </main>
  );
}
