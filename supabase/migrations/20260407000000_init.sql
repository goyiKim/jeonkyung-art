-- ============================================================
--  jeonkyung-art  |  Initial Schema
--  2026-04-07
-- ============================================================

-- ────────────────────────────────────────────────────────────
-- 0. Extensions
-- ────────────────────────────────────────────────────────────
create extension if not exists "uuid-ossp";


-- ────────────────────────────────────────────────────────────
-- 1. series (시리즈)
-- ────────────────────────────────────────────────────────────
create table public.series (
  id           uuid primary key default uuid_generate_v4(),
  name         text not null,
  name_en      text,
  description  text,
  description_en text,
  order_index  integer not null default 0,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

comment on table  public.series              is '작품 시리즈';
comment on column public.series.order_index  is '관리자 화면 정렬 순서 (오름차순)';


-- ────────────────────────────────────────────────────────────
-- 2. artworks (작품)
-- ────────────────────────────────────────────────────────────
create table public.artworks (
  id              uuid primary key default uuid_generate_v4(),

  -- 기본 정보
  title           text not null,
  title_en        text,
  series_id       uuid references public.series(id) on delete set null,
  year            integer check (year > 1900 and year <= extract(year from now())::integer + 1),

  -- 크기 (단위: cm)
  width           numeric(8, 1),
  height          numeric(8, 1),

  -- 재료
  medium          text not null default 'Oil on canvas',
  medium_en       text,

  -- 가격
  price           integer check (price >= 0),          -- 원 단위, null = 비공개
  price_visible   boolean not null default true,        -- false면 관리자만 열람

  -- 설명
  description     text,
  description_en  text,

  -- 이미지
  image_url       text,
  thumbnail_url   text,                                 -- 자동 리사이즈 썸네일

  -- 상태
  is_sold         boolean not null default false,
  is_published    boolean not null default false,       -- 공개 갤러리 노출 여부
  order_index     integer not null default 0,

  -- 수상 내역
  -- [{title, title_en, year, organization}]
  awards          jsonb not null default '[]'::jsonb,

  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

comment on table  public.artworks               is '작품 목록';
comment on column public.artworks.price         is '가격 (원 단위). null이면 비공개';
comment on column public.artworks.price_visible is 'false면 관리자만 가격 열람 가능';
comment on column public.artworks.awards        is '[{title, title_en, year, organization}]';
comment on column public.artworks.order_index   is '갤러리 및 관리 화면 정렬 순서';

-- awards jsonb 구조 검증
alter table public.artworks
  add constraint artworks_awards_is_array
  check (jsonb_typeof(awards) = 'array');


-- ────────────────────────────────────────────────────────────
-- 3. exhibitions (전시)
-- ────────────────────────────────────────────────────────────
create type public.exhibition_status as enum ('draft', 'upcoming', 'ongoing', 'ended');

create table public.exhibitions (
  id              uuid primary key default uuid_generate_v4(),
  slug            text unique not null,                -- URL용 식별자 (예: gallery-bom-2025)

  -- 기본 정보
  title           text not null,
  title_en        text,
  venue           text,
  venue_en        text,
  address         text,
  start_date      date,
  end_date        date,

  -- 설명
  description     text,
  description_en  text,

  -- 상태
  status          public.exhibition_status not null default 'draft',
  is_public       boolean not null default false,       -- 공개 전시 페이지 활성화
  cover_image_url text,
  qr_url          text,                                 -- 생성된 QR 이미지 URL

  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),

  -- 종료일이 있을 경우 시작일보다 커야 함
  constraint exhibitions_date_order check (
    start_date is null
    or end_date is null
    or end_date >= start_date
  )
);

comment on table  public.exhibitions          is '전시 목록';
comment on column public.exhibitions.slug     is 'QR / 공개 URL용 고유 식별자';
comment on column public.exhibitions.is_public is '공개 전시 페이지 노출 여부';
comment on column public.exhibitions.qr_url   is '생성된 QR 코드 이미지 Storage URL';

-- slug 형식 검증 (소문자 영숫자 + 하이픈만 허용)
alter table public.exhibitions
  add constraint exhibitions_slug_format
  check (slug ~ '^[a-z0-9][a-z0-9\-]*[a-z0-9]$');


-- ────────────────────────────────────────────────────────────
-- 4. exhibition_artworks (전시-작품 다대다)
-- ────────────────────────────────────────────────────────────
create table public.exhibition_artworks (
  id              uuid primary key default uuid_generate_v4(),
  exhibition_id   uuid not null references public.exhibitions(id) on delete cascade,
  artwork_id      uuid not null references public.artworks(id)   on delete cascade,
  display_order   integer not null default 0,
  label           text,               -- 전시 공간 레이블 (예: "1-A", "B관 3번")
  wall_description text,              -- 도슨트/벽면 설명 (전시별 별도 텍스트)
  created_at      timestamptz not null default now(),

  unique (exhibition_id, artwork_id)
);

comment on table  public.exhibition_artworks                  is '전시-작품 연결 (M:N)';
comment on column public.exhibition_artworks.display_order    is '전시 내 작품 배열 순서';
comment on column public.exhibition_artworks.label            is '전시 공간 레이블 (예: 1-A)';
comment on column public.exhibition_artworks.wall_description is '전시별 별도 도슨트 설명';

create index idx_exhibition_artworks_exhibition on public.exhibition_artworks(exhibition_id);
create index idx_exhibition_artworks_artwork    on public.exhibition_artworks(artwork_id);


-- ────────────────────────────────────────────────────────────
-- 5. updated_at 자동 갱신 트리거
-- ────────────────────────────────────────────────────────────
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger trg_series_updated_at
  before update on public.series
  for each row execute function public.set_updated_at();

create trigger trg_artworks_updated_at
  before update on public.artworks
  for each row execute function public.set_updated_at();

create trigger trg_exhibitions_updated_at
  before update on public.exhibitions
  for each row execute function public.set_updated_at();


-- ────────────────────────────────────────────────────────────
-- 6. 조회 성능 인덱스
-- ────────────────────────────────────────────────────────────
create index idx_artworks_series       on public.artworks(series_id);
create index idx_artworks_is_published on public.artworks(is_published) where is_published = true;
create index idx_artworks_order        on public.artworks(order_index);
create index idx_exhibitions_slug      on public.exhibitions(slug);
create index idx_exhibitions_is_public on public.exhibitions(is_public) where is_public = true;


-- ────────────────────────────────────────────────────────────
-- 7. Row Level Security (RLS)
-- ────────────────────────────────────────────────────────────
-- 모든 테이블 RLS 활성화
alter table public.series              enable row level security;
alter table public.artworks            enable row level security;
alter table public.exhibitions         enable row level security;
alter table public.exhibition_artworks enable row level security;

-- ── series ──────────────────────────────────────────────────
-- anon: 읽기만 허용
create policy "series_anon_select"
  on public.series for select
  to anon
  using (true);

-- authenticated: 전체 권한
create policy "series_auth_all"
  on public.series for all
  to authenticated
  using (true)
  with check (true);

-- ── artworks ────────────────────────────────────────────────
-- anon: 공개된 작품만 읽기
create policy "artworks_anon_select"
  on public.artworks for select
  to anon
  using (is_published = true);

-- authenticated: 전체 권한 (미공개 포함)
create policy "artworks_auth_all"
  on public.artworks for all
  to authenticated
  using (true)
  with check (true);

-- ── exhibitions ─────────────────────────────────────────────
-- anon: 공개된 전시만 읽기
create policy "exhibitions_anon_select"
  on public.exhibitions for select
  to anon
  using (is_public = true);

-- authenticated: 전체 권한
create policy "exhibitions_auth_all"
  on public.exhibitions for all
  to authenticated
  using (true)
  with check (true);

-- ── exhibition_artworks ─────────────────────────────────────
-- anon: 공개 전시에 속한 작품 연결만 읽기
create policy "ea_anon_select"
  on public.exhibition_artworks for select
  to anon
  using (
    exists (
      select 1 from public.exhibitions e
      where e.id = exhibition_id
        and e.is_public = true
    )
  );

-- authenticated: 전체 권한
create policy "ea_auth_all"
  on public.exhibition_artworks for all
  to authenticated
  using (true)
  with check (true);


-- ────────────────────────────────────────────────────────────
-- 8. Storage bucket: artworks
-- ────────────────────────────────────────────────────────────
-- Supabase Dashboard 또는 아래 SQL로 bucket 생성
insert into storage.buckets (id, name, public)
values ('artworks', 'artworks', true)
on conflict (id) do nothing;

-- Storage RLS
-- anon: 공개 버킷이므로 읽기 허용
create policy "artworks_storage_anon_read"
  on storage.objects for select
  to anon
  using (bucket_id = 'artworks');

-- authenticated: 업로드(insert) / 수정(update) / 삭제(delete)
create policy "artworks_storage_auth_insert"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'artworks');

create policy "artworks_storage_auth_update"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'artworks');

create policy "artworks_storage_auth_delete"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'artworks');


-- ────────────────────────────────────────────────────────────
-- 9. 초기 시드 데이터 (선택적)
-- ────────────────────────────────────────────────────────────
-- 기본 시리즈 예시 (필요시 주석 해제)
/*
insert into public.series (name, name_en, order_index) values
  ('색면', 'Color Field', 0),
  ('풍경', 'Landscape',   1),
  ('무제', 'Untitled',    2);
*/
