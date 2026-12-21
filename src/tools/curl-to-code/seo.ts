import type { BilingualSeoContent } from "@/tools/seo";

const SAMPLE_CURL = `curl -X POST https://api.example.com/v1/users \\
  -H "Content-Type: application/json" \\
  -H "Authorization: Bearer TOKEN" \\
  -d '{"name":"Ada","role":"admin"}'`;

const SAMPLE_GO = `package main

import (
	"fmt"
	"io"
	"net/http"
	"strings"
)

func main() {
	body := strings.NewReader("{\\"name\\":\\"Ada\\",\\"role\\":\\"admin\\"}")
	req, err := http.NewRequest("POST", "https://api.example.com/v1/users", body)
	if err != nil {
		panic(err)
	}
	req.Header.Add("Content-Type", "application/json")
	req.Header.Add("Authorization", "Bearer TOKEN")
	client := http.DefaultClient
	res, err := client.Do(req)
	if err != nil {
		panic(err)
	}
	defer res.Body.Close()
	data, _ := io.ReadAll(res.Body)
	fmt.Println(res.StatusCode)
	fmt.Println(string(data))
}`;

const SAMPLE_AXIOS = `import axios from "axios";

const res = await axios({
  method: "post",
  url: "https://api.example.com/v1/users",
  headers: {
    "Content-Type": "application/json",
    "Authorization": "Bearer TOKEN",
  },
  data: {
    "name": "Ada",
    "role": "admin"
  },
});
console.log(res.data);`;

export const curlToCodeSeoContent: BilingualSeoContent = {
  en: {
    intro:
      "Convert a curl command to Go, JavaScript fetch, axios, Python requests, Node.js or HTTPie in one step, and turn code back into curl. The command is parsed in your browser, so the tokens, cookies and API keys it often contains never leave your machine.",
    sections: [
      {
        heading: "From curl to working code",
        paragraphs: [
          "Browser dev tools, API docs and Postman all export requests as curl. This converter reads that command, including line continuations (\\), mixed single and double quotes, the method, headers, JSON or form bodies, basic auth and multipart uploads, and writes the equivalent request in the language you pick.",
          "JSON bodies become native objects in axios and Python requests (data and json=payload), and a properly escaped body in Go net/http, so the result compiles and runs without hand-editing quotes.",
        ],
        example: [
          { label: "curl", code: SAMPLE_CURL },
          { label: "curl to Go (net/http)", code: SAMPLE_GO },
          { label: "curl to axios", code: SAMPLE_AXIOS },
        ],
      },
      {
        heading: "Supported targets",
        paragraphs: [
          "curl to Go (golang net/http), curl to JavaScript fetch, curl to axios, curl to Python requests, curl to Node.js https and curl to HTTPie. Switch the target to compare how the same request looks in each language.",
          "The reverse direction works too: paste a fetch, axios, Python requests, HTTPie or Node.js call and get the curl command, which is handy for sharing a reproducible request in a bug report or running it from a terminal.",
        ],
      },
    ],
    howTo: [
      {
        name: "Copy the request as curl",
        text: "In Chrome or Firefox dev tools, right-click a request in the Network tab and choose Copy as cURL, or copy the curl example from your API docs.",
      },
      { name: "Paste and pick a language", text: "Paste the command and choose Go, fetch, axios, Python, Node.js or HTTPie." },
      { name: "Copy the code", text: "Copy the generated code and drop it into your project." },
    ],
    faq: [
      {
        question: "How do I convert curl to Go?",
        answer:
          "Paste the curl command and select Go. The tool writes a complete net/http program: the request with its method, headers and body, the client call and the response read.",
      },
      {
        question: "How do I convert curl to axios or fetch?",
        answer:
          "Paste the curl command and select axios or fetch. Headers, method and body are mapped to the request options, and JSON bodies are written as JavaScript objects.",
      },
      {
        question: "Which curl options are supported?",
        answer:
          "The method (-X), headers (-H), request bodies (-d, --data, --data-raw and similar), form fields and file uploads (-F), basic auth (-u), cookies (-b), the user agent (-A) and line continuations. Options that change the request but have no equivalent in the target language, such as --compressed, a proxy or a client certificate, are flagged with a NOTE comment. Options that only change how curl itself runs, such as -s, -o, --fail or --max-time, are ignored.",
      },
      {
        question: "Is it safe to paste curl commands with tokens?",
        answer:
          "Yes. The conversion runs entirely in your browser and nothing is sent to a server, so authorization headers, cookies and API keys stay on your device.",
      },
    ],
  },
  es: {
    intro:
      "Convierte un comando curl a Go, JavaScript fetch, axios, Python requests, Node.js o HTTPie en un paso, y también código de vuelta a curl. El comando se procesa en tu navegador, así que los tokens, cookies y API keys que suele llevar nunca salen de tu equipo.",
    sections: [
      {
        heading: "De curl a código que funciona",
        paragraphs: [
          "Las dev tools del navegador, la documentación de APIs y Postman exportan peticiones como curl. Este convertidor lee ese comando, con continuaciones de línea (\\), comillas simples y dobles mezcladas, el método, las cabeceras, cuerpos JSON o de formulario, autenticación básica y subidas multipart, y escribe la petición equivalente en el lenguaje que elijas.",
          "Los cuerpos JSON se convierten en objetos nativos en axios y Python requests (data y json=payload), y en un cuerpo bien escapado en Go net/http, así que el resultado compila y corre sin arreglar comillas a mano.",
        ],
        example: [
          { label: "curl", code: SAMPLE_CURL },
          { label: "curl a Go (net/http)", code: SAMPLE_GO },
          { label: "curl a axios", code: SAMPLE_AXIOS },
        ],
      },
      {
        heading: "Lenguajes soportados",
        paragraphs: [
          "curl a Go (golang net/http), curl a JavaScript fetch, curl a axios, curl a Python requests, curl a Node.js https y curl a HTTPie. Cambia de lenguaje para comparar cómo se ve la misma petición en cada uno.",
          "También funciona al revés: pega una llamada de fetch, axios, Python requests, HTTPie o Node.js y obtén el comando curl, útil para compartir una petición reproducible en un reporte de bug o correrla desde la terminal.",
        ],
      },
    ],
    howTo: [
      {
        name: "Copia la petición como curl",
        text: "En las dev tools de Chrome o Firefox, haz clic derecho en una petición de la pestaña Network y elige Copy as cURL, o copia el ejemplo curl de la documentación de tu API.",
      },
      { name: "Pega y elige un lenguaje", text: "Pega el comando y elige Go, fetch, axios, Python, Node.js o HTTPie." },
      { name: "Copia el código", text: "Copia el código generado y úsalo en tu proyecto." },
    ],
    faq: [
      {
        question: "¿Cómo convierto curl a Go?",
        answer:
          "Pega el comando curl y elige Go. La herramienta escribe un programa net/http completo: la petición con su método, cabeceras y cuerpo, la llamada del cliente y la lectura de la respuesta.",
      },
      {
        question: "¿Cómo convierto curl a axios o fetch?",
        answer:
          "Pega el comando curl y elige axios o fetch. Las cabeceras, el método y el cuerpo pasan a las opciones de la petición, y los cuerpos JSON se escriben como objetos de JavaScript.",
      },
      {
        question: "¿Qué opciones de curl soporta?",
        answer:
          "El método (-X), cabeceras (-H), cuerpos (-d, --data, --data-raw y similares), campos de formulario y archivos (-F), autenticación básica (-u), cookies (-b), el user agent (-A) y las continuaciones de línea. Las opciones que cambian la petición pero no tienen equivalente en el lenguaje elegido, como --compressed, un proxy o un certificado de cliente, se marcan con un comentario NOTE. Las opciones que solo cambian cómo corre curl, como -s, -o, --fail o --max-time, se ignoran.",
      },
      {
        question: "¿Es seguro pegar comandos curl con tokens?",
        answer:
          "Sí. La conversión corre completamente en tu navegador y no se envía nada a ningún servidor, así que las cabeceras de autorización, cookies y API keys se quedan en tu dispositivo.",
      },
    ],
  },
};
