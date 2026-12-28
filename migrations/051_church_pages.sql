-- 소개, 예배 안내, 교회학교, 주보, 헌금 안내에 쓰는 게시판을 더한다. 글은 관리자가 아직 없는 새 홈페이지에만 넣는다.
CREATE INDEX idx_public_posts_recent ON posts(board,display_order,id DESC) WHERE deleted_at IS NULL AND approval_status='approved' AND visibility='public';
INSERT INTO board_fields(id,board_slug,field_key,field_label,field_type,required,options_json,description,placeholder,sort_order,created_at,updated_at) VALUES
 ('info-office','info','office','사무실 시간','text',0,'[]','전화번호 옆에 표시됩니다.','화–토 10:00–17:00',6,unixepoch()*1000,unixepoch()*1000),
 ('info-youtube','info','youtube','유튜브 주소','text',0,'[]','주소를 넣으면 홈페이지 맨 아래에 표시됩니다.','https://',7,unixepoch()*1000,unixepoch()*1000),
 ('info-instagram','info','instagram','인스타그램 주소','text',0,'[]','','https://',8,unixepoch()*1000,unixepoch()*1000),
 ('info-kakao','info','kakao','카카오톡 채널 주소','text',0,'[]','','https://',9,unixepoch()*1000,unixepoch()*1000);
WITH v(slug,field_id,value_text) AS (VALUES
 ('info-1','info-office','사무실 화–토 10:00–17:00'))
INSERT INTO post_field_values(post_id,field_id,value_text,updated_at) SELECT p.id,v.field_id,v.value_text,unixepoch()*1000 FROM v JOIN posts p ON p.board='info' AND p.slug=v.slug WHERE NOT EXISTS(SELECT 1 FROM users);
INSERT INTO board_fields(id,board_slug,field_key,field_label,field_type,required,options_json,description,placeholder,sort_order,created_at,updated_at) VALUES
 ('worship-care','worship','care','아이와 함께 올 때','text',0,'[]','예배와 오시는 길 화면에 표시됩니다.','2층 유아실에서 예배를 볼 수 있습니다',3,unixepoch()*1000,unixepoch()*1000);
WITH v(slug,field_id,value_text) AS (VALUES
 ('worship-1','worship-care','유아실이 열려 있습니다'),
 ('worship-2','worship-care','2층에서 교회학교가 함께 열립니다'),
 ('worship-3','worship-care','유아실이 열려 있습니다'),
 ('worship-4','worship-care','아이를 데려오셔도 됩니다'))
INSERT INTO post_field_values(post_id,field_id,value_text,updated_at) SELECT p.id,v.field_id,v.value_text,unixepoch()*1000 FROM v JOIN posts p ON p.board='worship' AND p.slug=v.slug WHERE NOT EXISTS(SELECT 1 FROM users);
INSERT INTO board_fields(id,board_slug,field_key,field_label,field_type,required,options_json,description,placeholder,sort_order,created_at,updated_at) VALUES
 ('sermons-questions','sermons','questions','함께 나눌 질문','textarea',0,'[]','한 줄에 하나씩 적습니다. 설교 글 아래에 표시됩니다.','',4,unixepoch()*1000,unixepoch()*1000);
INSERT INTO board_fields(id,board_slug,field_key,field_label,field_type,required,options_json,description,placeholder,sort_order,created_at,updated_at) VALUES
 ('news-time','news','time','시각','text',0,'[]','','오전 7시',1,unixepoch()*1000,unixepoch()*1000),
 ('news-place','news','place','장소','text',0,'[]','','광안리 바닷가',2,unixepoch()*1000,unixepoch()*1000);
WITH v(slug,body) AS (VALUES
 ('sermons-1','<p>뒤에는 군대가 있고 앞에는 바다가 있었습니다. 사람들은 차라리 돌아가자고 말했습니다. 익숙한 고생이 낯선 길보다 나아 보였기 때문입니다.</p><p>모세가 들은 말은 짧았습니다. 앞으로 가라. 물이 갈라진 뒤에 가라고 하지 않았습니다. 백성이 물가에 닿았을 때 밤새 바람이 불었고, 새벽이 되어서야 바닥이 드러났습니다.</p><p>우리는 길이 보이면 움직이겠다고 말합니다. 그런데 어떤 길은 물 앞까지 간 사람에게만 보입니다. 이번 주에 미뤄 둔 전화 한 통, 사과 한마디가 여러분의 물가일지도 모릅니다.</p><p>혼자 서 있지 마십시오. 그날 바다를 건넌 것은 한 사람이 아니라 아이와 노인과 가축까지 함께한 무리였습니다. 걸음이 느린 사람에게 맞춰 걸었기에 모두가 건넜습니다.</p>'),
 ('sermons-2','<p>베드로는 밤새 그물을 던졌지만 빈 배로 돌아왔습니다. 세 번이나 모른다고 말한 기억도 그대로였습니다. 새벽 물가에 누가 서 있는지도 알아보지 못했습니다.</p><p>예수님은 따져 묻지 않으셨습니다. 숯불을 피우고 생선과 빵을 구워 두셨습니다. 와서 아침을 먹으라는 말이 용서보다 먼저였습니다.</p><p>누군가를 다시 맞이해야 한다면 할 말보다 먹을 것을 준비해 보십시오. 밥을 다 먹은 뒤에 나눈 대화가 베드로를 다시 일으켰습니다.</p>'),
 ('sermons-3','<p>제자들은 노련한 어부였습니다. 그런 사람들이 죽겠다고 소리칠 만큼 큰 바람이었습니다. 그런데 예수님은 배 뒤쪽에서 베개를 베고 주무셨습니다.</p><p>우리는 주무시는 모습을 무관심으로 읽습니다. 하지만 그분은 다른 배로 옮겨 타지 않으셨습니다. 물이 들어오는 바로 그 배에 함께 계셨습니다.</p><p>바람이 언제 멎을지는 모릅니다. 다만 누구와 같은 배에 있는지는 압니다. 오늘 밤 잠들기 전에 그 사실을 소리 내어 말해 보십시오.</p>'),
 ('sermons-4','<p>요단강은 물이 언덕까지 넘치는 계절이었습니다. 건너기에 가장 나쁜 때였습니다. 약속은 있었지만 강물은 줄어들지 않았습니다.</p><p>제사장들의 발이 물에 잠긴 순간 물이 멈췄습니다. 그 전까지는 아무 표시도 없었습니다. 발이 젖는 만큼의 용기가 필요했습니다.</p><p>건넌 뒤에 그들은 강바닥에서 돌 열두 개를 가져왔습니다. 아이들이 이 돌이 무엇이냐고 물을 때 들려주려는 것이었습니다. 여러분에게도 아이에게 들려줄 돌 하나가 있습니까.</p>'),
 ('sermons-5','<p>정오의 우물에는 사람이 없습니다. 그 여인은 일부러 그 시간을 골랐습니다. 마주치고 싶지 않은 눈길이 있었기 때문입니다.</p><p>그런데 우물가에 먼저 와서 앉아 있는 사람이 있었습니다. 물을 좀 달라는 부탁으로 말을 거셨습니다. 도와주겠다는 말이 아니라 도와달라는 말이었습니다.</p><p>사람을 피해 온 자리에서 그 여인은 물동이를 두고 마을로 뛰어갔습니다. 우리 교회의 맨 뒷자리도 그런 우물가가 되기를 바랍니다.</p>'))
UPDATE posts SET body=(SELECT v.body FROM v WHERE v.slug=posts.slug),updated_at=unixepoch()*1000 WHERE board='sermons' AND slug IN (SELECT slug FROM v) AND body='<p>'||excerpt||'</p>' AND NOT EXISTS(SELECT 1 FROM users);
WITH v(slug,field_id,value_text) AS (VALUES
 ('sermons-1','sermons-questions','지금 물 앞에 서 있다고 느끼는 일이 있나요?
이번 주에 한 걸음 내딛는다면 무엇부터 하고 싶나요?
걸음을 맞춰 함께 갈 사람은 누구인가요?'),
 ('sermons-2','sermons-questions','실패한 뒤에 누군가 건넨 따뜻한 말이나 음식이 기억나나요?
이번 주에 식사를 함께하고 싶은 사람은 누구인가요?'),
 ('sermons-3','sermons-questions','요즘 마음을 흔드는 바람은 무엇인가요?
혼자가 아니라고 느낀 순간을 나눠 주세요.'),
 ('sermons-4','sermons-questions','결과를 모른 채 시작해 본 일이 있나요?
아이들에게 들려주고 싶은 우리 집의 이야기는 무엇인가요?'),
 ('sermons-5','sermons-questions','사람을 피하고 싶었던 때가 있었나요?
우리 모임에 새로 온 분에게 어떤 말로 인사하면 좋을까요?'))
INSERT INTO post_field_values(post_id,field_id,value_text,updated_at) SELECT p.id,v.field_id,v.value_text,unixepoch()*1000 FROM v JOIN posts p ON p.board='sermons' AND p.slug=v.slug WHERE NOT EXISTS(SELECT 1 FROM users);
WITH v(slug,title,excerpt,body,position) AS (VALUES
 ('sermons-6','돌아온 한 사람','아홉은 집으로 갔고 한 사람은 되돌아왔습니다.','<p>열 사람이 모두 나았습니다. 아홉 사람도 잘못한 것은 없습니다. 시킨 대로 제사장에게 갔고, 어서 가족에게 돌아가고 싶었을 것입니다.</p><p>한 사람만 길을 되돌렸습니다. 감사는 가던 길을 멈추는 일입니다. 그래서 바쁜 사람에게 어렵습니다.</p><p>오늘 집에 가시기 전에 한 사람에게 고맙다고 말해 보십시오. 이유를 한 가지 붙이면 더 좋습니다.</p>',5),
 ('sermons-7','겨자씨만 한 것','작다는 말을 듣는 동안에도 씨앗은 자랍니다.','<p>겨자씨는 손바닥에 올려도 잘 보이지 않습니다. 하나님 나라를 설명하는 데 어울리는 물건이 아니었습니다.</p><p>우리 교회도 일곱 사람의 식탁에서 시작했습니다. 그때는 이것이 교회인지 저녁 모임인지 분명하지 않았습니다.</p><p>크기를 재는 일보다 물을 주는 일에 마음을 써 보십시오. 새가 깃드는 것은 나중의 일입니다.</p>',6),
 ('sermons-8','짐을 나누어 지는 법','들어 주려면 먼저 상대의 걸음에 맞춰야 합니다.','<p>긴 책상을 둘이 옮겨 보면 압니다. 힘이 센 사람이 빨리 걸으면 뒤에 선 사람이 다칩니다.</p><p>바울은 서로 짐을 지라고 했습니다. 대신 지라고 하지 않았습니다. 함께 지는 일에는 속도를 맞추는 시간이 필요합니다.</p><p>이번 주 소모임에서는 조언을 잠시 미루고, 한 사람의 이야기를 끝까지 들어 보면 좋겠습니다.</p>',7),
 ('sermons-9','밤에 찾아온 손님','부끄러운 질문을 들고 와도 문은 열려 있었습니다.','<p>니고데모는 존경받는 선생이었습니다. 그래서 밤에 왔습니다. 모른다는 사실을 들키고 싶지 않았을 것입니다.</p><p>예수님은 왜 낮에 오지 않았느냐고 묻지 않으셨습니다. 그 밤의 대화에서 가장 널리 알려진 성경 구절이 나왔습니다.</p><p>믿음에 관해 묻고 싶은 것이 있다면 언제든 찾아오십시오. 새가족 과정의 세 번째 일요일은 그 질문을 위해 비워 두었습니다.</p>',8),
 ('sermons-10','포도원의 저녁 다섯 시','늦게 온 사람도 하루치 품삯을 받았습니다.','<p>저녁 다섯 시까지 장터에 서 있던 사람들이 있었습니다. 왜 종일 놀고 있느냐는 물음에, 아무도 써 주지 않았다고 대답했습니다.</p><p>주인은 그들에게도 한 가족이 하루를 먹을 돈을 주었습니다. 일한 시간이 아니라 살아야 할 하루를 보았기 때문입니다.</p><p>늦게 믿은 사람, 오래 쉬었다 돌아온 사람에게 이 이야기를 전하고 싶습니다. 아직 해가 지지 않았습니다.</p>',9))
INSERT INTO posts(board,slug,title,excerpt,body,display_order,status,published,created_at,updated_at) SELECT 'sermons',slug,title,excerpt,body,position,'published',1,unixepoch()*1000,unixepoch()*1000 FROM v WHERE NOT EXISTS(SELECT 1 FROM users);
WITH v(slug,field_id,value_text) AS (VALUES
 ('sermons-6','sermons-date','2026.11.22'),
 ('sermons-6','sermons-verse','누가복음 17장'),
 ('sermons-6','sermons-speaker','서이안 목사'),
 ('sermons-6','sermons-questions','올해 고맙다는 말을 아직 전하지 못한 사람이 있나요?
감사를 말로 꺼내기 어려운 까닭은 무엇일까요?'),
 ('sermons-7','sermons-date','2026.11.15'),
 ('sermons-7','sermons-verse','마태복음 13장'),
 ('sermons-7','sermons-speaker','서이안 목사'),
 ('sermons-7','sermons-questions','작아서 그만두고 싶었던 일이 있나요?
꾸준히 이어 온 작은 습관을 나눠 주세요.'),
 ('sermons-8','sermons-date','2026.11.08'),
 ('sermons-8','sermons-verse','갈라디아서 6장'),
 ('sermons-8','sermons-speaker','민지후 전도사'),
 ('sermons-8','sermons-questions','도움을 받는 일이 어려웠던 적이 있나요?
지금 누군가 함께 들어 주면 좋겠다고 느끼는 짐은 무엇인가요?'),
 ('sermons-9','sermons-date','2026.11.01'),
 ('sermons-9','sermons-verse','요한복음 3장'),
 ('sermons-9','sermons-speaker','서이안 목사'),
 ('sermons-9','sermons-questions','사람들 앞에서 꺼내기 어려운 질문이 있나요?
질문을 편하게 받아 준 사람을 떠올려 보세요.'),
 ('sermons-10','sermons-date','2026.10.25'),
 ('sermons-10','sermons-verse','마태복음 20장'),
 ('sermons-10','sermons-speaker','민지후 전도사'),
 ('sermons-10','sermons-questions','나는 아침에 온 일꾼과 저녁에 온 일꾼 가운데 누구에게 마음이 가나요?
늦었다고 생각해서 망설이는 일이 있나요?'))
INSERT INTO post_field_values(post_id,field_id,value_text,updated_at) SELECT p.id,v.field_id,v.value_text,unixepoch()*1000 FROM v JOIN posts p ON p.board='sermons' AND p.slug=v.slug WHERE NOT EXISTS(SELECT 1 FROM users);
WITH v(slug,body) AS (VALUES
 ('news-1','<p>새해 아침, 바닷가에서 해가 떠오르는 시간에 맞춰 예배합니다. 찬양 두 곡과 짧은 말씀, 함께 드리는 기도로 삼십 분 동안 진행합니다.</p><p>광안리 해변 만남의 광장 앞에 모입니다. 모래밭이 차가우니 담요와 따뜻한 신발을 챙겨 주세요. 예배를 마치면 교회로 돌아와 떡국을 나눕니다.</p><p>비가 오거나 바람이 강하면 3층 예배실에서 진행하며, 새벽 5시 30분까지 이곳에 알리겠습니다.</p>'),
 ('news-2','<p>찬양팀과 수영구에 사는 연주자 여섯 분이 함께하는 작은 음악회입니다. 첼로와 기타, 피아노로 겨울에 어울리는 곡을 연주합니다.</p><p>입장료는 없습니다. 자리가 팔십 석이라 십 분 일찍 오시면 편하게 앉으실 수 있습니다. 아이와 함께 오셔도 됩니다.</p><p>마친 뒤에는 1층 빵집에서 따뜻한 차를 나눕니다.</p>'),
 ('news-3','<p>2월 7일부터 네 번의 일요일 동안 새가족 모임을 엽니다. 모두의 예배가 끝난 뒤 오후 1시에 1층 빵집에서 모입니다.</p><p>교회를 오래 다닌 분도, 교회가 낯선 분도 함께할 수 있습니다. 한 주를 빠져도 다음 주에 이어서 오시면 됩니다.</p><p>방문 신청에 이름을 남겨 주시면 자리를 준비해 두겠습니다.</p>'))
UPDATE posts SET body=(SELECT v.body FROM v WHERE v.slug=posts.slug),updated_at=unixepoch()*1000 WHERE board='news' AND slug IN (SELECT slug FROM v) AND body='<p>'||excerpt||'</p>' AND NOT EXISTS(SELECT 1 FROM users);
WITH v(slug,field_id,value_text) AS (VALUES
 ('news-1','news-time','오전 7시'),
 ('news-1','news-place','광안리 바닷가'),
 ('news-2','news-time','저녁 7시'),
 ('news-2','news-place','3층 예배실'),
 ('news-3','news-time','오후 1시'),
 ('news-3','news-place','1층 빵집'))
INSERT INTO post_field_values(post_id,field_id,value_text,updated_at) SELECT p.id,v.field_id,v.value_text,unixepoch()*1000 FROM v JOIN posts p ON p.board='news' AND p.slug=v.slug WHERE NOT EXISTS(SELECT 1 FROM users);
WITH v(slug,title,excerpt,body,position) AS (VALUES
 ('news-4','겨울 옷 나눔을 엽니다','깨끗하게 세탁한 외투와 목도리를 1층에 모읍니다.','<p>입지 않는 겨울 외투와 목도리, 장갑을 모아 필요한 이웃과 나눕니다. 세탁한 옷만 받습니다.</p><p>가져오실 분은 1월 8일까지 2층 사무실에 맡겨 주세요. 나눔 날에는 누구나 와서 필요한 옷을 고르실 수 있습니다.</p><p>남은 옷은 수영구 노숙인 쉼터에 전합니다.</p>',3),
 ('news-5','교회학교 겨울 캠프','초등부와 중고등부가 기장에서 이틀을 보냅니다.','<p>초등부와 중고등부가 함께 떠나는 겨울 캠프입니다. 별 보기와 모닥불 찬양, 조별 연극을 준비했습니다.</p><p>참가비는 4만 원이며 형편이 어려운 가정은 담당 교사에게 조용히 말씀해 주세요. 교회가 함께 부담합니다.</p><p>보호자 동의서는 1월 10일까지 2층 사무실로 보내 주세요.</p>',4),
 ('news-6','공동의회를 엽니다','한 해 살림을 보고하고 새해 예산을 함께 정합니다.','<p>지난해 재정과 사역을 보고하고 새해 예산을 정하는 자리입니다. 등록한 세례 교인은 의결에 참여하고, 그 밖의 분도 들으실 수 있습니다.</p><p>보고서는 1월 24일부터 2층 사무실에서 미리 보실 수 있습니다. 궁금한 점은 회의 전에 적어 내 주시면 함께 답하겠습니다.</p>',5))
INSERT INTO posts(board,slug,title,excerpt,body,display_order,status,published,created_at,updated_at) SELECT 'news',slug,title,excerpt,body,position,'published',1,unixepoch()*1000,unixepoch()*1000 FROM v WHERE NOT EXISTS(SELECT 1 FROM users);
WITH v(slug,field_id,value_text) AS (VALUES
 ('news-4','news-date','2027.01.10'),
 ('news-4','news-time','오전 10시–오후 2시'),
 ('news-4','news-place','1층 빵집 앞'),
 ('news-5','news-date','2027.01.22'),
 ('news-5','news-time','1박 2일'),
 ('news-5','news-place','기장 바다수련원'),
 ('news-6','news-date','2027.01.31'),
 ('news-6','news-time','오후 1시'),
 ('news-6','news-place','3층 예배실'))
INSERT INTO post_field_values(post_id,field_id,value_text,updated_at) SELECT p.id,v.field_id,v.value_text,unixepoch()*1000 FROM v JOIN posts p ON p.board='news' AND p.slug=v.slug WHERE NOT EXISTS(SELECT 1 FROM users);
WITH v(slug,position) AS (VALUES('news-1',0),('news-4',1),('news-2',2),('news-5',3),('news-6',4),('news-3',5))
UPDATE posts SET display_order=(SELECT position FROM v WHERE v.slug=posts.slug) WHERE board='news' AND slug IN (SELECT slug FROM v) AND NOT EXISTS(SELECT 1 FROM users);
INSERT INTO boards(slug,name,description,default_sort,categories_enabled,created_at,updated_at) VALUES('greeting','인사말과 약속','맨 위 글은 담임목사 인사말이고, 나머지 글은 교회의 약속으로 표시됩니다.','display_asc',0,unixepoch()*1000,unixepoch()*1000);
WITH v(slug,title,excerpt,body,position) AS (VALUES
 ('greeting-1','바다 앞에 서 보신 적이 있나요','막막한 날에 찾아올 수 있는 교회가 되고 싶습니다.','<p>저는 이 동네에서 자랐습니다. 마음이 답답한 날이면 광안리로 내려와 물을 오래 바라보곤 했습니다. 바다는 아무 말도 하지 않았지만, 돌아갈 때는 조금 가벼워져 있었습니다.</p><p>교회가 그런 곳이면 좋겠다고 생각했습니다. 무엇을 잘하지 않아도 앉아 있을 수 있고, 묻고 싶을 때 물을 수 있고, 배가 고프면 함께 먹을 수 있는 곳 말입니다.</p><p>우리는 크지 않습니다. 그래서 새로 온 분의 이름을 금세 외우고, 한동안 보이지 않는 분에게 전화를 겁니다. 믿음을 재촉하지 않습니다. 성경이 들려주는 길을 함께 걷자고 권할 뿐입니다.</p><p>막막한 날에 그냥 오십시오. 문은 열려 있습니다.</p>',0),
 ('greeting-2','이름을 먼저 부릅니다','직분이나 나이보다 이름으로 서로를 만납니다.','<p>직분이나 나이보다 이름으로 서로를 만납니다.</p>',1),
 ('greeting-3','묻는 사람을 반깁니다','의심과 질문은 믿음의 반대편에 있지 않습니다.','<p>의심과 질문은 믿음의 반대편에 있지 않습니다.</p>',2),
 ('greeting-4','살림을 숨기지 않습니다','들어온 헌금과 쓴 돈을 해마다 모두에게 보고합니다.','<p>들어온 헌금과 쓴 돈을 해마다 모두에게 보고합니다.</p>',3),
 ('greeting-5','동네의 이웃으로 삽니다','헌금의 십 분의 일은 교회 밖 이웃을 위해 씁니다.','<p>헌금의 십 분의 일은 교회 밖 이웃을 위해 씁니다.</p>',4))
INSERT INTO posts(board,slug,title,excerpt,body,display_order,status,published,created_at,updated_at) SELECT 'greeting',slug,title,excerpt,body,position,'published',1,unixepoch()*1000,unixepoch()*1000 FROM v WHERE NOT EXISTS(SELECT 1 FROM users);
INSERT INTO boards(slug,name,description,default_sort,categories_enabled,created_at,updated_at) VALUES('history','걸어온 길','제목은 있었던 일, 요약은 설명입니다. 연도순으로 표시됩니다.','display_asc',0,unixepoch()*1000,unixepoch()*1000);
INSERT INTO board_fields(id,board_slug,field_key,field_label,field_type,required,options_json,description,placeholder,sort_order,created_at,updated_at) VALUES
 ('history-year','history','year','연도','text',1,'[]','','2014',0,unixepoch()*1000,unixepoch()*1000);
WITH v(slug,title,excerpt,body,position) AS (VALUES
 ('history-1','옥탑방의 저녁 식탁','광안동 옥탑방에 일곱 명이 모여 밥을 먹고 성경을 읽었습니다.','<p>광안동 옥탑방에 일곱 명이 모여 밥을 먹고 성경을 읽었습니다.</p>',0),
 ('history-2','빵집 위층으로','조립로 7번지 3층을 빌려 의자 사십 개를 놓고 주일 예배를 시작했습니다.','<p>조립로 7번지 3층을 빌려 의자 사십 개를 놓고 주일 예배를 시작했습니다.</p>',1),
 ('history-3','교회학교를 열다','아이 넷과 교사 둘이 2층 작은 방에서 주일 아침을 함께 보냈습니다.','<p>아이 넷과 교사 둘이 2층 작은 방에서 주일 아침을 함께 보냈습니다.</p>',2),
 ('history-4','바닷가 청소를 시작하다','토요일마다 민락동에서 쓰레기를 줍습니다. 지금까지 쉬지 않고 이어 왔습니다.','<p>토요일마다 민락동에서 쓰레기를 줍습니다. 지금까지 쉬지 않고 이어 왔습니다.</p>',3),
 ('history-5','저녁 예배를 더하다','주일에도 일하는 분들을 위해 저녁 7시 예배를 만들었습니다.','<p>주일에도 일하는 분들을 위해 저녁 7시 예배를 만들었습니다.</p>',4),
 ('history-6','2층 전체를 아이들에게','사무실을 줄이고 유아실과 교회학교 교실을 넓혔습니다.','<p>사무실을 줄이고 유아실과 교회학교 교실을 넓혔습니다.</p>',5))
INSERT INTO posts(board,slug,title,excerpt,body,display_order,status,published,created_at,updated_at) SELECT 'history',slug,title,excerpt,body,position,'published',1,unixepoch()*1000,unixepoch()*1000 FROM v WHERE NOT EXISTS(SELECT 1 FROM users);
WITH v(slug,field_id,value_text) AS (VALUES
 ('history-1','history-year','2014'),
 ('history-2','history-year','2016'),
 ('history-3','history-year','2018'),
 ('history-4','history-year','2020'),
 ('history-5','history-year','2022'),
 ('history-6','history-year','2025'))
INSERT INTO post_field_values(post_id,field_id,value_text,updated_at) SELECT p.id,v.field_id,v.value_text,unixepoch()*1000 FROM v JOIN posts p ON p.board='history' AND p.slug=v.slug WHERE NOT EXISTS(SELECT 1 FROM users);
INSERT INTO boards(slug,name,description,default_sort,categories_enabled,created_at,updated_at) VALUES('people','섬기는 사람들','제목은 이름, 요약은 맡은 일입니다. 대표 이미지를 넣으면 사진이 함께 표시됩니다.','display_asc',0,unixepoch()*1000,unixepoch()*1000);
INSERT INTO board_fields(id,board_slug,field_key,field_label,field_type,required,options_json,description,placeholder,sort_order,created_at,updated_at) VALUES
 ('people-role','people','role','직분','text',1,'[]','','담임목사',0,unixepoch()*1000,unixepoch()*1000);
WITH v(slug,title,excerpt,body,position) AS (VALUES
 ('people-1','서이안','예배와 말씀, 새가족 만남을 맡습니다. 수요일 오후에는 1층 빵집에 있습니다.','<p>예배와 말씀, 새가족 만남을 맡습니다. 수요일 오후에는 1층 빵집에 있습니다.</p>',0),
 ('people-2','민지후','청년부와 중고등부를 맡습니다. 토요일 아침 달리기 모임을 이끕니다.','<p>청년부와 중고등부를 맡습니다. 토요일 아침 달리기 모임을 이끕니다.</p>',1),
 ('people-3','한가람','영유아부와 초등부를 맡습니다. 열두 해 동안 유치원 교사로 일했습니다.','<p>영유아부와 초등부를 맡습니다. 열두 해 동안 유치원 교사로 일했습니다.</p>',2),
 ('people-4','문해성','찬양팀과 예배 음향을 맡습니다.','<p>찬양팀과 예배 음향을 맡습니다.</p>',3),
 ('people-5','노은채','병원 심방과 어르신 돌봄을 맡습니다.','<p>병원 심방과 어르신 돌봄을 맡습니다.</p>',4),
 ('people-6','배도윤','재정과 건물 관리를 맡습니다. 주차권도 이분께 받으시면 됩니다.','<p>재정과 건물 관리를 맡습니다. 주차권도 이분께 받으시면 됩니다.</p>',5))
INSERT INTO posts(board,slug,title,excerpt,body,display_order,status,published,created_at,updated_at) SELECT 'people',slug,title,excerpt,body,position,'published',1,unixepoch()*1000,unixepoch()*1000 FROM v WHERE NOT EXISTS(SELECT 1 FROM users);
WITH v(slug,field_id,value_text) AS (VALUES
 ('people-1','people-role','담임목사'),
 ('people-2','people-role','전도사'),
 ('people-3','people-role','교육 전도사'),
 ('people-4','people-role','찬양 인도자'),
 ('people-5','people-role','권사'),
 ('people-6','people-role','집사'))
INSERT INTO post_field_values(post_id,field_id,value_text,updated_at) SELECT p.id,v.field_id,v.value_text,unixepoch()*1000 FROM v JOIN posts p ON p.board='people' AND p.slug=v.slug WHERE NOT EXISTS(SELECT 1 FROM users);
INSERT INTO boards(slug,name,description,default_sort,categories_enabled,created_at,updated_at) VALUES('places','공간 안내','맨 위층부터 차례로 적습니다.','display_asc',0,unixepoch()*1000,unixepoch()*1000);
INSERT INTO board_fields(id,board_slug,field_key,field_label,field_type,required,options_json,description,placeholder,sort_order,created_at,updated_at) VALUES
 ('places-floor','places','floor','층','text',1,'[]','','3층',0,unixepoch()*1000,unixepoch()*1000);
WITH v(slug,title,excerpt,body,position) AS (VALUES
 ('places-1','예배실','백 석 규모입니다. 창가 쪽 맨 뒷줄은 새로 오신 분을 위해 비워 둡니다. 휠체어 자리는 문 바로 옆에 있습니다.','<p>백 석 규모입니다. 창가 쪽 맨 뒷줄은 새로 오신 분을 위해 비워 둡니다. 휠체어 자리는 문 바로 옆에 있습니다.</p>',0),
 ('places-2','유아실과 교회학교','예배 화면이 나오는 유아실, 수유 공간, 교실 세 곳과 사무실이 있습니다.','<p>예배 화면이 나오는 유아실, 수유 공간, 교실 세 곳과 사무실이 있습니다.</p>',1),
 ('places-3','빵집과 만남의 자리','예배 뒤에 차를 나누는 곳입니다. 새가족 모임도 여기에서 합니다.','<p>예배 뒤에 차를 나누는 곳입니다. 새가족 모임도 여기에서 합니다.</p>',2))
INSERT INTO posts(board,slug,title,excerpt,body,display_order,status,published,created_at,updated_at) SELECT 'places',slug,title,excerpt,body,position,'published',1,unixepoch()*1000,unixepoch()*1000 FROM v WHERE NOT EXISTS(SELECT 1 FROM users);
WITH v(slug,field_id,value_text) AS (VALUES
 ('places-1','places-floor','3층'),
 ('places-2','places-floor','2층'),
 ('places-3','places-floor','1층'))
INSERT INTO post_field_values(post_id,field_id,value_text,updated_at) SELECT p.id,v.field_id,v.value_text,unixepoch()*1000 FROM v JOIN posts p ON p.board='places' AND p.slug=v.slug WHERE NOT EXISTS(SELECT 1 FROM users);
INSERT INTO boards(slug,name,description,default_sort,categories_enabled,created_at,updated_at) VALUES('order','예배 순서','제목은 순서 이름, 요약은 설명입니다. 걸리는 시간만큼 길게 표시됩니다.','display_asc',0,unixepoch()*1000,unixepoch()*1000);
INSERT INTO board_fields(id,board_slug,field_key,field_label,field_type,required,options_json,description,placeholder,sort_order,created_at,updated_at) VALUES
 ('order-minutes','order','minutes','걸리는 시간(분)','text',1,'[]','숫자만 적습니다.','10',0,unixepoch()*1000,unixepoch()*1000);
WITH v(slug,title,excerpt,body,position) AS (VALUES
 ('order-1','찬양','일어서도 앉아 있어도 괜찮습니다. 가사는 화면에 나옵니다.','<p>일어서도 앉아 있어도 괜찮습니다. 가사는 화면에 나옵니다.</p>',0),
 ('order-2','기도와 성경 읽기','성경 구절도 화면에 함께 나옵니다.','<p>성경 구절도 화면에 함께 나옵니다.</p>',1),
 ('order-3','말씀','성경 한 대목을 삼십 분 동안 풀어 전합니다.','<p>성경 한 대목을 삼십 분 동안 풀어 전합니다.</p>',2),
 ('order-4','축복과 인사','옆자리 분과 가볍게 인사하고 마칩니다.','<p>옆자리 분과 가볍게 인사하고 마칩니다.</p>',3))
INSERT INTO posts(board,slug,title,excerpt,body,display_order,status,published,created_at,updated_at) SELECT 'order',slug,title,excerpt,body,position,'published',1,unixepoch()*1000,unixepoch()*1000 FROM v WHERE NOT EXISTS(SELECT 1 FROM users);
WITH v(slug,field_id,value_text) AS (VALUES
 ('order-1','order-minutes','15'),
 ('order-2','order-minutes','10'),
 ('order-3','order-minutes','30'),
 ('order-4','order-minutes','5'))
INSERT INTO post_field_values(post_id,field_id,value_text,updated_at) SELECT p.id,v.field_id,v.value_text,unixepoch()*1000 FROM v JOIN posts p ON p.board='order' AND p.slug=v.slug WHERE NOT EXISTS(SELECT 1 FROM users);
INSERT INTO boards(slug,name,description,default_sort,categories_enabled,created_at,updated_at) VALUES('faq','자주 묻는 질문','제목은 질문, 요약은 답입니다. 새가족 안내와 교회학교 화면에 나누어 표시됩니다.','display_asc',0,unixepoch()*1000,unixepoch()*1000);
INSERT INTO board_fields(id,board_slug,field_key,field_label,field_type,required,options_json,description,placeholder,sort_order,created_at,updated_at) VALUES
 ('faq-group','faq','group','보이는 곳','select',1,'["새가족","아이와 부모"]','','',0,unixepoch()*1000,unixepoch()*1000);
WITH v(slug,title,excerpt,body,position) AS (VALUES
 ('faq-1','무엇을 입고 가면 되나요?','평소 옷차림이면 됩니다. 운동복으로 오시는 분도 많습니다.','<p>평소 옷차림이면 됩니다. 운동복으로 오시는 분도 많습니다.</p>',0),
 ('faq-2','예배 시간에 늦어도 되나요?','네. 뒷문으로 들어오시면 안내하는 분이 빈자리를 알려 드립니다.','<p>네. 뒷문으로 들어오시면 안내하는 분이 빈자리를 알려 드립니다.</p>',1),
 ('faq-3','헌금을 꼭 해야 하나요?','아니요. 새로 오신 분은 헌금 시간에 그대로 앉아 계시면 됩니다.','<p>아니요. 새로 오신 분은 헌금 시간에 그대로 앉아 계시면 됩니다.</p>',2),
 ('faq-4','앞에 나가서 소개하나요?','일으켜 세우거나 소개하지 않습니다. 방문 신청에 "조용히 앉아 있을게요"를 고르시면 인사도 가볍게 드립니다.','<p>일으켜 세우거나 소개하지 않습니다. 방문 신청에 "조용히 앉아 있을게요"를 고르시면 인사도 가볍게 드립니다.</p>',3),
 ('faq-5','다른 교회에 다니는데 가 봐도 되나요?','물론입니다. 등록을 권하지 않으니 편하게 다녀가세요.','<p>물론입니다. 등록을 권하지 않으니 편하게 다녀가세요.</p>',4),
 ('faq-6','주차할 수 있나요?','맞은편 공영 주차장을 이용하시고 3층 입구에서 2시간 주차권을 받으세요.','<p>맞은편 공영 주차장을 이용하시고 3층 입구에서 2시간 주차권을 받으세요.</p>',5),
 ('faq-7','아이와 같은 자리에서 예배해도 되나요?','네. 아이가 소리를 내도 괜찮습니다. 필요하면 2층 유아실에서 화면으로 예배를 이어서 보실 수 있습니다.','<p>네. 아이가 소리를 내도 괜찮습니다. 필요하면 2층 유아실에서 화면으로 예배를 이어서 보실 수 있습니다.</p>',6),
 ('faq-8','교사는 어떤 분들인가요?','모든 교사는 성범죄 경력 조회를 마치고 해마다 아동 안전 교육을 받습니다. 교실마다 두 명 이상이 함께합니다.','<p>모든 교사는 성범죄 경력 조회를 마치고 해마다 아동 안전 교육을 받습니다. 교실마다 두 명 이상이 함께합니다.</p>',7),
 ('faq-9','아이를 데려가는 방법이 궁금해요','맡기실 때 번호표를 드리고, 같은 번호표를 가진 보호자에게만 아이를 보냅니다.','<p>맡기실 때 번호표를 드리고, 같은 번호표를 가진 보호자에게만 아이를 보냅니다.</p>',8),
 ('faq-10','알레르기가 있어요','간식 전에 확인할 수 있도록 맡기실 때 말씀해 주세요. 이름표에 표시해 둡니다.','<p>간식 전에 확인할 수 있도록 맡기실 때 말씀해 주세요. 이름표에 표시해 둡니다.</p>',9))
INSERT INTO posts(board,slug,title,excerpt,body,display_order,status,published,created_at,updated_at) SELECT 'faq',slug,title,excerpt,body,position,'published',1,unixepoch()*1000,unixepoch()*1000 FROM v WHERE NOT EXISTS(SELECT 1 FROM users);
WITH v(slug,field_id,value_text) AS (VALUES
 ('faq-1','faq-group','새가족'),
 ('faq-2','faq-group','새가족'),
 ('faq-3','faq-group','새가족'),
 ('faq-4','faq-group','새가족'),
 ('faq-5','faq-group','새가족'),
 ('faq-6','faq-group','새가족'),
 ('faq-7','faq-group','아이와 부모'),
 ('faq-8','faq-group','아이와 부모'),
 ('faq-9','faq-group','아이와 부모'),
 ('faq-10','faq-group','아이와 부모'))
INSERT INTO post_field_values(post_id,field_id,value_text,updated_at) SELECT p.id,v.field_id,v.value_text,unixepoch()*1000 FROM v JOIN posts p ON p.board='faq' AND p.slug=v.slug WHERE NOT EXISTS(SELECT 1 FROM users);
INSERT INTO boards(slug,name,description,default_sort,categories_enabled,created_at,updated_at) VALUES('school','교회학교','글 하나가 부서 하나입니다. 어린 나이부터 차례로 적습니다.','display_asc',0,unixepoch()*1000,unixepoch()*1000);
INSERT INTO board_fields(id,board_slug,field_key,field_label,field_type,required,options_json,description,placeholder,sort_order,created_at,updated_at) VALUES
 ('school-age','school','age','나이','text',1,'[]','','8–13세',0,unixepoch()*1000,unixepoch()*1000),
 ('school-time','school','time','시간','text',1,'[]','','일요일 11:30',1,unixepoch()*1000,unixepoch()*1000),
 ('school-place','school','place','장소','text',0,'[]','','2층 파도 교실',2,unixepoch()*1000,unixepoch()*1000),
 ('school-teacher','school','teacher','담당','text',0,'[]','','',3,unixepoch()*1000,unixepoch()*1000);
WITH v(slug,title,excerpt,body,position) AS (VALUES
 ('school-1','영유아부','노래와 손놀이로 삼십 분을 보냅니다. 보호자가 함께 있어도 됩니다.','<p>노래와 손놀이로 삼십 분을 보냅니다. 보호자가 함께 있어도 됩니다.</p>',0),
 ('school-2','유치부','성경 이야기를 듣고 그날의 장면을 직접 만들어 봅니다.','<p>성경 이야기를 듣고 그날의 장면을 직접 만들어 봅니다.</p>',1),
 ('school-3','초등부','짧은 예배 뒤에 여섯 명씩 모여 이야기를 나눕니다.','<p>짧은 예배 뒤에 여섯 명씩 모여 이야기를 나눕니다.</p>',2),
 ('school-4','중고등부','묻고 답하는 시간이 설교보다 깁니다. 마치면 같이 점심을 먹습니다.','<p>묻고 답하는 시간이 설교보다 깁니다. 마치면 같이 점심을 먹습니다.</p>',3),
 ('school-5','청년부','저녁 예배를 함께 준비하고, 금요일에는 식탁에 모입니다.','<p>저녁 예배를 함께 준비하고, 금요일에는 식탁에 모입니다.</p>',4))
INSERT INTO posts(board,slug,title,excerpt,body,display_order,status,published,created_at,updated_at) SELECT 'school',slug,title,excerpt,body,position,'published',1,unixepoch()*1000,unixepoch()*1000 FROM v WHERE NOT EXISTS(SELECT 1 FROM users);
WITH v(slug,field_id,value_text) AS (VALUES
 ('school-1','school-age','0–4세'),
 ('school-1','school-time','일요일 11:30'),
 ('school-1','school-place','2층 유아실'),
 ('school-1','school-teacher','한가람 전도사'),
 ('school-2','school-age','5–7세'),
 ('school-2','school-time','일요일 11:30'),
 ('school-2','school-place','2층 조개 교실'),
 ('school-2','school-teacher','한가람 전도사'),
 ('school-3','school-age','8–13세'),
 ('school-3','school-time','일요일 11:30'),
 ('school-3','school-place','2층 파도 교실'),
 ('school-3','school-teacher','한가람 전도사'),
 ('school-4','school-age','14–19세'),
 ('school-4','school-time','일요일 09:30'),
 ('school-4','school-place','2층 등대 교실'),
 ('school-4','school-teacher','민지후 전도사'),
 ('school-5','school-age','20세부터'),
 ('school-5','school-time','일요일 19:00'),
 ('school-5','school-place','3층 예배실'),
 ('school-5','school-teacher','민지후 전도사'))
INSERT INTO post_field_values(post_id,field_id,value_text,updated_at) SELECT p.id,v.field_id,v.value_text,unixepoch()*1000 FROM v JOIN posts p ON p.board='school' AND p.slug=v.slug WHERE NOT EXISTS(SELECT 1 FROM users);
INSERT INTO boards(slug,name,description,default_sort,categories_enabled,created_at,updated_at) VALUES('serve','봉사','제목은 봉사 이름, 요약은 하는 일입니다.','display_asc',0,unixepoch()*1000,unixepoch()*1000);
INSERT INTO board_fields(id,board_slug,field_key,field_label,field_type,required,options_json,description,placeholder,sort_order,created_at,updated_at) VALUES
 ('serve-when','serve','when','언제','text',1,'[]','','매주 토요일',0,unixepoch()*1000,unixepoch()*1000);
WITH v(slug,title,excerpt,body,position) AS (VALUES
 ('serve-1','바닷가 청소','민락동 바닷가에서 한 시간 동안 쓰레기를 줍습니다. 집게와 봉투는 교회가 준비합니다.','<p>민락동 바닷가에서 한 시간 동안 쓰레기를 줍습니다. 집게와 봉투는 교회가 준비합니다.</p>',0),
 ('serve-2','어르신 도시락','반찬 네 가지를 만들어 혼자 사시는 어르신 스물다섯 분께 전합니다.','<p>반찬 네 가지를 만들어 혼자 사시는 어르신 스물다섯 분께 전합니다.</p>',1),
 ('serve-3','공부방 선생님','동네 초등학생의 숙제를 함께 봅니다. 한 학기 동안 꾸준히 오실 분을 찾습니다.','<p>동네 초등학생의 숙제를 함께 봅니다. 한 학기 동안 꾸준히 오실 분을 찾습니다.</p>',2),
 ('serve-4','예배 돕기','주차 안내, 자막, 음향, 꽃꽂이 가운데 할 수 있는 일을 한 달에 한 번 맡습니다.','<p>주차 안내, 자막, 음향, 꽃꽂이 가운데 할 수 있는 일을 한 달에 한 번 맡습니다.</p>',3))
INSERT INTO posts(board,slug,title,excerpt,body,display_order,status,published,created_at,updated_at) SELECT 'serve',slug,title,excerpt,body,position,'published',1,unixepoch()*1000,unixepoch()*1000 FROM v WHERE NOT EXISTS(SELECT 1 FROM users);
WITH v(slug,field_id,value_text) AS (VALUES
 ('serve-1','serve-when','매주 토요일 10:00'),
 ('serve-2','serve-when','매달 둘째 주 목요일'),
 ('serve-3','serve-when','화요일과 목요일 16:00'),
 ('serve-4','serve-when','일요일'))
INSERT INTO post_field_values(post_id,field_id,value_text,updated_at) SELECT p.id,v.field_id,v.value_text,unixepoch()*1000 FROM v JOIN posts p ON p.board='serve' AND p.slug=v.slug WHERE NOT EXISTS(SELECT 1 FROM users);
INSERT INTO boards(slug,name,description,default_sort,categories_enabled,created_at,updated_at) VALUES('bulletins','주보','본문에 예배 순서와 알림을 적습니다. 새로 올린 주보가 맨 위에 표시됩니다.','display_asc',0,unixepoch()*1000,unixepoch()*1000);
INSERT INTO board_fields(id,board_slug,field_key,field_label,field_type,required,options_json,description,placeholder,sort_order,created_at,updated_at) VALUES
 ('bulletins-date','bulletins','date','날짜','text',1,'[]','','2026.12.27',0,unixepoch()*1000,unixepoch()*1000);
WITH v(slug,title,excerpt,body,position) AS (VALUES
 ('bulletins-1','한 해를 마치는 주일','새해 해돋이 예배와 겨울 음악회를 알립니다.','<h2>예배 순서</h2><ul><li>찬양: 찬양팀</li><li>기도: 노은채 권사</li><li>성경: 출애굽기 14장 10–22절</li><li>말씀: 물 앞에 선 사람들, 서이안 목사</li><li>축복과 인사</li></ul><h2>알립니다</h2><ol><li>1월 1일 오전 7시, 광안리 바닷가에서 해돋이 예배를 드립니다.</li><li>1월 16일 저녁 7시, 겨울 바다 음악회를 엽니다.</li><li>기부금 영수증은 1월 10일부터 2층 사무실에서 받으실 수 있습니다.</li><li>오늘 예배 뒤에 1층에서 떡국 재료를 함께 다듬습니다.</li></ol>',0),
 ('bulletins-2','성탄을 기다리는 주일','성탄절 예배와 겨울 옷 나눔을 알립니다.','<h2>예배 순서</h2><ul><li>찬양: 찬양팀과 교회학교</li><li>기도: 배도윤 집사</li><li>성경: 요한복음 21장 1–14절</li><li>말씀: 숯불과 아침밥, 서이안 목사</li><li>축복과 인사</li></ul><h2>알립니다</h2><ol><li>12월 25일 오전 11시, 온 가족이 함께 성탄절 예배를 드립니다.</li><li>교회학교 아이들이 준비한 연극이 예배 가운데 있습니다.</li><li>겨울 옷 나눔에 쓸 외투와 목도리를 2층 사무실에서 받습니다.</li></ol>',1),
 ('bulletins-3','대림절 셋째 주일','교회학교 겨울 캠프 신청을 알립니다.','<h2>예배 순서</h2><ul><li>찬양: 찬양팀</li><li>기도: 문해성 찬양 인도자</li><li>성경: 마가복음 4장 35–41절</li><li>말씀: 배 안에서 잠든 분, 민지후 전도사</li><li>축복과 인사</li></ul><h2>알립니다</h2><ol><li>교회학교 겨울 캠프 신청을 시작합니다. 담당 교사에게 말씀해 주세요.</li><li>이번 주 목요일에 어르신 도시락을 만듭니다. 오전 9시까지 1층으로 오세요.</li></ol>',2),
 ('bulletins-4','대림절 둘째 주일','찬양팀이 함께할 분을 찾습니다.','<h2>예배 순서</h2><ul><li>찬양: 찬양팀</li><li>기도: 노은채 권사</li><li>성경: 여호수아 3장 7–17절</li><li>말씀: 발을 담근 순간, 서이안 목사</li><li>축복과 인사</li></ul><h2>알립니다</h2><ol><li>찬양팀에서 베이스와 건반을 함께할 분을 찾습니다. 목요일 연습에 와 보세요.</li><li>이번 주 토요일 바닷가 청소는 비가 오면 쉽니다.</li></ol>',3))
INSERT INTO posts(board,slug,title,excerpt,body,display_order,status,published,created_at,updated_at) SELECT 'bulletins',slug,title,excerpt,body,position,'published',1,unixepoch()*1000,unixepoch()*1000 FROM v WHERE NOT EXISTS(SELECT 1 FROM users);
WITH v(slug,field_id,value_text) AS (VALUES
 ('bulletins-1','bulletins-date','2026.12.27'),
 ('bulletins-2','bulletins-date','2026.12.20'),
 ('bulletins-3','bulletins-date','2026.12.13'),
 ('bulletins-4','bulletins-date','2026.12.06'))
INSERT INTO post_field_values(post_id,field_id,value_text,updated_at) SELECT p.id,v.field_id,v.value_text,unixepoch()*1000 FROM v JOIN posts p ON p.board='bulletins' AND p.slug=v.slug WHERE NOT EXISTS(SELECT 1 FROM users);
INSERT INTO boards(slug,name,description,default_sort,categories_enabled,created_at,updated_at) VALUES('giving','헌금 안내','비율을 비워 두면 헌금 방법으로, 비율을 적으면 쓰이는 곳으로 표시됩니다.','display_asc',0,unixepoch()*1000,unixepoch()*1000);
INSERT INTO board_fields(id,board_slug,field_key,field_label,field_type,required,options_json,description,placeholder,sort_order,created_at,updated_at) VALUES
 ('giving-share','giving','share','쓰이는 비율(%)','text',0,'[]','헌금이 쓰이는 곳이면 숫자만 적습니다.','40',0,unixepoch()*1000,unixepoch()*1000);
WITH v(slug,title,excerpt,body,position) AS (VALUES
 ('giving-1','계좌로 보내기','조립은행 000-0000-000000
예금주 조립바다교회
이름 뒤에 헌금 종류를 적어 주세요. 홍길동감사','<p>조립은행 000-0000-000000</p><p>예금주 조립바다교회</p><p>이름 뒤에 헌금 종류를 적어 주세요. 홍길동감사</p>',0),
 ('giving-2','예배 시간에 드리기','예배실 입구에 봉투와 헌금함이 있습니다. 예배 중에 헌금 바구니를 돌리지 않습니다.','<p>예배실 입구에 봉투와 헌금함이 있습니다. 예배 중에 헌금 바구니를 돌리지 않습니다.</p>',1),
 ('giving-3','기부금 영수증','해마다 1월 10일부터 2층 사무실에서 드립니다. 전화로 신청하시면 국세청 연말정산 간소화 서비스에도 올려 드립니다.','<p>해마다 1월 10일부터 2층 사무실에서 드립니다. 전화로 신청하시면 국세청 연말정산 간소화 서비스에도 올려 드립니다.</p>',2),
 ('giving-4','예배와 교육','예배 준비와 교회학교, 소모임에 씁니다.','<p>예배 준비와 교회학교, 소모임에 씁니다.</p>',3),
 ('giving-5','함께 일하는 사람들','목사와 전도사, 직원의 사례비입니다.','<p>목사와 전도사, 직원의 사례비입니다.</p>',4),
 ('giving-6','공간','월세와 전기, 수도, 수리 비용입니다.','<p>월세와 전기, 수도, 수리 비용입니다.</p>',5),
 ('giving-7','이웃','어르신 도시락과 공부방, 긴급 생활비 지원에 씁니다.','<p>어르신 도시락과 공부방, 긴급 생활비 지원에 씁니다.</p>',6))
INSERT INTO posts(board,slug,title,excerpt,body,display_order,status,published,created_at,updated_at) SELECT 'giving',slug,title,excerpt,body,position,'published',1,unixepoch()*1000,unixepoch()*1000 FROM v WHERE NOT EXISTS(SELECT 1 FROM users);
WITH v(slug,field_id,value_text) AS (VALUES
 ('giving-4','giving-share','35'),
 ('giving-5','giving-share','35'),
 ('giving-6','giving-share','20'),
 ('giving-7','giving-share','10'))
INSERT INTO post_field_values(post_id,field_id,value_text,updated_at) SELECT p.id,v.field_id,v.value_text,unixepoch()*1000 FROM v JOIN posts p ON p.board='giving' AND p.slug=v.slug WHERE NOT EXISTS(SELECT 1 FROM users);
INSERT INTO boards(slug,name,description,default_sort,categories_enabled,created_at,updated_at) VALUES('gallery','사진첩','대표 사진과 날짜를 넣고 본문에 사진과 이야기를 더하세요.','display_asc',0,unixepoch()*1000,unixepoch()*1000);
INSERT INTO board_fields(id,board_slug,field_key,field_label,field_type,required,options_json,description,placeholder,sort_order,created_at,updated_at) VALUES
 ('gallery-date','gallery','date','날짜','text',1,'[]','','',0,unixepoch()*1000,unixepoch()*1000),
 ('gallery-sample','gallery','sample','기본 사진','select',0,'["사용","사용 안 함"]','대표 이미지가 없을 때 기본 글에만 적용됩니다.','',1,unixepoch()*1000,unixepoch()*1000);
WITH v(slug,title,excerpt,body,position) AS (VALUES
 ('gallery-1','성탄 예배를 준비하며','예배 한 시간 전, 빈 의자 사이로 반주 소리가 울렸습니다. 아이들이 부를 찬송을 한 음 낮춰 다시 맞춰 보았습니다.','<p>예배 한 시간 전, 빈 의자 사이로 반주 소리가 울렸습니다. 아이들이 부를 찬송을 한 음 낮춰 다시 맞춰 보았습니다.</p>',0),
 ('gallery-2','토요일 찬양 연습','기타를 배운 지 석 달 된 청년이 반주를 맡았습니다. 마지막 곡은 악보를 내려놓고 다 같이 불렀습니다.','<p>기타를 배운 지 석 달 된 청년이 반주를 맡았습니다. 마지막 곡은 악보를 내려놓고 다 같이 불렀습니다.</p>',1),
 ('gallery-3','가을 바닷가 나들이','청년부가 함께 바다에 다녀왔습니다. 모래 위에 둘러앉아 가져온 도시락을 나눠 먹었습니다.','<p>청년부가 함께 바다에 다녀왔습니다. 모래 위에 둘러앉아 가져온 도시락을 나눠 먹었습니다.</p>',2))
INSERT INTO posts(board,slug,title,excerpt,body,display_order,status,published,created_at,updated_at) SELECT 'gallery',slug,title,excerpt,body,position,'published',1,unixepoch()*1000,unixepoch()*1000 FROM v WHERE NOT EXISTS(SELECT 1 FROM users);
WITH v(slug,field_id,value_text) AS (VALUES
 ('gallery-1','gallery-date','2026.12.24'),
 ('gallery-1','gallery-sample','사용'),
 ('gallery-2','gallery-date','2026.11.14'),
 ('gallery-2','gallery-sample','사용'),
 ('gallery-3','gallery-date','2026.10.17'),
 ('gallery-3','gallery-sample','사용'))
INSERT INTO post_field_values(post_id,field_id,value_text,updated_at) SELECT p.id,v.field_id,v.value_text,unixepoch()*1000 FROM v JOIN posts p ON p.board='gallery' AND p.slug=v.slug WHERE NOT EXISTS(SELECT 1 FROM users);
