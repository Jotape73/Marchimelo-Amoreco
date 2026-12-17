-- Tabelas do site: dates da roleta, bilhetinhos e vales (compartilhados entre os celulares)
--
-- Passo a passo:
-- 1. crie um projeto grátis em https://supabase.com
-- 2. abra "SQL Editor", cole este arquivo inteiro e clique em "Run"
-- 3. em "Project Settings > API" copie a "Project URL" e a chave "anon public"
-- 4. cole as duas em docs/dados.js:  supabase: { url: "https://xxxx.supabase.co", chave: "eyJ..." }
--
-- A chave anon é pública por natureza (fica no site). As regras abaixo só deixam
-- ler, adicionar e excluir dates e bilhetinhos, marcar date como feito e vale como usado.
-- Nada além disso: o Supabase libera tudo por padrão, por isso cada tabela começa com "revoke all".
-- Pode rodar de novo sem medo: nada é duplicado nem apagado.

create table if not exists public.dates (
  id        bigint generated always as identity primary key,
  texto     text not null check (char_length(btrim(texto)) between 1 and 40),
  criado_em timestamptz not null default now()
);

-- quando a gente fez o date (vazio = ainda tá na roleta)
alter table public.dates add column if not exists feito_em timestamptz;

-- sem date repetido (ignora maiúscula/minúscula)
create unique index if not exists dates_texto_unico on public.dates (lower(texto));

alter table public.dates enable row level security;

drop policy if exists "ler dates" on public.dates;
drop policy if exists "adicionar dates" on public.dates;
drop policy if exists "excluir dates" on public.dates;
create policy "ler dates"       on public.dates for select to anon using (true);
create policy "adicionar dates" on public.dates for insert to anon with check (true);
create policy "excluir dates"   on public.dates for delete to anon using (true);
drop policy if exists "marcar dates feitos" on public.dates;
create policy "marcar dates feitos" on public.dates for update to anon using (true) with check (true);

revoke all on public.dates from anon, authenticated;
grant select, insert, delete on public.dates to anon;
grant update (feito_em) on public.dates to anon;

-- lista inicial (a mesma de docs/dados.js)
insert into public.dates (texto) values
  ('Piquenique no parque'),
  ('Noite de pizza caseira'),
  ('Maratona de filmes com cobertor'),
  ('Ver o pôr do sol juntos'),
  ('Cozinhar uma receita nova'),
  ('Sorveteria e caminhada'),
  ('Karaokê'),
  ('Jantar à luz de velas'),
  ('Café diferente da cidade'),
  ('Noite de jogos de tabuleiro'),
  ('Passeio sem destino'),
  ('Fazer um álbum de fotos nosso')
on conflict do nothing;

-- bilhetinhos
create table if not exists public.bilhetes (
  id        bigint generated always as identity primary key,
  texto     text not null check (char_length(btrim(texto)) between 1 and 280),
  autor     text not null check (char_length(autor) between 1 and 40),
  criado_em timestamptz not null default now()
);

alter table public.bilhetes enable row level security;

drop policy if exists "ler bilhetes" on public.bilhetes;
drop policy if exists "escrever bilhetes" on public.bilhetes;
drop policy if exists "apagar bilhetes" on public.bilhetes;
create policy "ler bilhetes"      on public.bilhetes for select to anon using (true);
create policy "escrever bilhetes" on public.bilhetes for insert to anon with check (true);
create policy "apagar bilhetes"   on public.bilhetes for delete to anon using (true);

revoke all on public.bilhetes from anon, authenticated;
grant select, insert, delete on public.bilhetes to anon;

-- vales (o site só pode marcar/desmarcar "usado"; texto dos vales só muda por aqui)
create table if not exists public.vales (
  id       bigint generated always as identity primary key,
  ordem    int not null unique,          -- posição no site (0 = primeiro)
  emoji    text not null default '',
  titulo   text not null,
  texto    text not null default '',
  usado    boolean not null default false,
  usado_em timestamptz
);

alter table public.vales enable row level security;

drop policy if exists "ler vales" on public.vales;
drop policy if exists "marcar vales" on public.vales;
create policy "ler vales"    on public.vales for select to anon using (true);
create policy "marcar vales" on public.vales for update to anon using (true) with check (true);

revoke all on public.vales from anon, authenticated;
grant select on public.vales to anon;
grant update (usado, usado_em) on public.vales to anon;

-- os vales do especial de 100 dias (os mesmos de docs/dados.js)
insert into public.vales (ordem, emoji, titulo, texto) values
  (0, '🤗', 'Beijo de 1h',             'Sem soltar. Nem pra pegar água.'),
  (1, '🍕', 'Jantar por minha conta',  'Você escolhe o lugar, eu pago e não reclamo.'),
  (2, '🎬', 'Filme que você escolher', 'Mesmo que seja aquele que eu não queria ver.'),
  (3, '💆', 'Massagem completa',       'Sem pressa e sem desconto.'),
  (4, '🍫', 'Doce surpresa',           'Um docinho entregue quando você menos esperar.'),
  (5, '☕', 'Café da manhã na cama',   'Do jeitinho que você gosta.'),
  (6, '🙊', 'Ganhar uma discussão',    'Válido uma vez. Use com sabedoria.'),
  (7, '🔥', 'Vale sexo',               'Quando você quiser, do jeito que você quiser. Sem prazo de validade.')
on conflict (ordem) do nothing;
