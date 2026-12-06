create extension if not exists pgcrypto;

create table if not exists sources (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  nom text not null,
  url text,
  licence text,
  conditions_verifiees boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists courses (
  id uuid primary key default gen_random_uuid(),
  source_id uuid references sources(id),
  source_course_key text,
  date_course date not null,
  heure_depart time,
  hippodrome text,
  reunion text,
  course_numero text,
  prix text,
  discipline text check (discipline in ('trot_attele','trot_monte','autre','inconnue')),
  distance_m integer,
  allocation numeric,
  nombre_partants integer,
  raw_payload jsonb not null default '{}'::jsonb,
  collected_at timestamptz not null default now(),
  unique(source_id, source_course_key)
);

create table if not exists chevaux (
  id uuid primary key default gen_random_uuid(),
  nom_normalise text not null,
  nom_source text,
  identifiant_externe text,
  created_at timestamptz not null default now()
);
create index if not exists chevaux_nom_idx on chevaux(nom_normalise);

create table if not exists drivers (
  id uuid primary key default gen_random_uuid(),
  nom_normalise text not null unique,
  nom_source text
);
create table if not exists entraineurs (
  id uuid primary key default gen_random_uuid(),
  nom_normalise text not null unique,
  nom_source text
);

create table if not exists partants (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references courses(id) on delete cascade,
  cheval_id uuid references chevaux(id),
  numero text,
  driver_id uuid references drivers(id),
  entraineur_id uuid references entraineurs(id),
  musique_avant_course text,
  ferrure text,
  gains numeric,
  chrono text,
  cote_observee numeric,
  cote_observee_at timestamptz,
  position_arrivee integer,
  disqualifie boolean,
  raw_payload jsonb not null default '{}'::jsonb,
  unique(course_id, numero)
);

create table if not exists observations_cotes (
  id uuid primary key default gen_random_uuid(),
  partant_id uuid not null references partants(id) on delete cascade,
  cote numeric not null,
  observee_at timestamptz not null,
  source_id uuid references sources(id)
);
create index if not exists cotes_partant_temps_idx on observations_cotes(partant_id, observee_at);

create table if not exists pronostics (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references courses(id),
  modele_version text not null,
  genere_at timestamptz not null default now(),
  donnees_arretees_at timestamptz not null,
  statut_donnees text not null,
  selections jsonb not null,
  probabilites jsonb,
  explications jsonb not null default '{}'::jsonb,
  metriques_modele jsonb,
  is_locked_before_start boolean not null default false
);
create index if not exists pronostics_course_idx on pronostics(course_id, genere_at);

create table if not exists evaluations (
  id uuid primary key default gen_random_uuid(),
  pronostic_id uuid not null references pronostics(id) on delete cascade,
  evalue_at timestamptz not null default now(),
  top3_hits integer,
  top5_hits integer,
  top8_hits integer,
  brier_score numeric,
  log_loss numeric,
  details jsonb not null default '{}'::jsonb
);
