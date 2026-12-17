<div align="center">

# Marchimelo & Amoreco

*um site pra contar os nossos dias, um de cada vez*

**juntos desde 19 . 07 . 2026**

[abrir o site](https://jotape73.github.io/Marchimelo-Amoreco/)

</div>

---

## O que tem aqui

| aba | o que tem |
|---|---|
| **início** | o presente pra abrir, a contagem ao vivo (dias, horas, minutos, segundos) e a nossa música, *Preciso Dizer Que Te Amo* |
| **150 dias** | linha do tempo do dia 100 ao 150, raspadinha nova, quebra-cabeça com as nossas fotos e a carta dos 150 |
| **100 dias** | o especial inteiro: stories, números, álbum, linha do tempo, 100 motivos, raspadinha, vales e carta |
| **bilhetes** | bilhetinhos que ficam guardados, assinados por quem escreveu, com aviso quando chega um novo |
| **dates** | roleta do próximo date, com a lista que a gente mesmo edita e o histórico dos dates que a gente já fez |

E tem **7 coraçõezinhos escondidos** pelo site. Achar todos tem surpresa.

No celular, dá pra colocar o site na tela inicial e ele abre como app: no iPhone, **Compartilhar → Adicionar à Tela de Início**; no Android, **⋮ → Instalar app**.

## Como mexer

Quase tudo que é texto fica em [`docs/dados.js`](docs/dados.js), sem precisar tocar no resto:

- `linhaDoTempo`, `motivos`, `vales`, `dates`, `raspadinha`, `carta`: o especial de 100 dias
- `especial150`: intro, linha do tempo, raspadinha, foto do quebra-cabeça e carta dos 150
- `autores`: quem pode assinar um bilhetinho
- `supabase`: a conexão que sincroniza dates, bilhetes e vales entre os celulares

### Fotos

Coloque as fotos em `docs/img` e rode:

```sh
./atualizar-fotos.sh
```

Ele converte as fotos do iPhone (HEIC) pra JPG, diminui as muito grandes e atualiza a lista que o site usa.

### Ver no computador

Dá pra abrir o `docs/index.html` direto no navegador. Pra ficar igual ao site no ar:

```sh
cd docs && python3 -m http.server 8000
# depois abra http://localhost:8000
```

## Sincronizar entre os celulares (Supabase)

Sem configurar nada, dates, bilhetes e vales usados ficam salvos só no aparelho. Pra ficar tudo igual no celular dos dois:

1. Crie um projeto grátis em [supabase.com](https://supabase.com).
2. No **SQL Editor**, cole [`supabase/tabelas.sql`](supabase/tabelas.sql) inteiro e clique em **Run**. Isso cria as tabelas `dates`, `bilhetes` e `vales` e já preenche as listas.
3. Em **Project Settings → API Keys**, copie a **Project URL** e a chave **anon public** (`eyJ…`) ou **Publishable** (`sb_publishable_…`).
4. Cole as duas em `docs/dados.js`:

   ```js
   supabase: { url: "https://SEU-PROJETO.supabase.co", chave: "eyJ..." },
   ```

> Nunca use a chave `service_role` ou `secret`: ela fica visível no site e dá acesso total ao banco.
> A chave pública só deixa ler e escrever dates e bilhetes e marcar vale como usado.

Cada celular guarda uma cópia, então o site abre rápido e funciona sem internet. Quando volta a conexão, ele busca a lista atualizada.

## Por dentro

Site estático, sem build e sem dependências: HTML, CSS e JavaScript puros em `docs/`, publicado pelo GitHub Pages.

```
docs/
  index.html     estrutura das abas
  estilo.css     visual (violeta #55489D, vinho #6e1018, branco)
  app.js         tudo que se mexe
  dados.js       os textos e a configuração
  img/           as fotos + fotos.js (gerado)
supabase/
  tabelas.sql    tabelas da sincronização
atualizar-fotos.sh
```

<div align="center">

---

feito com carinho pelo **Marchimelo**, pra **Amoreco**

*e que venham os próximos 50, 100, 1000 dias*

</div>
