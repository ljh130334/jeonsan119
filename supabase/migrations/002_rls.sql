-- 카테고리별 고정 담당자 자동 배정 + 역할별 접근 권한(RLS)

-- 카테고리별 고정 담당자. 화면에서 직접 읽지 않고 아래 트리거만 사용
create table category_assignees (
  category ticket_category primary key,
  assignee_id uuid not null references profiles (id) on delete cascade
);

-- 티켓 생성 시 담당자는 항상 서버에서 결정 (직원에게 읽기 권한이 없어 security definer로 실행)
create function assign_ticket_by_category() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  select assignee_id into new.assignee_id
  from category_assignees
  where category = new.category;
  return new;
end;
$$;

create trigger tickets_assign_by_category
before insert on tickets
for each row execute function assign_ticket_by_category();

create function is_admin() returns boolean
language sql stable as $$
  select exists (select 1 from profiles where id = auth.uid() and role = 'admin');
$$;

alter table profiles enable row level security;
alter table tickets enable row level security;
alter table ticket_notes enable row level security;
alter table faqs enable row level security;
alter table category_assignees enable row level security; -- 정책 없음: API로 접근 불가

-- 담당자 이름을 보여줘야 하므로 로그인 사용자는 프로필 조회 가능. 수정 정책은 두지 않음(역할 변경 방지)
create policy "로그인 사용자 프로필 조회" on profiles
for select to authenticated using (true);

create policy "로그인 사용자 FAQ 조회" on faqs
for select to authenticated using (true);

create policy "본인 티켓 또는 관리자 조회" on tickets
for select to authenticated using (requester_id = auth.uid() or is_admin());

create policy "본인 명의로 접수 상태 티켓 생성" on tickets
for insert to authenticated with check (requester_id = auth.uid() and status = 'open');

create policy "관리자 티켓 수정" on tickets
for update to authenticated using (is_admin()) with check (is_admin());

-- 처리 메모는 내부용이라 관리자만
create policy "관리자 메모 조회" on ticket_notes
for select to authenticated using (is_admin());

create policy "관리자 본인 명의 메모 작성" on ticket_notes
for insert to authenticated with check (is_admin() and author_id = auth.uid());
