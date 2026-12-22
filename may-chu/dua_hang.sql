-- Đua hạng và hội nhóm. Bảng nằm trong schema riêng, app chỉ gọi được các hàm public.dua_*.
create schema dua;
revoke all on schema dua from public;

create table dua.nguoi (
  id uuid primary key references auth.users on delete cascade,
  biet text not null unique, ten text not null, hang int not null default 1 check (hang between 1 and 6),
  khoa boolean not null default false, tao_luc timestamptz not null default now());
create table dua.nhom (
  id bigint generated always as identity primary key, ten text not null, so int not null, ma text not null unique,
  tao_luc timestamptz not null default now(), unique (ten, so));
create table dua.thanh_vien (
  nguoi uuid primary key references dua.nguoi on delete cascade, nhom bigint not null references dua.nhom on delete cascade,
  stt bigint generated always as identity unique, vao_luc timestamptz not null default now());
create index on dua.thanh_vien (nhom);
create table dua.bang (
  id bigint generated always as identity primary key, tuan date not null, hang int not null, dong boolean not null default false);
create index on dua.bang (tuan, hang) where not dong;
create table dua.diem (
  nguoi uuid not null references dua.nguoi on delete cascade, tuan date not null, bang bigint not null references dua.bang,
  diem int not null default 0, giay numeric not null default 0, thu int, doi int, da_xem boolean not null default false,
  primary key (nguoi, tuan));
create index on dua.diem (bang);
create table dua.cau (id text primary key, dap_an int not null check (dap_an between 0 and 3));
create table dua.luot (
  nguoi uuid not null references dua.nguoi on delete cascade, ngay date not null, cau text[] not null,
  i int not null default 0, mo_luc timestamptz, kq boolean[] not null default '{}', nhanh int not null default 0, diem int not null default 0,
  primary key (nguoi, ngay));
create table dua.chan (
  nguoi uuid references dua.nguoi on delete cascade, bi uuid references dua.nguoi on delete cascade, primary key (nguoi, bi));
create index on dua.chan (bi);
create table dua.bao_cao (
  id bigint generated always as identity primary key, nguoi uuid references dua.nguoi on delete set null,
  bi uuid references dua.nguoi on delete cascade, ten text not null, luc timestamptz not null default now(), xu_ly boolean not null default false);
create index on dua.bao_cao (bi);
create index on dua.bao_cao (nguoi);
create table dua.tu_cam (tu text primary key);
insert into dua.tu_cam select unnest(string_to_array('lồn,cặc,địt,đụ,đéo,buồi,đĩ,điếm,cứt,dâm,cave,phò,vcl,vkl,vl,dm,đm,dcm,đcm,đmm,dmm,clgt,cc,cmm,đjt,djt,fuck,fucking,shit,bitch,sex,sexy,porn,xxx,dick,pussy,nigger,nigga,nazi,hitler,rape,cunt,admin,apple,gaconlonton',','));

do $$ declare t text; begin
  for t in select tablename from pg_tables where schemaname = 'dua' loop execute format('alter table dua.%I enable row level security', t); end loop;
end $$;

create function dua.hom_nay() returns date language sql stable set search_path = '' as $$ select (now() at time zone 'Asia/Ho_Chi_Minh')::date $$;
create function dua.tuan(d date) returns date language sql immutable set search_path = '' as $$ select d - (extract(isodow from d)::int - 1) $$;
create function dua.nhanh(t numeric) returns int language sql immutable set search_path = '' as $$ select greatest(0, 5 - greatest(0, ceil((t - 5) / 3)))::int $$;
create function dua.toi() returns uuid language plpgsql stable set search_path = '' as $$
declare u uuid := auth.uid(); k boolean;
begin
  select khoa into k from dua.nguoi where id = u;
  if k is null then raise exception 'chua_vao'; end if;
  if k then raise exception 'bi_khoa'; end if;
  return u;
end $$;
create function dua.sach(s text) returns text language plpgsql stable set search_path = '' as $$
declare t text := btrim(regexp_replace(normalize(coalesce(s, ''), NFC), '\s+', ' ', 'g'));
begin
  if t = '' or char_length(t) > 16 or t !~ '^[[:alnum:] ]+$' or t ~ '[0-9]{5}' then raise exception 'ten_sai'; end if;
  if exists (select 1 from regexp_split_to_table(lower(t), '[ 0-9]+') w join dua.tu_cam c on c.tu = w)
     or exists (select 1 from dua.tu_cam c where c.tu = replace(lower(t), ' ', '')) then raise exception 'ten_xau'; end if;
  return t;
end $$;
create function dua.biet_moi() returns text language plpgsql volatile set search_path = '' as $$
declare b text; n int := 0;
  a text[] := array['Sao Đêm','Thỏ Ngọc','Sao Chổi','Cú Đêm','Nhật Thực','Hạt Dẻ','Gió Mùa','Số Pi','Mèo Mun','Bão Từ','Kính Lúp','Tia Chớp','Hạ Chí','Sóng Biển','La Bàn','Số Bảy','Đom Đóm','Cầu Vồng','Tên Lửa','Mây Bông','Bánh Đa','Trăng Khuyết','Kim Giờ','Bọ Cạp','Hươu Sao','Sao Băng','Hải Âu','Đồng Hồ','Hạt Mưa','Cá Voi'];
begin
  loop
    n := n + 1;
    b := a[1 + floor(random() * array_length(a, 1))::int] || ' ' || (1 + floor(random() * case when n < 20 then 99 else 99999 end))::int;
    if not exists (select 1 from dua.nguoi where biet = b) then return b; end if;
  end loop;
end $$;
create function dua.don_nhom() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  delete from dua.nhom n where n.id = old.nhom and not exists (select 1 from dua.thanh_vien where nhom = n.id);
  return null;
end $$;
create trigger don_nhom after delete or update of nhom on dua.thanh_vien for each row execute function dua.don_nhom();

-- Số người lên (và xuống) của một bảng có n người; bảng dưới 10 người theo mốc 250 điểm.
create function dua.so_doi(n int) returns int language sql immutable set search_path = '' as $$ select case when n < 10 then 0 else least(5, n / 4) end $$;
-- Chốt mọi bảng của tuần đã qua. Gọi ở đầu mỗi hàm nên không cần lịch chạy riêng.
create function dua.chot() returns void language plpgsql set search_path = '' as $$
declare t date := dua.tuan(dua.hom_nay());
begin
  if not exists (select 1 from dua.bang where not dong and tuan < t) then return; end if;
  perform pg_advisory_xact_lock(727001);
  with b as (select id, hang from dua.bang where not dong and tuan < t),
  x as (select d.nguoi, d.tuan, d.diem, b.hang, count(*) over (partition by d.bang)::int n,
               row_number() over (partition by d.bang order by d.diem desc, d.giay, d.nguoi)::int thu
        from dua.diem d join b on b.id = d.bang),
  y as (select *, case when n < 10 then case when diem >= 250 then 1 else 0 end
                       when thu <= dua.so_doi(n) and diem > 0 then 1 when thu > n - dua.so_doi(n) then -1 else 0 end doi from x),
  z as (update dua.diem d set thu = y.thu, doi = greatest(1, least(6, y.hang + y.doi)) - y.hang from y where d.nguoi = y.nguoi and d.tuan = y.tuan
        returning d.nguoi, d.doi)
  update dua.nguoi g set hang = greatest(1, least(6, g.hang + s.doi)) from (select nguoi, sum(doi)::int doi from z group by nguoi) s where s.nguoi = g.id;
  update dua.bang set dong = true where not dong and tuan < t;
end $$;
-- Ghi điểm vào tuần; lượt ghi đầu tiên trong tuần xếp người chơi vào một bảng cùng hạng còn chỗ.
create function dua.cong(u uuid, t date, d int, s numeric) returns void language plpgsql set search_path = '' as $$
declare h int; b bigint;
begin
  update dua.diem set diem = diem + d, giay = giay + s where nguoi = u and tuan = t;
  if found then return; end if;
  select hang into h from dua.nguoi where id = u;
  perform pg_advisory_xact_lock(727002, h);
  select g.id into b from dua.bang g where g.tuan = t and g.hang = h and not g.dong and (select count(*) from dua.diem where bang = g.id) < 20 order by g.id limit 1;
  if b is null then insert into dua.bang (tuan, hang) values (t, h) returning id into b; end if;
  insert into dua.diem (nguoi, tuan, bang, diem, giay) values (u, t, b, d, s);
end $$;

-- ===== Hàm app gọi =====
create function public.dua_vao(p_ten text) returns void language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null or coalesce((auth.jwt() ->> 'is_anonymous')::boolean, false) then raise exception 'chua_dang_nhap'; end if;
  insert into dua.nguoi (id, biet, ten) values (auth.uid(), dua.biet_moi(), dua.sach(p_ten))
  on conflict (id) do update set ten = excluded.ten;
end $$;
create function public.dua_doi_biet() returns text language plpgsql security definer set search_path = '' as $$
declare b text; begin
  update dua.nguoi set biet = dua.biet_moi() where id = dua.toi() returning biet into b; return b;
end $$;
create function public.dua_xoa() returns void language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'chua_dang_nhap'; end if;
  delete from auth.users where id = auth.uid();
end $$;

create function public.dua_choi(p_cau text[]) returns jsonb language plpgsql security definer set search_path = '' as $$
declare u uuid := dua.toi(); l dua.luot;
begin
  if cardinality(p_cau) is distinct from 5 or (select count(distinct c.id) from dua.cau c where c.id = any (p_cau)) <> 5 then raise exception 'cau_sai'; end if;
  insert into dua.luot (nguoi, ngay, cau) values (u, dua.hom_nay(), p_cau) on conflict do nothing;
  select * into l from dua.luot where nguoi = u and ngay = dua.hom_nay();
  return jsonb_build_object('ngay', l.ngay, 'cau', l.cau, 'kq', l.kq, 'diem', l.diem, 'nhanh', l.nhanh);
end $$;
create function public.dua_mo(p_ngay date, p_i int) returns void language sql security definer set search_path = '' as $$
  update dua.luot set mo_luc = now() where nguoi = dua.toi() and ngay = p_ngay and i = p_i and p_i < 5 and mo_luc is null;
$$;
create function public.dua_tra(p_ngay date, p_i int, p_chon int, p_giay numeric) returns jsonb language plpgsql security definer set search_path = '' as $$
declare u uuid := dua.toi(); l dua.luot; t numeric; ok boolean; n int := 0; d int := 0;
begin
  if p_ngay < dua.hom_nay() - 1 then raise exception 'qua_ngay'; end if;
  select * into l from dua.luot where nguoi = u and ngay = p_ngay for update;
  if l.i is null then raise exception 'chua_choi'; end if;
  if l.i = p_i and p_i < 5 then
    -- Tin đồng hồ trên máy, nhưng không quá 3 giây so với đồng hồ máy chủ.
    t := greatest(coalesce(p_giay, 999), 0, coalesce(extract(epoch from now() - l.mo_luc), 999) - 3);
    select c.dap_an = p_chon into ok from dua.cau c where c.id = l.cau[p_i + 1];
    ok := coalesce(ok, false);
    if ok then n := dua.nhanh(t); d := 10 + n; end if;
    if p_i = 4 and ok and not (false = any (l.kq)) then d := d + 10; end if;
    update dua.luot set i = i + 1, mo_luc = null, kq = kq || ok, nhanh = nhanh + n, diem = diem + d where nguoi = u and ngay = p_ngay returning * into l;
    perform dua.chot();
    perform dua.cong(u, dua.tuan(p_ngay), d, least(t, 60));
  end if;
  return jsonb_build_object('kq', l.kq, 'diem', l.diem, 'nhanh', l.nhanh, 'cong', d);
end $$;

create function public.dua_xem() returns jsonb language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid(); g dua.nguoi; t date := dua.tuan(dua.hom_nay()); b bigint; nh bigint; r jsonb;
begin
  if u is null then raise exception 'chua_dang_nhap'; end if;
  if not exists (select 1 from dua.nguoi where id = u) then return jsonb_build_object('moi', true); end if;
  perform dua.toi(); perform dua.chot();
  select * into g from dua.nguoi where id = u;
  select bang into b from dua.diem where nguoi = u and tuan = t;
  select nhom into nh from dua.thanh_vien where nguoi = u;
  r := jsonb_build_object('biet', g.biet, 'ten', g.ten, 'hang', g.hang, 'con', t + 7 - dua.hom_nay(),
    'luot', (select jsonb_build_object('kq', kq, 'diem', diem) from dua.luot where nguoi = u and ngay = dua.hom_nay()),
    'bang', coalesce((select jsonb_agg(jsonb_build_object('n', p.biet, 'd', d.diem, 'toi', p.id = u) order by d.diem desc, d.giay, d.nguoi)
             from dua.diem d join dua.nguoi p on p.id = d.nguoi where d.bang = b), '[]'),
    'het', (select jsonb_build_object('tuan', d.tuan, 'thu', d.thu, 'doi', d.doi, 'diem', d.diem, 'hang', x.hang + d.doi)
            from dua.diem d join dua.bang x on x.id = d.bang where d.nguoi = u and x.dong and not d.da_xem order by d.tuan desc limit 1));
  r := r || jsonb_build_object('doi', dua.so_doi(jsonb_array_length(r -> 'bang')));
  if nh is not null then
    r := r || jsonb_build_object('nhom', (select jsonb_build_object('ten', n.ten || case when n.so > 1 then ' ' || n.so else '' end, 'ma', n.ma,
      'tv', (select jsonb_agg(jsonb_build_object('stt', v.stt, 'n', p.ten, 'd', coalesce(d.diem, 0), 'toi', p.id = u,
               'ngay', (select coalesce(jsonb_agg(extract(isodow from l.ngay)::int), '[]') from dua.luot l where l.nguoi = p.id and l.ngay >= t and l.i > 0))
               order by coalesce(d.diem, 0) desc, d.giay, v.stt)
             from dua.thanh_vien v join dua.nguoi p on p.id = v.nguoi left join dua.diem d on d.nguoi = p.id and d.tuan = t
             where v.nhom = nh and not exists (select 1 from dua.chan c where (c.nguoi = u and c.bi = p.id) or (c.nguoi = p.id and c.bi = u))))
      from dua.nhom n where n.id = nh));
  end if;
  r := r || jsonb_build_object('dau', coalesce((
    with s as (select v.nhom, d.diem, row_number() over (partition by v.nhom order by d.diem desc) k, count(*) over (partition by v.nhom) c
               from dua.thanh_vien v join dua.diem d on d.nguoi = v.nguoi and d.tuan = t),
    q as (select nhom, sum(diem) d from s where k <= 5 and c >= 3 group by nhom),
    z as (select *, rank() over (order by d desc) i from q)
    select jsonb_agg(jsonb_build_object('i', z.i, 'n', n.ten || case when n.so > 1 then ' ' || n.so else '' end, 'd', z.d, 'toi', n.id is not distinct from nh) order by z.i, n.id)
    from z join dua.nhom n on n.id = z.nhom where z.i <= 20 or n.id = nh), '[]'));
  return r;
end $$;
create function public.dua_da_xem() returns void language sql security definer set search_path = '' as $$
  update dua.diem d set da_xem = true from dua.bang b where b.id = d.bang and b.dong and d.nguoi = dua.toi() and not d.da_xem;
$$;

create function public.dua_tao_nhom(p_kieu int, p_bieu int) returns text language plpgsql security definer set search_path = '' as $$
declare u uuid := dua.toi(); t text; m text; id_ bigint;
  k text[] := array['Hội','Đội','Xóm','Biệt đội'];
  b text[] := array['Thỏ Ngọc','Sao Băng','Cú Đêm','Số Pi','Tên Lửa','Cầu Vồng','Mèo Mun','Gió Mùa'];
  c text := 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
begin
  t := k[p_kieu + 1] || ' ' || b[p_bieu + 1];
  if t is null then raise exception 'ten_sai'; end if;
  if (select count(*) from dua.nhom n join dua.thanh_vien v on v.nhom = n.id where v.nguoi = u and n.tao_luc > now() - interval '10 seconds') > 0 then raise exception 'cham_lai'; end if;
  perform pg_advisory_xact_lock(727003);
  loop
    select string_agg(substr(c, 1 + get_byte(x, i) % 31, 1), '') into m from (select extensions.gen_random_bytes(6) x) y, generate_series(0, 5) i;
    exit when not exists (select 1 from dua.nhom where ma = m);
  end loop;
  insert into dua.nhom (ten, so, ma) values (t, coalesce((select max(so) from dua.nhom where ten = t), 0) + 1, m) returning id into id_;
  insert into dua.thanh_vien (nguoi, nhom) values (u, id_) on conflict (nguoi) do update set nhom = excluded.nhom, vao_luc = now();
  return m;
end $$;
create function public.dua_vao_nhom(p_ma text) returns void language plpgsql security definer set search_path = '' as $$
declare u uuid := dua.toi(); id_ bigint;
begin
  select id into id_ from dua.nhom where ma = upper(btrim(p_ma)) for update;
  if id_ is null then raise exception 'khong_co_nhom'; end if;
  if exists (select 1 from dua.thanh_vien where nguoi = u and nhom = id_) then return; end if;
  if (select count(*) from dua.thanh_vien where nhom = id_) >= 30 then raise exception 'nhom_day'; end if;
  insert into dua.thanh_vien (nguoi, nhom) values (u, id_) on conflict (nguoi) do update set nhom = excluded.nhom, vao_luc = now();
end $$;
create function public.dua_roi_nhom() returns void language sql security definer set search_path = '' as $$ delete from dua.thanh_vien where nguoi = dua.toi() $$;
-- Chỉ tác động được lên người cùng nhóm. Báo cáo: hai người khác nhau báo thì tên tự đổi, chủ app xem lại trong dua.bao_cao.
create function public.dua_bao_cao(p_stt bigint) returns void language plpgsql security definer set search_path = '' as $$
declare u uuid := dua.toi(); b dua.nguoi;
begin
  select p.* into b from dua.thanh_vien v join dua.nguoi p on p.id = v.nguoi join dua.thanh_vien m on m.nhom = v.nhom and m.nguoi = u where v.stt = p_stt and v.nguoi <> u;
  if b.id is null then raise exception 'khong_thay'; end if;
  if not exists (select 1 from dua.bao_cao where nguoi = u and bi = b.id and ten = b.ten) then insert into dua.bao_cao (nguoi, bi, ten) values (u, b.id, b.ten); end if;
  if (select count(distinct nguoi) from dua.bao_cao where bi = b.id and ten = b.ten) >= 2 then update dua.nguoi set ten = 'Người chơi' where id = b.id; end if;
end $$;
create function public.dua_chan(p_stt bigint) returns void language plpgsql security definer set search_path = '' as $$
declare u uuid := dua.toi(); b uuid;
begin
  select v.nguoi into b from dua.thanh_vien v join dua.thanh_vien m on m.nhom = v.nhom and m.nguoi = u where v.stt = p_stt and v.nguoi <> u;
  if b is null then raise exception 'khong_thay'; end if;
  insert into dua.chan values (u, b) on conflict do nothing;
end $$;

do $$ declare f regprocedure; begin
  for f in select p.oid::regprocedure from pg_proc p where p.pronamespace = 'dua'::regnamespace loop
    execute format('revoke all on function %s from public, anon, authenticated', f); end loop;
  for f in select p.oid::regprocedure from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname like 'dua\_%' loop
    execute format('revoke all on function %s from public, anon', f);
    execute format('grant execute on function %s to authenticated', f); end loop;
end $$;
