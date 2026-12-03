-- 시연용 초기 데이터. 001, 002 실행과 데모 계정 5개 생성 후 SQL Editor에서 실행
-- 다시 실행하면 기존 데이터를 지우고 오늘 기준 날짜로 새로 넣는다 (시연 전 날짜 갱신용)
-- 계정이 하나라도 없으면 오류가 나고 아무것도 바뀌지 않는다

create or replace function pg_temp.days_ago(days int, at_time time) returns timestamptz
language sql stable as $$
  select (((now() at time zone 'Asia/Seoul')::date - days) + at_time) at time zone 'Asia/Seoul';
$$;

create or replace function pg_temp.uid(user_email text) returns uuid
language plpgsql stable as $$
declare found uuid;
begin
  select id into found from auth.users where email = user_email;
  if found is null then
    raise exception '데모 계정이 없습니다: %', user_email;
  end if;
  return found;
end;
$$;

truncate profiles, faqs restart identity cascade;

insert into profiles (id, name, department, role) values
  (pg_temp.uid('employee1@example.com'), '김민수', '총무과', 'employee'),
  (pg_temp.uid('employee2@example.com'), '이서연', '민원봉사과', 'employee'),
  (pg_temp.uid('admin1@example.com'), '박정훈', '정보통신과', 'admin'),
  (pg_temp.uid('admin2@example.com'), '최유진', '정보통신과', 'admin'),
  (pg_temp.uid('admin3@example.com'), '정현우', '정보통신과', 'admin');

insert into category_assignees (category, assignee_id) values
  ('network', pg_temp.uid('admin1@example.com')),
  ('hardware', pg_temp.uid('admin2@example.com')),
  ('software', pg_temp.uid('admin3@example.com')),
  ('account', pg_temp.uid('admin1@example.com')),
  ('etc', pg_temp.uid('admin2@example.com'));

insert into faqs (category, question, answer, keywords) values
  ('account', '행정포털 비밀번호를 잊어버렸어요.', '로그인 화면의 ''비밀번호 초기화''를 눌러 공무원증 번호로 본인 인증 후 재설정할 수 있습니다.', array['비밀번호', '초기화', '패스워드']),
  ('network', '인터넷이 갑자기 안 돼요.', 'PC 뒷면 랜선이 꽂혀 있는지 확인하고, 재부팅 후에도 안 되면 문의를 접수해 주세요.', array['인터넷', '랜선', '네트워크', '와이파이']),
  ('hardware', '프린터에서 인쇄가 안 돼요.', '프린터 전원과 용지를 확인하고, 제어판 > 장치 및 프린터에서 기본 프린터가 맞는지 확인해 주세요.', array['프린터', '인쇄', '출력']),
  ('software', '한글(HWP) 프로그램이 실행되지 않아요.', 'PC를 재부팅한 뒤 다시 실행해 보세요. 계속되면 라이선스 만료일 수 있으니 문의를 접수해 주세요.', array['한글', 'hwp', '한컴']),
  ('network', 'VPN 접속이 안 돼요.', 'VPN 프로그램을 완전히 종료한 뒤 다시 실행하고, 인터넷이 정상인지 먼저 확인해 주세요. 비밀번호를 최근에 바꿨다면 새 비밀번호로 로그인해 주세요.', array['vpn', '재택', '원격']),
  ('network', '와이파이가 자주 끊겨요.', '와이파이를 껐다 켠 뒤 기관 무선망에 다시 연결해 주세요. 자리에 따라 신호가 약할 수 있으니 다른 위치에서도 같은 증상이 있는지 확인해 주세요.', array['와이파이', '무선', '끊김']),
  ('network', '공유폴더에 접속이 안 돼요.', '인터넷 연결을 확인하고 PC를 재부팅한 뒤 다시 접속해 주세요. 특정 폴더만 안 열린다면 접근 권한이 없는 경우일 수 있습니다.', array['공유폴더', '네트워크 드라이브', '접속']),
  ('hardware', '모니터 화면이 안 나와요.', '모니터 전원이 켜져 있는지, 케이블이 모니터와 PC에 단단히 꽂혀 있는지 확인해 주세요. 모니터 메뉴의 입력 신호(HDMI, DP)가 연결한 케이블과 맞는지도 확인해 주세요.', array['모니터', '화면', '케이블']),
  ('hardware', '키보드나 마우스가 작동하지 않아요.', 'USB를 뽑아 다른 포트에 꽂아 보세요. 무선 제품이라면 배터리와 수신기 연결을 확인하고, 그래도 안 되면 PC를 재부팅해 주세요.', array['키보드', '마우스', 'usb']),
  ('hardware', 'PC가 너무 느려요.', '사용하지 않는 프로그램과 브라우저 탭을 닫고 PC를 재부팅해 주세요. 작업 관리자에서 CPU나 메모리를 많이 쓰는 프로그램이 있는지도 확인해 주세요.', array['느림', '속도', '버벅']),
  ('hardware', '프린터에 용지가 걸렸어요.', '프린터 전원을 끄고 덮개를 연 뒤 걸린 용지를 찢어지지 않게 천천히 빼 주세요. 용지함을 정리해 다시 넣고 전원을 켜 주세요.', array['용지', '걸림', '복합기']),
  ('software', '전자결재 화면이 깨지거나 버튼이 안 눌려요.', '브라우저의 인터넷 사용 기록에서 캐시를 삭제하고 브라우저를 다시 실행해 주세요. 다른 브라우저에서도 같은 증상이 있는지 확인해 주세요.', array['전자결재', '브라우저', '캐시']),
  ('account', '계정이 잠겼어요.', '로그인 화면의 ''비밀번호 초기화''로 본인 인증 후 비밀번호를 재설정해 주세요. 재설정 후에도 잠겨 있다면 문의를 접수해 주세요.', array['잠김', '잠금', '로그인 실패']),
  ('hardware', '회의실 빔프로젝터에 화면이 안 나와요.', 'HDMI 케이블을 연결한 뒤 Windows 키 + P를 눌러 ''복제''를 선택해 주세요. 빔프로젝터의 전원과 입력 신호도 함께 확인해 주세요.', array['빔프로젝터', '회의실', 'hdmi']);

-- 담당자는 트리거가 카테고리로 배정
insert into tickets (id, title, description, category, priority, status, requester_id, ai_summary, chat_log, created_at, updated_at, started_at, resolved_at)
overriding system value values
  (1, '3층 회의실 인터넷 연결 불가', '3층 대회의실에서 노트북 인터넷이 연결되지 않습니다. 오후 2시 회의가 있어 급합니다.', 'network', 'urgent', 'open', pg_temp.uid('employee1@example.com'), '3층 대회의실 네트워크 장애, 회의 전 조치 필요',
   '[{"role":"user","content":"3층 대회의실에서 노트북 인터넷이 연결되지 않습니다. 오후 2시 회의가 있어 급합니다."},{"role":"assistant","content":"긴급 문의로 접수했습니다. 접수번호는 #0001입니다."}]',
   pg_temp.days_ago(3, '09:12'), pg_temp.days_ago(3, '09:12'), null, null),
  (2, '모니터 화면 깜빡임', '듀얼 모니터 중 오른쪽 모니터 화면이 계속 깜빡입니다.', 'hardware', 'normal', 'in_progress', pg_temp.uid('employee2@example.com'), '보조 모니터 깜빡임, 케이블 또는 모니터 불량 의심',
   '[{"role":"user","content":"듀얼 모니터 중 오른쪽 모니터 화면이 계속 깜빡입니다."},{"role":"assistant","content":"문의를 접수했습니다. 접수번호는 #0002입니다."}]',
   pg_temp.days_ago(5, '14:30'), pg_temp.days_ago(4, '10:00'), pg_temp.days_ago(4, '10:00'), null),
  (3, '전자결재 시스템 권한 요청', '부서 이동으로 전자결재에서 새 부서 문서가 보이지 않습니다. 권한 변경 부탁드립니다.', 'account', 'normal', 'done', pg_temp.uid('employee1@example.com'), '부서 이동에 따른 전자결재 권한 변경 요청',
   '[{"role":"user","content":"부서 이동으로 전자결재에서 새 부서 문서가 보이지 않습니다."},{"role":"assistant","content":"문의를 접수했습니다. 접수번호는 #0003입니다."}]',
   pg_temp.days_ago(7, '11:00'), pg_temp.days_ago(7, '16:20'), pg_temp.days_ago(7, '13:00'), pg_temp.days_ago(7, '16:20')),
  (4, '엑셀 파일 열 때 오류 발생', '공유폴더의 엑셀 파일을 열면 ''파일이 손상되었습니다'' 오류가 납니다.', 'software', 'normal', 'done', pg_temp.uid('employee2@example.com'), '공유폴더 엑셀 파일 손상 오류',
   '[{"role":"user","content":"공유폴더의 엑셀 파일을 열면 ''파일이 손상되었습니다'' 오류가 납니다."},{"role":"assistant","content":"문의를 접수했습니다. 접수번호는 #0004입니다."}]',
   pg_temp.days_ago(9, '09:40'), pg_temp.days_ago(8, '10:10'), pg_temp.days_ago(9, '15:00'), pg_temp.days_ago(8, '10:10')),
  (5, '사무실 이전에 따른 PC 이설', '다음 주 사무실 이전 예정이라 PC 4대 이설을 요청드립니다.', 'etc', 'normal', 'open', pg_temp.uid('employee1@example.com'), '사무실 이전 PC 4대 이설 요청',
   '[{"role":"user","content":"다음 주 사무실 이전 예정이라 PC 4대 이설을 요청드립니다."},{"role":"assistant","content":"문의를 접수했습니다. 접수번호는 #0005입니다."}]',
   pg_temp.days_ago(2, '08:50'), pg_temp.days_ago(2, '08:50'), null, null),
  (6, '민원실 전체 인터넷 끊김', '1층 민원실 PC 전체가 인터넷에 연결되지 않습니다. 민원 업무가 중단된 상태라 급합니다.', 'network', 'urgent', 'in_progress', pg_temp.uid('employee2@example.com'), '민원실 전체 네트워크 장애, 민원 업무 중단',
   '[{"role":"user","content":"1층 민원실 PC 전체가 인터넷에 연결되지 않습니다. 민원 업무가 중단된 상태라 급합니다."},{"role":"assistant","content":"긴급 문의로 접수했습니다. 접수번호는 #0006입니다."}]',
   pg_temp.days_ago(1, '09:05'), pg_temp.days_ago(1, '09:20'), pg_temp.days_ago(1, '09:20'), null),
  (7, '와이파이 연결이 자주 끊김', '2층 사무실에서 노트북 와이파이가 10분마다 끊겼다 다시 연결됩니다.', 'network', 'normal', 'done', pg_temp.uid('employee1@example.com'), '2층 무선랜 간헐적 끊김',
   '[{"role":"user","content":"2층 사무실에서 노트북 와이파이가 10분마다 끊겼다 다시 연결됩니다."},{"role":"assistant","content":"문의를 접수했습니다. 접수번호는 #0007입니다."}]',
   pg_temp.days_ago(10, '10:00'), pg_temp.days_ago(10, '15:00'), pg_temp.days_ago(10, '11:30'), pg_temp.days_ago(10, '15:00')),
  (8, 'VPN 접속 불가', '재택근무 중 VPN 접속 시 인증 후 연결이 되지 않습니다.', 'network', 'normal', 'open', pg_temp.uid('employee2@example.com'), '재택근무 VPN 연결 실패',
   '[{"role":"user","content":"재택근무 중 VPN 접속 시 인증 후 연결이 되지 않습니다."},{"role":"assistant","content":"문의를 접수했습니다. 접수번호는 #0008입니다."}]',
   pg_temp.days_ago(1, '13:40'), pg_temp.days_ago(1, '13:40'), null, null),
  (9, '전자결재 접속 지연', '오전부터 전자결재 화면이 1분 넘게 로딩됩니다. 오늘 마감 결재가 있어 급합니다.', 'network', 'urgent', 'done', pg_temp.uid('employee1@example.com'), '전자결재 접속 지연, 당일 마감 결재 영향',
   '[{"role":"user","content":"오전부터 전자결재 화면이 1분 넘게 로딩됩니다. 오늘 마감 결재가 있어 급합니다."},{"role":"assistant","content":"긴급 문의로 접수했습니다. 접수번호는 #0009입니다."}]',
   pg_temp.days_ago(6, '08:30'), pg_temp.days_ago(6, '10:10'), pg_temp.days_ago(6, '08:40'), pg_temp.days_ago(6, '10:10')),
  (10, '프린터 용지 걸림 반복', '3층 복합기에서 인쇄할 때마다 용지가 걸립니다.', 'hardware', 'normal', 'done', pg_temp.uid('employee2@example.com'), '3층 복합기 용지 걸림 반복',
   '[{"role":"user","content":"3층 복합기에서 인쇄할 때마다 용지가 걸립니다."},{"role":"assistant","content":"문의를 접수했습니다. 접수번호는 #0010입니다."}]',
   pg_temp.days_ago(8, '14:00'), pg_temp.days_ago(7, '11:30'), pg_temp.days_ago(7, '09:00'), pg_temp.days_ago(7, '11:30')),
  (11, '마우스 휠 고장 교체 요청', '마우스 휠이 작동하지 않아 교체를 요청드립니다.', 'hardware', 'normal', 'open', pg_temp.uid('employee1@example.com'), '마우스 휠 고장, 교체 요청',
   '[{"role":"user","content":"마우스 휠이 작동하지 않아 교체를 요청드립니다."},{"role":"assistant","content":"문의를 접수했습니다. 접수번호는 #0011입니다."}]',
   pg_temp.days_ago(1, '10:15'), pg_temp.days_ago(1, '10:15'), null, null),
  (12, 'PC 전원이 켜지지 않음', '출근 후 PC 전원 버튼을 눌러도 켜지지 않습니다. 업무를 못 하고 있어 급합니다.', 'hardware', 'urgent', 'in_progress', pg_temp.uid('employee2@example.com'), 'PC 전원 불량, 업무 불가',
   '[{"role":"user","content":"출근 후 PC 전원 버튼을 눌러도 켜지지 않습니다. 업무를 못 하고 있어 급합니다."},{"role":"assistant","content":"긴급 문의로 접수했습니다. 접수번호는 #0012입니다."}]',
   pg_temp.days_ago(2, '15:10'), pg_temp.days_ago(2, '15:40'), pg_temp.days_ago(2, '15:40'), null),
  (13, '한글 업데이트 후 오류', '한글 프로그램 업데이트 후 문서를 열면 프로그램이 종료됩니다.', 'software', 'normal', 'in_progress', pg_temp.uid('employee1@example.com'), '한글 업데이트 후 문서 열기 시 강제 종료',
   '[{"role":"user","content":"한글 프로그램 업데이트 후 문서를 열면 프로그램이 종료됩니다."},{"role":"assistant","content":"문의를 접수했습니다. 접수번호는 #0013입니다."}]',
   pg_temp.days_ago(3, '11:20'), pg_temp.days_ago(2, '09:30'), pg_temp.days_ago(2, '09:30'), null),
  (14, '백신 프로그램 설치 요청', '새로 받은 노트북에 백신 프로그램 설치를 요청드립니다.', 'software', 'normal', 'done', pg_temp.uid('employee2@example.com'), '신규 노트북 백신 설치 요청',
   '[{"role":"user","content":"새로 받은 노트북에 백신 프로그램 설치를 요청드립니다."},{"role":"assistant","content":"문의를 접수했습니다. 접수번호는 #0014입니다."}]',
   pg_temp.days_ago(13, '09:00'), pg_temp.days_ago(12, '10:00'), pg_temp.days_ago(13, '13:00'), pg_temp.days_ago(12, '10:00')),
  (15, '신규 직원 행정포털 계정 발급', '다음 주 입사하는 신규 직원의 행정포털 계정 발급을 요청드립니다.', 'account', 'normal', 'open', pg_temp.uid('employee1@example.com'), '신규 직원 행정포털 계정 발급 요청',
   '[{"role":"user","content":"다음 주 입사하는 신규 직원의 행정포털 계정 발급을 요청드립니다."},{"role":"assistant","content":"문의를 접수했습니다. 접수번호는 #0015입니다."}]',
   pg_temp.days_ago(1, '16:00'), pg_temp.days_ago(1, '16:00'), null, null);

insert into ticket_notes (ticket_id, author_id, body, created_at) values
  (2, pg_temp.uid('admin2@example.com'), 'HDMI 케이블 교체 예정. 재고 확인 중.', pg_temp.days_ago(4, '10:05')),
  (3, pg_temp.uid('admin1@example.com'), '전자결재 부서 권한 변경 완료.', pg_temp.days_ago(7, '16:20')),
  (6, pg_temp.uid('admin1@example.com'), '1층 스위치 장비 이상 확인. 예비 장비로 교체 진행 중.', pg_temp.days_ago(1, '09:35')),
  (12, pg_temp.uid('admin2@example.com'), '파워서플라이 불량으로 추정. 임시 PC 지급 후 부품 주문함.', pg_temp.days_ago(2, '16:10'));

-- 새 티켓 번호가 #0016부터 이어지도록
select setval(pg_get_serial_sequence('tickets', 'id'), (select max(id) from tickets));
