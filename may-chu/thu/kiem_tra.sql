\set ON_ERROR_STOP 1
insert into auth.users select ('00000000-0000-0000-0000-'||lpad(n::text,12,'0'))::uuid from generate_series(1,45) n;
create function u(n int) returns void language sql as $$ select set_config('request.uid','00000000-0000-0000-0000-'||lpad(n::text,12,'0'),false) $$;
create function thu(q text) returns text language plpgsql as $$ begin execute q; return 'OK'; exception when others then return sqlerrm; end $$;
-- 25 người, người n trả lời đúng min(n%6,5) câu
do $$ declare n int; i int; q text[]:=array['q001','q002','q003','q004','q005']; r jsonb; begin
 for n in 1..25 loop perform u(n); perform dua_vao('Ban '||n); r:=dua_choi(q);
  for i in 0..4 loop perform dua_mo((r->>'ngay')::date,i); perform dua_tra((r->>'ngay')::date,i,case when i<n%6 then (select dap_an from dua.cau where id=q[i+1]) else 9 end,2+n*0.1); end loop; end loop; end $$;
select bang, count(*), max(diem), min(diem) from dua.diem group by 1 order by 1;
select u(5); set role authenticated;
select jsonb_pretty(dua_xem()-'bang') x, jsonb_array_length(dua_xem()->'bang');
select dua_tra((dua_choi(array['q006','q007','q008','q009','q010'])->>'ngay')::date,4,1,1) as lap_lai;
select thu($$select dua_vao('địt mẹ')$$), thu($$select dua_vao('Lớn Long')$$), thu($$select dua_vao('a@b.c')$$), thu($$select dua_vao('0912345678')$$), thu($$select * from dua.nguoi$$);
select dua_tao_nhom(0,0) as ma \gset
select u(4); select dua_vao_nhom(lower(:'ma')); select u(3); select dua_vao_nhom(:'ma');
select dua_xem()->'nhom' nhom, dua_xem()->'dau' dau;
select u(6); select dua_tao_nhom(0,0); select dua_xem()->'nhom'->>'ten';
select u(5); select dua_bao_cao(2); select dua_chan(3); select u(3); select dua_bao_cao(2); select dua_xem()->'nhom' as sau;
select u(4); select dua_xem()->'ten' as doi_ten;
select u(6); select dua_roi_nhom(); reset role; select count(*) as con_1_nhom from dua.nhom;
-- quay ngược một tuần
update dua.diem set tuan=tuan-7; update dua.bang set tuan=tuan-7; update dua.luot set ngay=ngay-7;
select u(5); set role authenticated; select dua_xem()->'het' het, dua_xem()->'hang' hang, dua_xem()->'bang'; select dua_da_xem(); select dua_xem()->'het';
select dua_xoa(); reset role;
select bang,count(*),count(*) filter(where doi=1) len,count(*) filter(where doi=-1) xuong, min(diem) filter (where doi=1) from dua.diem group by 1 order by 1;
select hang,count(*) from dua.nguoi group by 1 order by 1; select count(*) from auth.users;
-- hạng 2: 12 người, chốt có xuống
update dua.nguoi set hang=2; delete from dua.diem; delete from dua.luot;
do $$ declare n int; begin for n in 7..18 loop perform dua.cong(('00000000-0000-0000-0000-'||lpad(n::text,12,'0'))::uuid, dua.tuan(dua.hom_nay())-14, n, 1); end loop; end $$;
select dua.chot(); select doi,count(*),array_agg(diem) from dua.diem group by 1 order by 1;
select dua.nhanh(5),dua.nhanh(5.1),dua.nhanh(8),dua.nhanh(17),dua.nhanh(18),dua.nhanh(40), dua.tuan('2026-12-27'), dua.tuan('2026-12-28');
set role anon; select thu('select public.dua_xem()');
