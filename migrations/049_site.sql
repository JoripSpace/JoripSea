CREATE INDEX idx_public_posts_order ON posts(board,display_order,id) WHERE deleted_at IS NULL AND approval_status='approved' AND visibility='public';
CREATE INDEX idx_consultation_recent ON form_submissions(form_id,created_at DESC,id,status);
UPDATE site_settings SET setting_value='["dashboard","users","posts","media","settings","modules","audit","forms"]' WHERE setting_key='enabled_modules';
INSERT INTO boards(slug,name,description,default_sort,categories_enabled,created_at,updated_at) VALUES('info','기본 정보','맨 위 글의 제목은 교회 이름이며, 전화번호와 주소, 안내가 홈페이지 전체에 표시됩니다.','display_asc',0,unixepoch()*1000,unixepoch()*1000);
INSERT INTO board_fields(id,board_slug,field_key,field_label,field_type,required,options_json,description,placeholder,sort_order,created_at,updated_at) VALUES
 ('info-phone','info','phone','전화번호','text',1,'[]','','02-000-0000',0,unixepoch()*1000,unixepoch()*1000),
 ('info-address','info','address','주소','text',1,'[]','','',1,unixepoch()*1000,unixepoch()*1000),
 ('info-pastor','info','pastor','담임목사','text',0,'[]','','',2,unixepoch()*1000,unixepoch()*1000),
 ('info-order','info','order','소속 교단','text',0,'[]','','',3,unixepoch()*1000,unixepoch()*1000),
 ('info-notice','info','notice','오시는 길 안내','textarea',0,'[]','한 줄에 하나씩 적습니다.','',4,unixepoch()*1000,unixepoch()*1000),
 ('info-business','info','business','사업자 정보','text',0,'[]','','사업자등록번호 000-00-00000',5,unixepoch()*1000,unixepoch()*1000);
INSERT INTO posts(board,slug,title,excerpt,body,display_order,status,published,created_at,updated_at) VALUES
 ('info','info-1','조립바다교회','','<p>조립바다교회</p>',0,'published',1,unixepoch()*1000,unixepoch()*1000);
WITH v(slug,field_id,value_text) AS (VALUES
 ('info-1','info-phone','051-000-0000'),
 ('info-1','info-address','부산광역시 수영구 조립로 7, 3층'),
 ('info-1','info-pastor','서이안'),
 ('info-1','info-order','대한예수교장로회'),
 ('info-1','info-notice','광안역 3번 출구에서 바다 쪽으로 걸어서 6분입니다
1층에 빵집이 있는 건물이고 엘리베이터로 올라오세요
주일에는 맞은편 공영 주차장 2시간 주차권을 드립니다'),
 ('info-1','info-business','고유번호 000-00-00000'))
INSERT INTO post_field_values(post_id,field_id,value_text,updated_at) SELECT p.id,v.field_id,v.value_text,unixepoch()*1000 FROM v JOIN posts p ON p.board='info' AND p.slug=v.slug;
INSERT INTO boards(slug,name,description,default_sort,categories_enabled,created_at,updated_at) VALUES('worship','예배 시간','글 하나가 예배 하나입니다. 앞의 5개 글이 바닷길을 걷는 동안 차례로 나타납니다.','display_asc',0,unixepoch()*1000,unixepoch()*1000);
INSERT INTO board_fields(id,board_slug,field_key,field_label,field_type,required,options_json,description,placeholder,sort_order,created_at,updated_at) VALUES
 ('worship-day','worship','day','요일','text',1,'[]','','일요일',0,unixepoch()*1000,unixepoch()*1000),
 ('worship-time','worship','time','시각','text',1,'[]','','11:00',1,unixepoch()*1000,unixepoch()*1000),
 ('worship-place','worship','place','장소','text',0,'[]','','3층 예배실',2,unixepoch()*1000,unixepoch()*1000);
INSERT INTO posts(board,slug,title,excerpt,body,display_order,status,published,created_at,updated_at) VALUES
 ('worship','worship-1','아침 예배','피아노 한 대와 함께 조용히 시작합니다.','<p>피아노 한 대와 함께 조용히 시작합니다.</p>',0,'published',1,unixepoch()*1000,unixepoch()*1000),
 ('worship','worship-2','모두의 예배','아이도 어른도 한자리에 앉습니다.','<p>아이도 어른도 한자리에 앉습니다.</p>',1,'published',1,unixepoch()*1000,unixepoch()*1000),
 ('worship','worship-3','저녁 예배','늦잠을 자도, 일하고 와도 괜찮습니다.','<p>늦잠을 자도, 일하고 와도 괜찮습니다.</p>',2,'published',1,unixepoch()*1000,unixepoch()*1000),
 ('worship','worship-4','수요일의 기도','불을 낮추고 삼십 분 동안 머뭅니다.','<p>불을 낮추고 삼십 분 동안 머뭅니다.</p>',3,'published',1,unixepoch()*1000,unixepoch()*1000);
WITH v(slug,field_id,value_text) AS (VALUES
 ('worship-1','worship-day','일요일'),
 ('worship-1','worship-time','09:30'),
 ('worship-1','worship-place','3층 예배실'),
 ('worship-2','worship-day','일요일'),
 ('worship-2','worship-time','11:30'),
 ('worship-2','worship-place','3층 예배실'),
 ('worship-3','worship-day','일요일'),
 ('worship-3','worship-time','19:00'),
 ('worship-3','worship-place','3층 예배실'),
 ('worship-4','worship-day','수요일'),
 ('worship-4','worship-time','20:30'),
 ('worship-4','worship-place','2층 작은 방'))
INSERT INTO post_field_values(post_id,field_id,value_text,updated_at) SELECT p.id,v.field_id,v.value_text,unixepoch()*1000 FROM v JOIN posts p ON p.board='worship' AND p.slug=v.slug;
INSERT INTO boards(slug,name,description,default_sort,categories_enabled,created_at,updated_at) VALUES('steps','새가족 과정','글 하나가 한 주의 과정입니다. 발자국을 따라 순서대로 표시됩니다.','display_asc',0,unixepoch()*1000,unixepoch()*1000);
INSERT INTO board_fields(id,board_slug,field_key,field_label,field_type,required,options_json,description,placeholder,sort_order,created_at,updated_at) VALUES
 ('steps-week','steps','week','언제','text',1,'[]','','1주',0,unixepoch()*1000,unixepoch()*1000);
INSERT INTO posts(board,slug,title,excerpt,body,display_order,status,published,created_at,updated_at) VALUES
 ('steps','steps-1','앉아만 계세요','이름을 묻지 않습니다. 마음에 드는 자리에 앉아 있다가 가시면 됩니다.','<p>이름을 묻지 않습니다. 마음에 드는 자리에 앉아 있다가 가시면 됩니다.</p>',0,'published',1,unixepoch()*1000,unixepoch()*1000),
 ('steps','steps-2','빵을 같이 먹어요','1층 빵집에서 새로 온 분들과 삼십 분쯤 이야기합니다.','<p>1층 빵집에서 새로 온 분들과 삼십 분쯤 이야기합니다.</p>',1,'published',1,unixepoch()*1000,unixepoch()*1000),
 ('steps','steps-3','궁금한 것을 물어보세요','믿음도 돈도 교단도, 무엇이든 목사에게 물어볼 수 있습니다.','<p>믿음도 돈도 교단도, 무엇이든 목사에게 물어볼 수 있습니다.</p>',2,'published',1,unixepoch()*1000,unixepoch()*1000),
 ('steps','steps-4','소모임을 골라 보세요','한 달 동안 다녀 보고 맞지 않으면 바꾸셔도 됩니다.','<p>한 달 동안 다녀 보고 맞지 않으면 바꾸셔도 됩니다.</p>',3,'published',1,unixepoch()*1000,unixepoch()*1000);
WITH v(slug,field_id,value_text) AS (VALUES
 ('steps-1','steps-week','1주'),
 ('steps-2','steps-week','2주'),
 ('steps-3','steps-week','3주'),
 ('steps-4','steps-week','4주'))
INSERT INTO post_field_values(post_id,field_id,value_text,updated_at) SELECT p.id,v.field_id,v.value_text,unixepoch()*1000 FROM v JOIN posts p ON p.board='steps' AND p.slug=v.slug;
INSERT INTO boards(slug,name,description,default_sort,categories_enabled,created_at,updated_at) VALUES('sermons','설교','요약 한 문장이 크게 표시됩니다. 영상 주소를 넣으면 바로 볼 수 있습니다.','display_asc',0,unixepoch()*1000,unixepoch()*1000);
INSERT INTO board_fields(id,board_slug,field_key,field_label,field_type,required,options_json,description,placeholder,sort_order,created_at,updated_at) VALUES
 ('sermons-date','sermons','date','날짜','text',1,'[]','','2026.12.27',0,unixepoch()*1000,unixepoch()*1000),
 ('sermons-verse','sermons','verse','본문','text',1,'[]','','출애굽기 14장',1,unixepoch()*1000,unixepoch()*1000),
 ('sermons-speaker','sermons','speaker','설교자','text',0,'[]','','서이안 목사',2,unixepoch()*1000,unixepoch()*1000),
 ('sermons-link','sermons','link','영상 주소','text',0,'[]','','https://',3,unixepoch()*1000,unixepoch()*1000);
INSERT INTO posts(board,slug,title,excerpt,body,display_order,status,published,created_at,updated_at) VALUES
 ('sermons','sermons-1','물 앞에 선 사람들','길은 바다 앞에 도착한 다음에야 열렸습니다.','<p>길은 바다 앞에 도착한 다음에야 열렸습니다.</p>',0,'published',1,unixepoch()*1000,unixepoch()*1000),
 ('sermons','sermons-2','숯불과 아침밥','실패한 사람에게 건넨 것은 아침밥이었습니다.','<p>실패한 사람에게 건넨 것은 아침밥이었습니다.</p>',1,'published',1,unixepoch()*1000,unixepoch()*1000),
 ('sermons','sermons-3','배 안에서 잠든 분','폭풍이 멎기 전에도 그분은 같은 배에 계셨습니다.','<p>폭풍이 멎기 전에도 그분은 같은 배에 계셨습니다.</p>',2,'published',1,unixepoch()*1000,unixepoch()*1000),
 ('sermons','sermons-4','발을 담근 순간','강물은 발이 젖은 뒤에 멈췄습니다.','<p>강물은 발이 젖은 뒤에 멈췄습니다.</p>',3,'published',1,unixepoch()*1000,unixepoch()*1000),
 ('sermons','sermons-5','우물가의 정오','아무도 없는 시간에 온 사람을 기다린 이가 있었습니다.','<p>아무도 없는 시간에 온 사람을 기다린 이가 있었습니다.</p>',4,'published',1,unixepoch()*1000,unixepoch()*1000);
WITH v(slug,field_id,value_text) AS (VALUES
 ('sermons-1','sermons-date','2026.12.27'),
 ('sermons-1','sermons-verse','출애굽기 14장'),
 ('sermons-1','sermons-speaker','서이안 목사'),
 ('sermons-2','sermons-date','2026.12.20'),
 ('sermons-2','sermons-verse','요한복음 21장'),
 ('sermons-2','sermons-speaker','서이안 목사'),
 ('sermons-3','sermons-date','2026.12.13'),
 ('sermons-3','sermons-verse','마가복음 4장'),
 ('sermons-3','sermons-speaker','민지후 전도사'),
 ('sermons-4','sermons-date','2026.12.06'),
 ('sermons-4','sermons-verse','여호수아 3장'),
 ('sermons-4','sermons-speaker','서이안 목사'),
 ('sermons-5','sermons-date','2026.11.29'),
 ('sermons-5','sermons-verse','요한복음 4장'),
 ('sermons-5','sermons-speaker','민지후 전도사'))
INSERT INTO post_field_values(post_id,field_id,value_text,updated_at) SELECT p.id,v.field_id,v.value_text,unixepoch()*1000 FROM v JOIN posts p ON p.board='sermons' AND p.slug=v.slug;
INSERT INTO boards(slug,name,description,default_sort,categories_enabled,created_at,updated_at) VALUES('groups','소모임','제목은 모임 이름, 요약은 소개입니다. 요일에 맞춰 일주일 표에 놓입니다.','display_asc',0,unixepoch()*1000,unixepoch()*1000);
INSERT INTO board_fields(id,board_slug,field_key,field_label,field_type,required,options_json,description,placeholder,sort_order,created_at,updated_at) VALUES
 ('groups-day','groups','day','요일','text',1,'[]','','월',0,unixepoch()*1000,unixepoch()*1000),
 ('groups-time','groups','time','시각','text',1,'[]','','20:00',1,unixepoch()*1000,unixepoch()*1000),
 ('groups-place','groups','place','장소','text',1,'[]','','광안동',2,unixepoch()*1000,unixepoch()*1000);
INSERT INTO posts(board,slug,title,excerpt,body,display_order,status,published,created_at,updated_at) VALUES
 ('groups','groups-1','퇴근길 저녁','밥부터 먹고 이야기합니다.','<p>밥부터 먹고 이야기합니다.</p>',0,'published',1,unixepoch()*1000,unixepoch()*1000),
 ('groups','groups-2','천천히 읽는 성경','한 번도 읽어 본 적 없는 분을 위한 모임입니다.','<p>한 번도 읽어 본 적 없는 분을 위한 모임입니다.</p>',1,'published',1,unixepoch()*1000,unixepoch()*1000),
 ('groups','groups-3','엄마들의 오전','아이와 함께 와도 됩니다.','<p>아이와 함께 와도 됩니다.</p>',2,'published',1,unixepoch()*1000,unixepoch()*1000),
 ('groups','groups-4','찬양팀 연습','악기를 배우는 중이어도 괜찮습니다.','<p>악기를 배우는 중이어도 괜찮습니다.</p>',3,'published',1,unixepoch()*1000,unixepoch()*1000),
 ('groups','groups-5','스무 살의 식탁','대학생과 새내기 직장인이 모입니다.','<p>대학생과 새내기 직장인이 모입니다.</p>',4,'published',1,unixepoch()*1000,unixepoch()*1000),
 ('groups','groups-6','바닷가 달리기','5킬로미터를 천천히 뜁니다.','<p>5킬로미터를 천천히 뜁니다.</p>',5,'published',1,unixepoch()*1000,unixepoch()*1000),
 ('groups','groups-7','동네 청소','한 시간 줍고 커피를 마십니다.','<p>한 시간 줍고 커피를 마십니다.</p>',6,'published',1,unixepoch()*1000,unixepoch()*1000),
 ('groups','groups-8','아이들 학교','예배 시간에 함께 놀고 배웁니다.','<p>예배 시간에 함께 놀고 배웁니다.</p>',7,'published',1,unixepoch()*1000,unixepoch()*1000);
WITH v(slug,field_id,value_text) AS (VALUES
 ('groups-1','groups-day','월'),
 ('groups-1','groups-time','19:30'),
 ('groups-1','groups-place','서면'),
 ('groups-2','groups-day','화'),
 ('groups-2','groups-time','20:00'),
 ('groups-2','groups-place','2층 작은 방'),
 ('groups-3','groups-day','수'),
 ('groups-3','groups-time','10:30'),
 ('groups-3','groups-place','수영동'),
 ('groups-4','groups-day','목'),
 ('groups-4','groups-time','20:00'),
 ('groups-4','groups-place','3층 예배실'),
 ('groups-5','groups-day','금'),
 ('groups-5','groups-time','19:00'),
 ('groups-5','groups-place','대연동'),
 ('groups-6','groups-day','토'),
 ('groups-6','groups-time','07:00'),
 ('groups-6','groups-place','광안리'),
 ('groups-7','groups-day','토'),
 ('groups-7','groups-time','10:00'),
 ('groups-7','groups-place','민락동'),
 ('groups-8','groups-day','일'),
 ('groups-8','groups-time','11:30'),
 ('groups-8','groups-place','2층'))
INSERT INTO post_field_values(post_id,field_id,value_text,updated_at) SELECT p.id,v.field_id,v.value_text,unixepoch()*1000 FROM v JOIN posts p ON p.board='groups' AND p.slug=v.slug;
INSERT INTO boards(slug,name,description,default_sort,categories_enabled,created_at,updated_at) VALUES('stories','교인 이야기','제목은 이야기의 한 문장, 요약은 본문입니다.','display_asc',0,unixepoch()*1000,unixepoch()*1000);
INSERT INTO board_fields(id,board_slug,field_key,field_label,field_type,required,options_json,description,placeholder,sort_order,created_at,updated_at) VALUES
 ('stories-who','stories','who','누구의 이야기','text',1,'[]','','김하람, 간호사',0,unixepoch()*1000,unixepoch()*1000);
INSERT INTO posts(board,slug,title,excerpt,body,display_order,status,published,created_at,updated_at) VALUES
 ('stories','stories-1','맨 뒷자리에 석 달을 앉아 있었어요','아무도 왜 앞으로 안 오냐고 묻지 않았어요. 석 달째 되던 날 제가 먼저 옆자리 분께 인사했습니다.','<p>아무도 왜 앞으로 안 오냐고 묻지 않았어요. 석 달째 되던 날 제가 먼저 옆자리 분께 인사했습니다.</p>',0,'published',1,unixepoch()*1000,unixepoch()*1000),
 ('stories','stories-2','교회를 떠난 지 십 년이었어요','다시 와도 되는지 전화로 물어봤어요. 빵을 몇 개 구워 두면 되냐고 되물으시더라고요.','<p>다시 와도 되는지 전화로 물어봤어요. 빵을 몇 개 구워 두면 되냐고 되물으시더라고요.</p>',1,'published',1,unixepoch()*1000,unixepoch()*1000),
 ('stories','stories-3','아이가 예배 시간에 울었는데','앞줄 할아버지가 돌아보고 웃으셨어요. 그날부터 우리 가족은 그 뒷자리에 앉습니다.','<p>앞줄 할아버지가 돌아보고 웃으셨어요. 그날부터 우리 가족은 그 뒷자리에 앉습니다.</p>',2,'published',1,unixepoch()*1000,unixepoch()*1000);
WITH v(slug,field_id,value_text) AS (VALUES
 ('stories-1','stories-who','김하람, 간호사'),
 ('stories-2','stories-who','오세진, 목수'),
 ('stories-3','stories-who','정유나와 두 아이'))
INSERT INTO post_field_values(post_id,field_id,value_text,updated_at) SELECT p.id,v.field_id,v.value_text,unixepoch()*1000 FROM v JOIN posts p ON p.board='stories' AND p.slug=v.slug;
INSERT INTO boards(slug,name,description,default_sort,categories_enabled,created_at,updated_at) VALUES('news','소식','제목과 요약, 날짜가 순서대로 표시됩니다.','display_asc',0,unixepoch()*1000,unixepoch()*1000);
INSERT INTO board_fields(id,board_slug,field_key,field_label,field_type,required,options_json,description,placeholder,sort_order,created_at,updated_at) VALUES
 ('news-date','news','date','날짜','text',1,'[]','','2027.01.03',0,unixepoch()*1000,unixepoch()*1000);
INSERT INTO posts(board,slug,title,excerpt,body,display_order,status,published,created_at,updated_at) VALUES
 ('news','news-1','새해 해돋이 예배','아침 7시, 광안리 바닷가에서 만납니다. 담요를 챙겨 오세요.','<p>아침 7시, 광안리 바닷가에서 만납니다. 담요를 챙겨 오세요.</p>',0,'published',1,unixepoch()*1000,unixepoch()*1000),
 ('news','news-2','겨울 바다 음악회','찬양팀과 동네 연주자들이 함께합니다. 누구나 오세요.','<p>찬양팀과 동네 연주자들이 함께합니다. 누구나 오세요.</p>',1,'published',1,unixepoch()*1000,unixepoch()*1000),
 ('news','news-3','새가족 모임이 새로 시작합니다','네 번의 일요일을 함께 걷습니다.','<p>네 번의 일요일을 함께 걷습니다.</p>',2,'published',1,unixepoch()*1000,unixepoch()*1000);
WITH v(slug,field_id,value_text) AS (VALUES
 ('news-1','news-date','2027.01.01'),
 ('news-2','news-date','2027.01.16'),
 ('news-3','news-date','2027.02.07'))
INSERT INTO post_field_values(post_id,field_id,value_text,updated_at) SELECT p.id,v.field_id,v.value_text,unixepoch()*1000 FROM v JOIN posts p ON p.board='news' AND p.slug=v.slug;
INSERT INTO forms(id,slug,title,description,kind,fields_json,consent_text,enabled,created_at,updated_at) VALUES('consultation','consultation','방문 신청','신청하시면 문 앞에서 기다리겠습니다. 그냥 오셔도 자리는 있습니다.','consultation','[{"key":"worship","label":"어느 예배에 오시나요","type":"select","required":true,"options":["아침 예배","모두의 예배","저녁 예배","수요일의 기도","아직 모르겠어요"]},{"key":"hello","label":"어떻게 맞아 드릴까요","type":"select","required":true,"options":["문 앞에서 인사해 주세요","조용히 앉아 있을게요","함께 앉을 분이 있으면 좋겠어요"]},{"key":"with","label":"누구와 오시나요","type":"select","required":true,"options":["혼자","둘이서","아이와 함께"]},{"key":"name","label":"이름","type":"text","required":true},{"key":"phone","label":"전화번호","type":"tel","required":true},{"key":"message","label":"미리 전하고 싶은 말","type":"textarea","required":false}]','이름과 전화번호, 신청 내용을 방문 안내에 사용하는 데 동의합니다.',1,unixepoch()*1000,unixepoch()*1000);
