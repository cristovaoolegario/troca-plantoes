# Troca de plantões

App para formalizar trocas de plantão em hospitais: a troca nasce no WhatsApp, passa pelas regras do setor e é aprovada pela coordenação.

Por enquanto há a apresentação e uma demonstração com dados inventados. O app ainda não foi programado.

[Apresentação](https://cristovaoolegario.github.io/troca-plantoes/) e [demonstração](https://cristovaoolegario.github.io/troca-plantoes/demo/) no ar. Cada envio para `main` publica o site de novo.

## Ver no computador

Só precisa do Go.

```
go run ./cmd/site
```

Abra http://127.0.0.1:8090. A demonstração fica em `/demo/`.

Para gerar os arquivos do site, use uma pasta nova ou vazia:

```
go run ./cmd/site -out dist
```

## Testar

Abre a apresentação e a demonstração em um navegador de verdade. Na primeira vez, baixa o navegador.

```
go test -tags e2e ./e2e
```

Para guardar imagens das telas, defina `SHOTS` com o caminho de uma pasta.

## Onde está cada coisa

| Pasta | Conteúdo |
|---|---|
| `docs` | Resumo do produto, concorrentes e plano da primeira versão |
| `site/public` | Apresentação |
| `site/public/demo` | Demonstração: `regras.js` confere as trocas, `dados.js` tem os exemplos e `app.js` desenha as telas |
| `e2e` | Testes no navegador |

A fonte Figtree usa a licença em `site/public/static/figtree-OFL.txt`.
