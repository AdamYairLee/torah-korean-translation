(() => {
  const supported = ['en', 'ko', 'he'];
  const urlParams = new URLSearchParams(location.search);
  const urlLang = urlParams.get('lang');
  const saveLanguage = value => {
    try { localStorage.setItem('shepherdLanguage', value); }
    catch (error) { console.warn('Could not save the language setting:', error); }
  };
  let savedLang = null;
  try { savedLang = localStorage.getItem('shepherdLanguage'); }
  catch (error) { console.warn('Could not read the language setting:', error); }
  const pwaLaunch = urlParams.get('pwa') === '1';
  // On the web the arcade language only sets initial focus in the picker.
  const linkLanguage = supported.includes(urlLang) ? urlLang : null;
  const installedLanguage = supported.includes(savedLang) ? savedLang : null;
  // A quit is a one-time return in this history entry. Never use the
  // mere presence of a saved language to skip a fresh arcade launch.
  function takeMenuLanguage(){
    try {
      const state=history.state;
      if(supported.includes(state?.flockMenu)){
        const {flockMenu,...rest}=state;
        history.replaceState(rest,'');
        return flockMenu;
      }
    } catch {}
    try {
      const saved=sessionStorage.getItem('flockMenu');
      if(saved){
        sessionStorage.removeItem('flockMenu');
        if(supported.includes(saved)&&performance.getEntriesByType('navigation')[0]?.type==='reload')return saved;
      }
    } catch {}
    return null;
  }
  let lang = takeMenuLanguage() || (pwaLaunch ? (linkLanguage || installedLanguage) : null);

  const he = {
    '효과음 출처':'מקורות הצלילים',
    "샬롬, 다비드!":"שלום, דוד!",
    "존중 할인 10%":"הנחת כבוד של 10%",
    "남문 상점 · 존중 할인 10%":"חנות שער הדרום · הנחת כבוד של 10%",
    "양 구매 · 90셰켈 · 존중 할인 10%":"קניית כבשה · 90 שקלים · הנחת כבוד של 10%",
    "양 한 마리는 90셰켈입니다. 셰켈이 부족합니다.":"מחיר כבשה אחת הוא 90 שקלים. אין לך מספיק שקלים.",
    "남문 상점에서 기존 돌팔매를 Y자형으로 교체하면 조준할 때 예상 궤적이 보입니다.":"החלפת הקלע ברוגטקה בחנות שער הדרום מציגה את מסלול האבן בזמן הכוונה.",
    "뱀":"נחש",
    "전갈":"עקרב",
    "좌클릭":"לחיצה שמאלית",
    "횃불 휘두르기":"הנפת לפיד",
    "Space 달리기 · 좌클릭 횃불 휘두르기":"החזיקו רווח לריצה · לחצו על לחצן העכבר השמאלי להנפת הלפיד",
    "달리기 길게 누르기 · 횃불 버튼으로 공격":"החזיקו את כפתור הריצה · הקישו על הלפיד כדי לתקוף",
    "F 출입·조사·밧줄 잡기 · W 오르기 · S 내려가기 · Space 달리기 · 좌클릭 횃불 휘두르기":"לחצו על F למעבר, לבדיקה או לאחיזה בחבל. טפסו עם W ורדו עם S. החזיקו את מקש הרווח לריצה ולחצו על לחצן העכבר השמאלי להנפת הלפיד",
    "동작 버튼으로 출입·조사·밧줄 잡기. 조이스틱 위아래로 등반하세요. 달리기를 누른 채 횃불 버튼으로 공격할 수 있습니다.":"הקישו על כפתור הפעולה למעבר, לבדיקה או לאחיזה בחבל. הזיזו את הג׳ויסטיק מעלה או מטה לטיפוס. אפשר להחזיק את כפתור הריצה ולהקיש על הלפיד כדי לתקוף תוך כדי ריצה.",
    "앞쪽에서 뱀의 소리가 들립니다":"נשמע קול לחישה של נחש מלפנים",
    "앞쪽에서 전갈의 소리가 들립니다":"נשמע קול רשרוש של עקרב מלפנים",
    "뒤쪽에서 뱀의 소리가 들립니다":"נשמע קול לחישה של נחש מאחוריך",
    "뒤쪽에서 전갈의 소리가 들립니다":"נשמע קול רשרוש של עקרב מאחוריך",

    "조사하기":"בדיקה",
    "건너편에서 수상한 소리가 들립니다":"רעש חשוד נשמע מהעבר השני",
    "토기가 비어 있습니다.":"הכד ריק.",
    "셰켈을 더 소지할 수 없습니다.":"אי אפשר לשאת עוד שקלים.",
    "다비드":"דוד",
    "강도":"שודד",
    "강도가 달아났습니다. 존중 +5":"השודד ברח. כבוד +5",
    "+1 셰켈":"‎+1 שקל",
    "+2 셰켈":"‎+2 שקלים",
    "+5 셰켈":"‎+5 שקלים",
    "+10 셰켈":"‎+10 שקלים",
    "어이쿠!":"אוי!",
    "벤치에 앉기":"ישיבה על הספסל",
    "가축 상점": "חנות בעלי חיים",
    "베이트 엘": "בית אל",
    "쉴로": "שילה",
    "슉헴": "שכם",
    "그리짐산": "הר גריזים",
    "에발산": "הר עיבל",
    "길보아산": "הר הגלבוע",
    "예호슈아의 제단": "מזבח יהושע",
    "야아코브의 돌베개": "אבן מראשות יעקב",
    "하로드 샘": "מעיין חרוד",
    "하로드 골짜기": "עמק חרוד",
    "베이트 쉐안": "בית שאן",
    "예릭호": "יריחו",
    "모션 블러 (PC)": "טשטוש תנועה במחשב",
    "갈릴리 호수": "הכנרת",
    "키네레트(갈릴리) 호수": "הכנרת",
    "그슈르 성": "עיר גשור",
    "티베리야": "טבריה",
    "이요브의 샘물": "עין איוב",
    "야르덴 강 상류": "הירדן העליון",
    "아르벨 산": "הר ארבל",
    "골란고원": "רמת הגולן",
    "카쯔린": "קצרין",
    "갈릴리 산지": "הרי הגליל",
    "수영하기": "שחייה",
    "잠수하기": "צלילה",
    "수면으로": "עלייה לפני המים",
    "쇼므론 산지": "הרי השומרון",
    "가축 보호소": "מכלאה לשמירת בעלי חיים",
    "동물 찾기 · 무료": "איסוף בעלי חיים · חינם",
    "동물 맡기기 · 50셰켈": "השארת בעלי חיים · 50 שקלים",
    "맡긴 보호소에서 동물을 찾아주세요.": "יש לאסוף את בעלי החיים במכלאה שבה השארת אותם.",
    "보호소에서 동물을 찾았습니다.": "אספת את בעלי החיים מהמכלאה.",
    "동물을 맡겼습니다. 이 보호소에서 무료로 찾을 수 있습니다.": "בעלי החיים בהשגחה. אפשר לאסוף אותם כאן בחינם.",
    "쇼므론에 새 야영지가 정해졌습니다.": "נקבע מחנה חדש בשומרון.",
    "드래그로 이동 · 휠로 확대 및 축소": "גרירה להזזה · גלגלת לשינוי קנה המידה",
    "드래그로 이동": "גרירה להזזה",

    "남문 가축 상점에서 양을 사거나 맡기고 낙타를 살 수 있습니다. 동물 곁에서 탑승 버튼을 누르세요.": "בחנות בעלי החיים ליד שער הדרום אפשר לקנות כבשים וגמל ולהפקיד את העדר. לרכיבה יש ללחוץ על הכפתור ליד בעל החיים.",
    "가축 상점 · 양과 낙타 구매 · 타기와 내리기": "חנות בעלי חיים · קניית כבשים וגמל · רכיבה וירידה",
    "낙타 구매 · 500셰켈": "קניית גמל · 500 שקלים",
    "낙타 구매 · 450셰켈 · 존중 할인 10%": "קניית גמל · 450 שקלים · הנחת כבוד של 10%",
    "낙타 찾기 · 무료": "לקיחת הגמל · ללא תשלום",
    "낙타 타기": "רכיבה על הגמל",
    "낙타에서 내리기": "ירידה מהגמל",
    "낙타를 남문 가축 상점에 맡겼습니다. 무료로 다시 찾을 수 있습니다.": "הגמל חזר לחנות בעלי החיים בשער הדרום. אפשר לקחת אותו שוב ללא תשלום.",
    "성 근처에서 내리면 낙타를 가축 상점에 맡깁니다. 성에서 멀리 내리면 낙타가 따라옵니다.": "אם תרדו מהגמל ליד ירושלים הוא יחזור לחנות בעלי החיים. הרחק מהעיר הוא ילך אחריכם.",
    "낙타가 따라옵니다. 곁에서 다시 탈 수 있습니다.": "הגמל הולך אחריכם. התקרבו אליו כדי לרכוב שוב.",
    "낙타를 구입했습니다. 낙타 곁에서 타세요.": "קניתם גמל. התקרבו אליו כדי לרכוב.",
    "낙타를 찾았습니다. 타지 않으면 자동으로 맡겨집니다.": "הגמל מחכה לכם. אם תתרחקו בלי לרכוב עליו הוא יחזור לחנות.",
    "낙타를 살 셰켈이 부족합니다.": "אין מספיק שקלים לקניית גמל.",
    "상점 앞의 넓은 곳으로 이동해 주세요.": "עברו לשטח הפתוח מול החנות.",
    "양 떼": "צאן",
    "아자젤 산": "הר עזאזל",
    "엔 게디": "עין גדי",
    "다비드 폭포": "מפל דוד",
    "다비드의 동굴": "מערת דוד",
    "마짜다": "מצדה",
    "예루샬라임": "ירושלים",
    "전체 맵": "מפה מלאה",
    "내 위치": "המיקום שלי",
    "우물": "באר",
    "목적지 핀": "סימון יעד",
    "아자젤 산길": "שביל להר עזאזל",
    "우클릭으로 핀 설정 · 어디서든 다시 우클릭하면 해제": "לחיצה ימנית לסימון · לחיצה ימנית בכל מקום להסרה",
    "지도를 탭하여 핀 설정 · 다시 탭하여 해제": "נגיעה לסימון · נגיעה נוספת להסרה",
    "양 떼 찾기 · 무료": "איסוף הצאן · חינם",
    "양 떼 모두 맡기기 · 150셰켈": "הפקדת כל הצאן · 150 שקלים",
    "맡긴 양은 물을 마시며 안전하게 기다립니다.": "הצאן יישמר כאן בבטחה ויקבל מים עד שתחזור לאסוף אותו.",
    "남문 가축 상점에서 양 떼를 돌보고 있습니다.": "הצאן שלך בהשגחה בחנות בעלי החיים ליד השער הדרומי.",
    "양 떼를 찾았습니다.": "הצאן חזר אליך.",
    "야간 경비를 마친 뒤 맡길 수 있습니다.": "אפשר להפקיד את הצאן בתום שמירת הלילה.",
    "유대 광야":"מדבר יהודה",
    "야르덴 강":"נהר הירדן",
    "사해":"ים המלח",
    "유영하기":"לצוף",
    "유영 끝내기":"לחזור לעמידה",
    "사해 근처에서는 양들이 더 빨리 목말라합니다. 물을 먹여 주세요.":"ליד ים המלח הכבשים צמאות מהר יותר. תנו להן מים.",
    "일어나기":"לקום",
    "벤치에 앉기 · 일어나기":"ישיבה על ספסל וקימה",
    "벤치 바로 옆에서 앉기 버튼을 탭하세요. 앉은 뒤 같은 버튼으로 일어납니다.":"ליד ספסל לחצו כדי לשבת. לחצו שוב כדי לקום.",
    "몽둥이와 돌팔매는 각각 5칸을 채우면 다음 공격이 필살기가 됩니다.":"לשבט ולקלע יש מדי כוח נפרדים. אחרי מילוי כל חמשת הפסים תופעל התקפה מיוחדת במכה הבאה.",
    "양이 지쳤습니다":"הכבשה התעייפה",
    "찌노르 들어가기":"כניסה לצינור",
    "찌노르 · 예루샬라임의 비밀 통로":"הצינור · המעבר הסודי של ירושלים",
    "샘으로 나가기":"יציאה למעיין",
    "성 안으로 나가기":"יציאה אל העיר",
    "밧줄 잡기 · 오르기":"אחיזה בחבל לעלייה",
    "밧줄 잡기 · 내려가기":"אחיזה בחבל לירידה",
    "기혼 샘 입구":"כניסה ממעיין הגיחון",
    "암석 통로":"מעבר בסלע",
    "숨겨진 물 저장실":"בור המים הנסתר",
    "수직 갱도":"פיר אנכי",
    "경사 통로":"מנהרה משופעת",
    "성 안쪽 출구":"היציאה בתוך העיר",
    "조이스틱 위로 오르기 · 아래로 내려가기":"הזיזו את הבקר למעלה כדי לעלות או למטה כדי לרדת",
    "W 오르기 · S 내려가기":"עלייה W · ירידה S",
    "일부 양만 탈 수 있습니다. 90초 타면 60초 동안 쉽니다.":"אפשר לרכוב רק על חלק מהכבשים. אחרי 90 שניות רכיבה הכבשה זקוקה למנוחה של 60 שניות.",
    "남문 시장의 적갈색과 청록색 표식을 따라 지붕 사이를 달려서 점프하세요.":"עקבו אחר סימני החמרה והטורקיז מהשוק בשער הדרומי. רוצו וקפצו בין הגגות.",
    "기혼 샘 서쪽 바위 틈과 성 동쪽 골목이 찌노르로 연결됩니다.":"הצינור מחבר בין הפתח בסלע ממערב למעיין הגיחון ובין הסמטאות המזרחיות בעיר.",

    "한 손으로 이동하면서 다른 손으로 점프하거나 돌을 주우세요.":"אפשר לנוע ביד אחת ולקפוץ או לאסוף אבנים ביד השנייה.",
    "달리기는 길게 누르세요. 돌팔매는 누른 채 밀어 조준하고 놓으면 발사됩니다.":"החזיקו כדי לרוץ. לכיוון גררו את כפתור הקלע ושחררו כדי לירות.",
    "화면을 밀어 둘러보세요. 하프 연주 중에는 탭하면 연주가 끝납니다.":"גררו כדי להביט מסביב. הקשה בזמן הנגינה תפסיק אותה.",
    "양이나 상점에 다가가면 탑승, 내리기 또는 구매 버튼이 나타납니다.":"ליד הצאן או החנות יופיע כפתור לרכיבה, לירידה או לקנייה.",
    "물품을 탭하면 바로 사용합니다.":"הקישו על פריט כדי להשתמש בו מיד.",
    "왼쪽 조이스틱을 밀어 방향과 속도를 조절하세요.":"הזיזו את הבקר השמאלי כדי לשלוט בכיוון ובמהירות.",
    "조이스틱 감도":"רגישות בקר התנועה",
    "낮추면 조금만 밀었을 때 더 천천히 걷습니다.":"ברגישות נמוכה דחיפה קלה תוביל להליכה איטית יותר.",
    "연주 중 마우스를 움직이면 다비드를 둘러봅니다. 클릭하면 연주가 끝납니다.":"בזמן הנגינה הזיזו את העכבר כדי להביט בדוד מכל כיוון. לחיצה תפסיק את הנגינה.",


    '낙타 위에서는 몽둥이 대신 지팡이를 휘두릅니다. 두 돌팔매도 사용할 수 있습니다.':'ברכיבה על גמל משתמשים במשענת במקום בשבט. אפשר להשתמש גם בשני סוגי הקלע.',
    '지팡이 사용':'שימוש במשענת',
    '지팡이로 양들을 재촉했습니다.':'זירזת את הצאן בעזרת המשענת.',
    '지팡이로 상대를 밀쳐냈습니다.':'הדפת את היריב בעזרת המשענת.',
    '돌이 없어 지팡이로 자동 전환했습니다.':'נגמרו האבנים. עברת למשענת.',
    '지팡이':'מִשְׁעֶנֶת',
    '몽둥이':'שֵׁבֶט',
    '몽둥이 사용':'שימוש בשבט',
    '몽둥이를 들었습니다.':'הרמת את השבט.',
    '몽둥이로 양들을 재촉했습니다.':'זירזת את הצאן בעזרת השבט.',
    '몽둥이로 상대를 밀쳐냈습니다.':'הדפת את היריב בעזרת השבט.',
    '돌이 없어 몽둥이로 자동 전환했습니다.':'נגמרו האבנים. עברת לשבט.',
    '길게 눌러 준비 · 놓으면 발사':'לחיצה ארוכה להכנה ושחרור לירי',
    '지팡이는 평소 오른손에 듭니다. Q 또는 E로 몽둥이를 고른 후 좌클릭으로 휘두르세요.':'דוד אוחז במשענת ביד ימין. בחרו בשבט באמצעות Q או E ולחצו על הלחצן השמאלי כדי להניף אותו.',
    '남문 상점에서 30셰켈로 기존 돌팔매를 Y자형으로 교체하면 조준할 때 예상 궤적이 보입니다.':'בחנות בשער הדרומי אפשר להחליף את הקלע ברוגטקה תמורת 30 שקלים. בזמן הכיוון יוצג מסלול האבן הצפוי.',
    'Y자형 나무 돌팔매':'רוגטקה מעץ',
    '기존 돌팔매 교체 · 예상 궤적 표시':'מחליפה את הקלע ומציגה את מסלול האבן',
    '이미 교체했습니다.':'כבר החלפת את הקלע.',
    '회전식 돌팔매로 교체했습니다.':'הקלע הסיבובי צויד.',
    '무료 교체':'החלפה בחינם',
    '↑ ↓ 선택 · Enter 무료 교체 · Esc 닫기':'בחירה ↑ ↓ · החלפה בחינם Enter · חזרה Esc',
    'Y형을 구매하면 남문 상점에서 두 돌팔매를 무료로 바꿀 수 있습니다.':'לאחר קניית הרוגטקה אפשר להחליף בינה לבין הקלע בחינם בחנות שער הדרום.',
    '동쪽 다리 옆 옷 공방 · F 입장 및 대화 · 화살표로 선택 · Enter 구매 또는 착용 · Esc 뒤로':'בית האריגה ליד הגשר המזרחי · F לכניסה ולשיחה · חצים לבחירה · Enter לקנייה או ללבישה · Esc לחזרה',
    '동쪽 다리 옆 옷 공방에서 입장과 대화 버튼을 누르세요. 밀어서 옷을 고르고 구매나 무료 착용을 누르세요.':'ליד הגשר המזרחי לחצו על כניסה לבית האריגה ועל שיחה עם הסוחר. החליקו כדי לבחור בגד ולחצו לקנייה או ללבישה בחינם.',
    '구매한 두 방식 간 무료 교체':'אפשר להחליף בין שני הסוגים ללא תשלום',
    '교체 완료':'הוחלף',
    'Y자형 나무 돌팔매로 교체했습니다.':'הקלע הוחלף ברוגטקה מעץ.',

    "네 발에서 네 신을 벗어라. 네가 서 있는 곳은 거룩한 땅이기 때문이다.": "שַׁל נְעָלֶיךָ מֵעַל רַגְלֶיךָ כִּי הַמָּקוֹם אֲשֶׁר אַתָּה עוֹמֵד עָלָיו אַדְמַת קֹדֶשׁ הוּא׃",
    "슈모트(출애굽기) 3장 5절": "שמות ג׳, ה׳",
    "어딜 감히 들어가려 하느냐!": "איך אתה מעז להיכנס לכאן!",
    "다비드 왕가의 궁전": "ארמון בית דוד",

    "실완 동굴":"מערות סילוואן",
    "장비와 물품 왼쪽 전환":"מעבר שמאלה בין ציוד וחפצים","장비와 물품 오른쪽 전환":"מעבר ימינה בין ציוד וחפצים",
    '쇼므론':'שומרון','키네레트':'כנרת','베이트 렉헴':'בית לחם',
    '다비드의 도시':'עיר דוד','올리브산':'הר הזיתים','서쪽 언덕':'הגבעה המערבית',
    '히놈 골짜기':'גיא בן הינום','티로포이온 골짜기':'גיא הטירופיאון',
    "남문 상점":"שוק השער הדרומי",
    "물주머니":"נאד מים",
    "양 치료용품":"ערכת טיפול לכבשים",
    "비상 식량":"מזון לשעת חירום",
    "양 떼 수분 +40":"רמת המים של הצאן ‎+40",
    "가까운 양 한 마리 체력 +50":"בריאות כבשה קרובה ‎+50",
    "다비드 체력 +30":"בריאות דוד ‎+30",
    "셰켈":"שקלים",
    "구매했습니다.":"הרכישה הושלמה.",
    "구매":"קנייה",
    "닫기":"סגירה",
    "셰켈이 부족합니다.":"אין מספיק שקלים.",
    "가방이 가득 찼습니다.":"התיק מלא.",
    "보유한 수량이 없습니다.":"המלאי אזל.",
    "다친 양에게 더 가까이 가세요.":"התקרבו לכבשה פצועה.",
    "이미 가득 차 있습니다.":"כבר מלא.",
    "사용했습니다.":"הפריט נוצל.",
    "장비와 물품 전환":"דפדוף בין ציוד ואספקה",
    "남문 상점 열기":"פתיחת שוק השער הדרומי",
    "양 대기장에 빈자리가 없습니다.":"אין מקום פנוי במכלאה.",
    "상점 열기 · 양 구매 · 양 타기와 내리기": "פתיחת חנות · קניית כבשה · רכיבה וירידה", "양 타기": "רכיבה על כבשה", "양에서 내리기": "ירידה מהכבשה", "필살기": "מכה מיוחדת", "양 떼가 물을 마시고 풀을 먹으며 쉽니다.": "הצאן שותה, אוכל ונח.", "내릴 자리가 없습니다. 조금 더 이동하세요.": "יש לעבור למקום פנוי כדי לרדת.", "필살기 준비 완료": "המכה המיוחדת מוכנה",
    "양 구매 · 100셰켈":"קניית כבשה · 100 שקלים",
    "돌 줍기 · 양 구매":"איסוף אבן · קניית כבשה",
    "양은 최대 30마리까지 살 수 있습니다.":"אפשר לקנות כבשים עד שהעדר מונה 30 כבשים.",
    "Ctrl / 좌클릭":"Ctrl / לחצן שמאלי",
    "물품 사용":"שימוש בפריט",
    "↑ ↓ 선택 · Enter 구매 · Esc 닫기":"בחירה ↑ ↓ · קנייה Enter · סגירה Esc",
    "해가 지기 전에 양 떼를 모아 야영지로 향하세요.":"אספו את הצאן והגיעו למחנה לפני החשכה.",
    "양을 모두 지켰습니다! 야간 보너스 10셰켈":"כל הצאן נשמר! בונוס לילה של 10 שקלים",
    "맹수가 양 떼에 접근합니다!":"טורף מתקרב לצאן!",

    '양떼를 지켜라':'שמור על הצאן','양 떼를 지켜라':'שמור על הצאן','고대 예루샬라임과 유대 광야의 3D 양치기 모험':'הרפתקת רועים תלת־ממדית בירושלים העתיקה ובמדבר יהודה',
    '양 떼를 이끌고 물과 안전한 야영지를 찾으십시오.':'הובל את הצאן ומצא מים ומחנה בטוח.','야생 동물과 성 안의 위험으로부터 양 떼를 지키십시오.':'הגן על הצאן מפני חיות בר ומסכנות בתוך העיר.',
    '메뉴로 돌아가기':'חזרה לתפריט הראשי',
    '게임 소개':'על המשחק','튜토리얼':'הדרכה',
    '새 게임':'משחק חדש','이어하기':'המשך משחק','설정':'הגדרות','토라웹으로 돌아가기':'חזרה לאתר תורה־קוריאנית','캐릭터 선택':'בחירת דמות','현재 다비드 플레이만 활성화되어 있습니다.':'כרגע ניתן לשחק רק כדוד.','다비드':'דוד','청소년 목동 · 회전식 돌팔매':'רועה צעיר · קלע','다비드로 시작':'התחל כדוד',
    '아침':'בוקר','점심':'צהריים','오후':'אחר הצהריים','저녁':'ערב','밤':'לילה','새벽':'לפנות בוקר','양떼의 갈증':'צמא הצאן','체력':'חיים','무기':'נשק','Tab으로 전환':'החלפה באמצעות Tab','예루샬라임':'ירושלים','양을 다음 구유가 있는 야영지까지 보호하십시오.':'הגן על הצאן עד למחנה הבא שבו שוקת.','돌팔매 기술 +2':'מיומנות קלע +2','필살기가 발동되었습니다!':'המהלך המיוחד הופעל!',
    '전체 화면 종료: Esc 또는 F11 · 다른 창으로 전환: Alt+Tab':'יציאה ממסך מלא: Esc או F11 · מעבר חלון: Alt+Tab','게임 화면으로 돌아오면 WASD 또는 화면 클릭으로 시점을 다시 연결할 수 있습니다.':'לאחר החזרה למשחק, השתמש ב־WASD או לחץ על המסך כדי להחזיר את השליטה במצלמה.',
    '돌팔매 연습을 하시겠습니까?':'האם להתאמן בקלע?','야영지의 과녁을 향해 최대 5번 연습합니다.':'אפשר לירות עד חמש יריות אימון לעבר המטרה במחנה.','예':'כן','아니오':'לא','일시정지':'השהיה','계속':'המשך','저장':'שמירה','저장 완료':'השמירה הושלמה','저장 실패':'השמירה נכשלה','메인 화면':'מסך ראשי','마우스 감도':'רגישות העכבר','환경음과 효과음 사용':'הפעלת צלילי סביבה ואפקטים','게임 볼륨':'עוצמת המשחק','확인':'אישור','낮을수록 천천히, 높을수록 빠르게 시야가 움직입니다.':'ערך נמוך מזיז את המצלמה לאט יותר, וערך גבוה מהר יותר.','치트키 입력':'הקלד קוד רמאות','쓰러졌습니다':'נפלת','마지막 저장 지점에서 다시 시작하시겠습니까?':'להתחיל מחדש מנקודת השמירה האחרונה?','다시 시작':'התחל מחדש','저장하지 못했습니다. 브라우저의 사이트 데이터 허용 여부를 확인해 주세요.':'לא ניתן לשמור. יש לוודא שהדפדפן מאפשר נתוני אתר.',
    '기혼 샘':'מעיין הגיחון','쉴로악흐':'השילוח','키드론 골짜기':'נחל קדרון','예루샬라임 주변 광야':'המדבר סביב ירושלים','성전산':'הר הבית','예루샬라임 성내':'בתוך ירושלים','남문':'השער הדרומי','북문':'השער הצפוני','동문':'השער המזרחי','북동문':'השער הצפון־מזרחי','서문':'השער המערבי',
    '기본 시점':'מצלמה רגילה','사람 확대 시점':'מצלמה קרובה','눈 시점':'מבט מגוף ראשון','원거리 시점':'מצלמה רחוקה','좋은 돌':'אבן טובה','거친 돌':'אבן מחוספסת','둥근 돌':'אבן עגולה','큰 돌':'אבן גדולה','회전식 돌팔매':'קלע','늑대':'זאב','여우':'שועל','사자':'אריה','강도':'שודד','적':'אויב',
    '멀리 새로운 목동 야영지가 정해졌습니다.':'מחנה רועים חדש נקבע במרחק.','돌팔매 조준 및 타격 기술이 향상되었습니다.':'מיומנות הכיוון והפגיעה בקלע השתפרה.','돌팔매 연습을 마쳤습니다.':'אימון הקלע הסתיים.','미션 성공!':'המשימה הושלמה!','늑대 한 마리를 물리쳤습니다. +15 셰켈':'הבסת זאב אחד. 15+ שקלים','늑대 떼를 모두 물리쳤습니다. 존중 +10 · +15 셰켈':'הבסת את כל להקת הזאבים. כבוד +10 · 15+ שקלים','회전식 돌팔매를 들었습니다.':'בחרת בקלע.','양 떼 전체를 불러 모았습니다.':'כל הצאן נאסף.','과녁을 향해 돌팔매를 5번 연습하십시오.':'ירה חמש יריות קלע לעבר המטרה.','치트키가 입력되었습니다.':'קוד הרמאות הופעל.','치트키가 해제되었습니다.':'קוד הרמאות בוטל.','잃어버린 양을 찾아주십시오':'מצא את הכבש האבוד.','돌은 최대 25개까지 지닐 수 있습니다.':'אפשר לשאת עד 25 אבנים.','가까운 곳에 적합한 돌이 없습니다.':'אין אבן מתאימה בקרבת מקום.','돌을 줍는 중 오류가 발생했습니다. 다시 시도해 주세요.':'אירעה שגיאה בעת איסוף האבן. נסה שוב.','멀리서 맹수의 기척이 느껴집니다.':'מורגשת נוכחות של חיית טרף במרחק.','성 안에 강도가 나타났습니다.':'שודד הופיע בתוך העיר.','성 밖에 야생 동물이 나타났습니다.':'חיית בר הופיעה מחוץ לעיר.','과녁 명중!':'פגיעה במטרה!','양 떼가 기혼 샘의 물을 마셔 갈증을 해소했습니다.':'הצאן שתה ממעיין הגיחון והרווה את צמאונו.','양 떼가 쉴로악흐의 물을 마셔 갈증을 해소했습니다.':'הצאן שתה ממי השילוח והרווה את צמאונו.','양 떼가 심하게 목말라합니다. 다음 물구유를 서둘러 찾으십시오.':'הצאן צמא מאוד. מהר אל שוקת המים הבאה.','미션 실패!':'המשימה נכשלה!','양 떼가 물을 마시지 못했습니다. 마지막 저장 지점에서 다시 시작하시겠습니까?':'הצאן לא הצליח לשתות. להתחיל מחדש מנקודת השמירה האחרונה?','양젖을 짜고 있습니다.':'חולבים את הכבשים.','맹수에게 패배해 셰켈 5를 빼앗겼습니다.':'הובסת בידי חיית טרף ואיבדת 5 שקלים.','저장되었습니다.':'המשחק נשמר.',
    '이 게임은 데스크탑 환경에 맞게 제작되었습니다.':'המשחק מיועד למחשב שולחני.','더 넓은 화면과 키보드·마우스로 플레이해 주세요.':'יש לשחק במסך רחב באמצעות מקלדת ועכבר.','코드·그래픽·음원·게임 자산의 무단 복제, 재배포 및 상업적 이용을 금합니다.':'אין להעתיק, להפיץ מחדש או לעשות שימוש מסחרי בקוד, בגרפיקה, בצלילים או בנכסי המשחק ללא רשות.',
    'Tab 또는 방향키로 선택 · Enter로 실행':'בחירה באמצעות Tab או מקשי החצים · הפעלה באמצעות Enter','WASD 이동 · 마우스 360° 시점 · V 시점 변경 · Space 뛰기 · Shift 점프 · Z 양 호출 · 우클릭 조준 · 좌클릭 발사 · R 돌 줍기 · Ctrl 물품 사용 · Q 왼쪽 전환 · E 오른쪽 전환 · Enter 치트 콘솔 · Esc 메뉴':'WASD תנועה · עכבר מבט 360° · V החלפת מצלמה · Space ריצה · Shift קפיצה · Z קריאה לצאן · לחצן ימני כיוון · לחצן שמאלי ירי · R איסוף אבן · Ctrl שימוש בפריט · Q מעבר שמאלה · E מעבר ימינה · Enter מסוף קודים · Esc תפריט',
    '언어 선택':'בחירת שפה','언어 변경':'שינוי שפה','영어':'אנגלית','한국어':'קוריאנית','히브리어':'עברית','키 소개':'מקשים ושליטה','설정으로 돌아가기':'חזרה להגדרות','두루마리 형태의 미니맵':'מפת גלילה',
    '설정 메뉴':'תפריט הגדרות','일시정지 메뉴':'תפריט השהיה','돌팔매 연습 선택':'בחירת אימון בקלע',
    '© 2026 Adam / JewishKorean. All rights reserved.':'© 2026 Adam / JewishKorean. כל הזכויות שמורות.',
    'N':'צ',
    '점프 · 벽 쪽으로 이동하면 턱 잡기':'קפיצה · תנועה לעבר קיר לאחיזה בקצה',
    '이동':'תנועה','마우스':'עכבר','360° 시점 조작':'שליטה במבט 360°','시점 변경':'החלפת מצלמה','뛰기':'ריצה','점프':'קפיצה','양 호출':'קריאה לצאן','우클릭':'לחצן ימני','좌클릭':'לחצן שמאלי','조준':'כוונת','발사':'ירי','돌 줍기':'איסוף אבן','무기 전환':'החלפת נשק','치트 콘솔':'מסוף קודים','메뉴':'תפריט',
    '(치트키는 제작자에게 물어보세요)':'(לקבלת קודי רמאות יש לפנות ליוצר המשחק)',
    '다비드로 게임 시작':'התחלת המשחק כדוד','청소년 다비드 캐릭터 선택 완성본':'דמות דוד הצעיר לבחירה',
    '양치기 개가 새벽까지 야영지를 지킵니다. 자유롭게 다녀오세요.':'כלב הרועים ישמור על המחנה עד עלות השחר. אפשר לצאת לסייר.',
    '양치기 개가 야영지에서 양 떼를 지키고 있습니다.':'כלב הרועים שומר על הצאן במחנה.',
    '유대 광야에 새 야영지가 정해졌습니다.':'נקבע מחנה חדש במדבר יהודה.',
    '모든 양을 잃었습니다':'כל הצאן אבד',
    '양 떼를 모두 잃어 셰켈과 존중을 포함한 모든 진행 상황이 초기화되었습니다. 처음부터 다시 시작하십시오.':'כל הצאן אבד. כל ההתקדמות, לרבות השקלים והכבוד, אופסה. יש להתחיל מחדש.',
    '남은 양이 5마리 미만이어서 셰켈 보상 없음':'אין פרס שקלים משום שנותרו פחות מחמש כבשים',
    '다비드의 도시 · 성전산 · 키드론 골짜기 · 올리브산 성문과 골목을 따라 성전산까지 올라갈 수 있습니다.':'עיר דוד · הר הבית · נחל קדרון · הר הזיתים אפשר לעלות אל הר הבית דרך שערי העיר והסמטאות.',
    '양들은 남문 밖 가축 상점 곁의 안전한 대기장에서 기다립니다.':'הצאן ממתין במכלאה הבטוחה ליד חנות בעלי החיים שמחוץ לשער הדרומי.',
    '남문 밖 대기장에서 양 떼와 다시 합류했습니다.':'הצטרפת מחדש לצאן במכלאה שמחוץ לשער הדרומי.',
    '양 한 마리가 위험합니다. 맹수를 빨리 막으십시오.':'כבשה אחת בסכנה. עצור במהירות את חיית הטרף.',
    '양 한 마리는 100셰켈입니다. 셰켈이 부족합니다.':'מחיר כבשה אחת הוא 100 שקלים. אין לך מספיק שקלים.',
    '성 안에서 강도의 기척이 느껴집니다.':'מורגשת נוכחות של שודד בתוך העיר.',
    '새벽이 되었습니다. 양 떼가 야영지에서 다시 이동을 시작합니다.':'השחר עלה. הצאן מתחיל לנוע שוב מן המחנה.',
    '짧고 위험한 와디 길':'דרך הוואדי הקצרה והמסוכנת','길고 안전한 올리브산 능선길':'דרך הרכס הארוכה והבטוחה בהר הזיתים','물이 있는 샘길':'דרך המעיינות',
    '짧은 와디 길: 맹수가 자주 나타나지만 도착 시 존중 보너스를 받습니다.':'דרך הוואדי הקצרה: חיות טרף מופיעות לעיתים קרובות, אך בהגעה מתקבל בונוס כבוד.',
    '올리브산 능선길: 더 멀지만 맹수 출현이 적습니다.':'דרך הרכס בהר הזיתים: ארוכה יותר, אך מופיעות בה פחות חיות טרף.',
    '샘길: 기혼 샘이나 쉴로악흐에서 양 떼의 갈증을 채울 수 있습니다.':'דרך המעיינות: אפשר להשקות את הצאן במעיין הגיחון או בשילוח.',
    '동문 경비병이 다비드를 추격합니다.':'שומר השער המזרחי רודף אחרי דוד.',
    '남문 경비병이 다비드를 추격합니다.':'שומר השער הדרומי רודף אחרי דוד.',
    '경비병 경계':'כוננות השומר',
    '성전 뜰에서 에너지가 회복되었습니다.':'האנרגיה של דוד התחדשה בחצר המקדש.',
    '게임을 시작하지 못했습니다. 잠시 후 다시 시도해 주세요.':'לא ניתן היה להתחיל את המשחק. נסה שוב בעוד רגע.',
    '성 안의 사람을 공격해 경비병이 추격합니다.':'תקפת אדם בתוך העיר, והשומר רודף אחריך.',
    '나를 속이려 하지 마!':'אל תעבוד עלי!',
    '화면 회전 안내':'הנחיה לסיבוב המסך','기기를 가로로 돌려주세요':'סובבו את המכשיר למצב אופקי',
    '게임은 휴대폰과 태블릿에서 가로 화면으로 진행됩니다.':'המשחק פועל בטלפונים ובטאבלטים במצב אופקי.',
    '모바일 게임 조작':'פקדי משחק למכשיר נייד','이동 조이스틱':'בקר תנועה','양떼 부르기':'קריאה לצאן',
    '돌팔매 던지기':'הטלת אבן בקלע','무기 선택':'בחירת נשק','달리기':'ריצה','소리 설정':'הגדרות צליל','게임 종료':'יציאה מהמשחק',
    '종료하기 전에 저장하시겠습니까?':'לשמור את המשחק לפני היציאה?',
    '저장하지 않고 종료하면 마지막 저장 이후의 진행 상황은 사라집니다.':'יציאה ללא שמירה תבטל את ההתקדמות מאז השמירה האחרונה.',
    '저장하고 종료':'שמור וצא','저장하지 않고 종료':'צא ללא שמירה','취소':'ביטול',
    '저장 실패 · 종료하지 않았습니다. 다시 시도해 주세요.':'השמירה נכשלה. המשחק נשאר פתוח. אפשר לנסות שוב.',
    '앱 설치 안내':'התקנת היישום','양 떼를 지켜라 앱 아이콘':'סמל היישום שמור על הצאן',
    '앱으로 설치하시겠습니까?':'להתקין את המשחק כיישום?','홈 화면에서 전체 화면으로 바로 게임을 시작할 수 있습니다.':'אפשר להפעיל את המשחק ישירות ממסך הבית ובמסך מלא.',
    '앱으로 설치':'התקנת היישום','나중에':'אחר כך',
    'iPhone/iPad에서는 공유 버튼을 누른 뒤 ‘홈 화면에 추가’를 선택하십시오.':'ב־iPhone או iPad לחצו על כפתור השיתוף ולאחר מכן בחרו „הוספה למסך הבית”.',
    '브라우저 메뉴에서 ‘앱 설치’ 또는 ‘홈 화면에 추가’를 선택하십시오.':'בתפריט הדפדפן בחרו „התקנת יישום” או „הוספה למסך הבית”.'
  };

  const en = {
    '효과음 출처':'Sound credits',
    "샬롬, 다비드!":"Shalom, David!",
    "존중 할인 10%":"10% respect discount",
    "남문 상점 · 존중 할인 10%":"South Gate shop · 10% respect discount",
    "양 구매 · 90셰켈 · 존중 할인 10%":"Buy sheep · 90 shekels · 10% respect discount",
    "양 한 마리는 90셰켈입니다. 셰켈이 부족합니다.":"One sheep costs 90 shekels. You do not have enough.",
    "남문 상점에서 기존 돌팔매를 Y자형으로 교체하면 조준할 때 예상 궤적이 보입니다.":"Trade your sling for the Y-shaped slingshot at the South Gate shop to see the trajectory while aiming.",
    "뱀":"Snake",
    "전갈":"Scorpion",
    "좌클릭":"Left click",
    "횃불 휘두르기":"Swing torch",
    "Space 달리기 · 좌클릭 횃불 휘두르기":"Space to run · Left click to swing the torch",
    "달리기 길게 누르기 · 횃불 버튼으로 공격":"Hold Run · Tap the torch to attack",
    "F 출입·조사·밧줄 잡기 · W 오르기 · S 내려가기 · Space 달리기 · 좌클릭 횃불 휘두르기":"F to enter, exit, search or grip the rope · W up · S down · Hold Space to run · Left click to swing the torch",
    "동작 버튼으로 출입·조사·밧줄 잡기. 조이스틱 위아래로 등반하세요. 달리기를 누른 채 횃불 버튼으로 공격할 수 있습니다.":"Tap the action button to enter, exit, search or grab the rope. Move the joystick up or down to climb. Hold Run and tap the torch to attack while running.",
    "앞쪽에서 뱀의 소리가 들립니다":"You hear a snake hissing ahead of you.",
    "앞쪽에서 전갈의 소리가 들립니다":"You hear a scorpion scuttling ahead of you.",
    "뒤쪽에서 뱀의 소리가 들립니다":"You hear a snake hissing behind you.",
    "뒤쪽에서 전갈의 소리가 들립니다":"You hear a scorpion scuttling behind you.",

    "조사하기":"Search",
    "건너편에서 수상한 소리가 들립니다":"You hear a suspicious sound from the other side.",
    "토기가 비어 있습니다.":"The jar is empty.",
    "셰켈을 더 소지할 수 없습니다.":"You cannot carry more shekels.",
    "다비드":"David",
    "강도":"Bandit",
    "강도가 달아났습니다. 존중 +5":"The bandit fled. Respect +5",
    "+1 셰켈":"+1 shekel",
    "+2 셰켈":"+2 shekels",
    "+5 셰켈":"+5 shekels",
    "+10 셰켈":"+10 shekels",
    "어이쿠!":"Whoa!",
    "벤치에 앉기":"Sit on bench",
    "가축 상점": "Livestock shop",
    "베이트 엘": "Bet El",
    "쉴로": "Shiloh",
    "슉헴": "Shechem",
    "그리짐산": "Mount Gerizim",
    "에발산": "Mount Ebal",
    "길보아산": "Mount Gilboa",
    "예호슈아의 제단": "Joshua’s Altar",
    "야아코브의 돌베개": "Jacob’s Stone Pillow",
    "하로드 샘": "Harod Spring",
    "하로드 골짜기": "Harod Valley",
    "베이트 쉐안": "Beit Shean",
    "예릭호": "Jericho",
    "모션 블러 (PC)": "Motion blur (PC)",
    "갈릴리 호수": "Sea of Galilee",
    "키네레트(갈릴리) 호수": "Lake Kinneret (Sea of Galilee)",
    "그슈르 성": "Geshur",
    "티베리야": "Tiberias",
    "이요브의 샘물": "Ein Iyov",
    "야르덴 강 상류": "Upper Jordan River",
    "아르벨 산": "Mount Arbel",
    "골란고원": "Golan Heights",
    "카쯔린": "Katzrin",
    "갈릴리 산지": "Galilee hills",
    "수영하기": "Swim",
    "잠수하기": "Dive",
    "수면으로": "Surface",
    "쇼므론 산지": "Samaria Highlands",
    "가축 보호소": "Livestock shelter",
    "동물 찾기 · 무료": "Collect animals · Free",
    "동물 맡기기 · 50셰켈": "Board animals · 50 shekels",
    "맡긴 보호소에서 동물을 찾아주세요.": "Collect the animals at the shelter where you left them.",
    "보호소에서 동물을 찾았습니다.": "Animals collected from the shelter.",
    "동물을 맡겼습니다. 이 보호소에서 무료로 찾을 수 있습니다.": "Your animals are safe. Collect them here for free.",
    "쇼므론에 새 야영지가 정해졌습니다.": "A new camp is ready in Samaria.",
    "드래그로 이동 · 휠로 확대 및 축소": "Drag to pan · Scroll to zoom",
    "드래그로 이동": "Drag to pan",

    "남문 가축 상점에서 양을 사거나 맡기고 낙타를 살 수 있습니다. 동물 곁에서 탑승 버튼을 누르세요.": "Buy sheep or a camel and board your flock at the South Gate livestock shop. Tap Mount beside the animal.",
    "가축 상점 · 양과 낙타 구매 · 타기와 내리기": "Livestock shop · Buy sheep or a camel · Mount or dismount",
    "낙타 구매 · 500셰켈": "Buy a camel · 500 shekels",
    "낙타 구매 · 450셰켈 · 존중 할인 10%": "Buy a camel · 450 shekels · 10% respect discount",
    "낙타 찾기 · 무료": "Collect your camel · Free",
    "낙타 타기": "Mount camel",
    "낙타에서 내리기": "Dismount camel",
    "낙타를 남문 가축 상점에 맡겼습니다. 무료로 다시 찾을 수 있습니다.": "Your camel is back at the South Gate livestock shop. Collect it there for free.",
    "성 근처에서 내리면 낙타를 가축 상점에 맡깁니다. 성에서 멀리 내리면 낙타가 따라옵니다.": "Dismount near Jerusalem to return your camel to the livestock shop. Farther away, it follows you.",
    "낙타가 따라옵니다. 곁에서 다시 탈 수 있습니다.": "Your camel is following you. Approach it to ride again.",
    "낙타를 구입했습니다. 낙타 곁에서 타세요.": "Camel purchased. Approach it to mount.",
    "낙타를 찾았습니다. 타지 않으면 자동으로 맡겨집니다.": "Your camel is ready. If you walk away it will return to the shop.",
    "낙타를 살 셰켈이 부족합니다.": "Not enough shekels to buy a camel.",
    "상점 앞의 넓은 곳으로 이동해 주세요.": "Move to the open space in front of the shop.",
    "양 떼": "Flock",
    "아자젤 산": "Mount Azazel",
    "엔 게디": "Ein Gedi",
    "다비드 폭포": "David Falls",
    "다비드의 동굴": "David’s Cave",
    "마짜다": "Masada",
    "예루샬라임": "Jerusalem",
    "전체 맵": "World map",
    "내 위치": "You",
    "우물": "Well",
    "목적지 핀": "Waypoint",
    "아자젤 산길": "Azazel trail",
    "우클릭으로 핀 설정 · 어디서든 다시 우클릭하면 해제": "Right-click to pin · Right-click anywhere to clear",
    "지도를 탭하여 핀 설정 · 다시 탭하여 해제": "Tap to pin · Tap again to clear",
    "양 떼 찾기 · 무료": "Collect flock · Free",
    "양 떼 모두 맡기기 · 150셰켈": "Board entire flock · 150 shekels",
    "맡긴 양은 물을 마시며 안전하게 기다립니다.": "Your sheep stay safe and watered until you collect them here.",
    "남문 가축 상점에서 양 떼를 돌보고 있습니다.": "Your flock is in care at the south gate livestock shop.",
    "양 떼를 찾았습니다.": "Your flock is back with you.",
    "야간 경비를 마친 뒤 맡길 수 있습니다.": "Finish the night watch before boarding your flock.",
    "유대 광야":"Judean Desert",
    "야르덴 강":"Jordan River",
    "사해":"Dead Sea",
    "유영하기":"Float",
    "유영 끝내기":"Stand up",
    "사해 근처에서는 양들이 더 빨리 목말라합니다. 물을 먹여 주세요.":"The flock gets thirsty faster by the Dead Sea. Give them water.",
    "일어나기":"Stand up",
    "벤치에 앉기 · 일어나기":"Sit on a bench or stand up",
    "벤치 바로 옆에서 앉기 버튼을 탭하세요. 앉은 뒤 같은 버튼으로 일어납니다.":"Tap Sit beside a bench. Tap the same button to stand up.",
    "몽둥이와 돌팔매는 각각 5칸을 채우면 다음 공격이 필살기가 됩니다.":"Each weapon has its own five bars. Once full, the next attack is a special.",
    "양이 지쳤습니다":"The sheep is tired.",
    "찌노르 들어가기":"Enter the Tsinor",
    "찌노르 · 예루샬라임의 비밀 통로":"Tsinor · The secret passage of Jerusalem",
    "샘으로 나가기":"Exit to the spring",
    "성 안으로 나가기":"Exit into the city",
    "밧줄 잡기 · 오르기":"Grip the rope to climb",
    "밧줄 잡기 · 내려가기":"Grip the rope to descend",
    "기혼 샘 입구":"Gihon Spring entrance",
    "암석 통로":"Rock passage",
    "숨겨진 물 저장실":"Hidden cistern",
    "수직 갱도":"Vertical shaft",
    "경사 통로":"Sloping tunnel",
    "성 안쪽 출구":"City exit",
    "조이스틱 위로 오르기 · 아래로 내려가기":"Push up to climb or down to descend",
    "W 오르기 · S 내려가기":"W to climb · S to descend",
    "일부 양만 탈 수 있습니다. 90초 타면 60초 동안 쉽니다.":"Only some sheep can be ridden. After 90 seconds of riding a sheep needs 60 seconds of rest.",
    "남문 시장의 적갈색과 청록색 표식을 따라 지붕 사이를 달려서 점프하세요.":"Follow the rust and teal markings from the south gate market. Run and jump between rooftops.",
    "기혼 샘 서쪽 바위 틈과 성 동쪽 골목이 찌노르로 연결됩니다.":"The Tsinor connects the gap west of Gihon Spring to the eastern alleys inside the city.",

    "한 손으로 이동하면서 다른 손으로 점프하거나 돌을 주우세요.":"Keep moving with one thumb and jump or pick up stones with the other.",
    "달리기는 길게 누르세요. 돌팔매는 누른 채 밀어 조준하고 놓으면 발사됩니다.":"Hold Run to sprint. Drag the sling button to aim and release to shoot.",
    "화면을 밀어 둘러보세요. 하프 연주 중에는 탭하면 연주가 끝납니다.":"Drag the scene to look around. During a song, tap to stop playing.",
    "양이나 상점에 다가가면 탑승, 내리기 또는 구매 버튼이 나타납니다.":"Approach a sheep or shop to see the ride, dismount or purchase button.",
    "물품을 탭하면 바로 사용합니다.":"Tap a supply to use it immediately.",
    "왼쪽 조이스틱을 밀어 방향과 속도를 조절하세요.":"Push the left stick to control direction and speed.",
    "조이스틱 감도":"Joystick sensitivity",
    "낮추면 조금만 밀었을 때 더 천천히 걷습니다.":"Lower it for a slower walk when you gently push the stick.",
    "연주 중 마우스를 움직이면 다비드를 둘러봅니다. 클릭하면 연주가 끝납니다.":"Move the mouse to look around David while he plays. Click to stop.",


    '낙타 위에서는 몽둥이 대신 지팡이를 휘두릅니다. 두 돌팔매도 사용할 수 있습니다.':'On camelback, the melee button swings your staff. Both sling types work while riding.',
    '지팡이 사용':'Use staff',
    '지팡이로 양들을 재촉했습니다.':'You urged the sheep on with your staff.',
    '지팡이로 상대를 밀쳐냈습니다.':'You pushed the opponent back with your staff.',
    '돌이 없어 지팡이로 자동 전환했습니다.':'Out of stones. Switched to the staff.',
    '지팡이':'Staff',
    '몽둥이':'Rod',
    '몽둥이 사용':'Use rod',
    '몽둥이를 들었습니다.':'Rod equipped.',
    '몽둥이로 양들을 재촉했습니다.':'You urged the sheep on with the rod.',
    '몽둥이로 상대를 밀쳐냈습니다.':'You pushed the opponent back with the rod.',
    '돌이 없어 몽둥이로 자동 전환했습니다.':'Out of stones. Switched to the rod.',
    '길게 눌러 준비 · 놓으면 발사':'Hold to prepare · release to fire',
    '지팡이는 평소 오른손에 듭니다. Q 또는 E로 몽둥이를 고른 후 좌클릭으로 휘두르세요.':'David carries the staff in his right hand. Select the rod with Q or E and click the left mouse button to swing.',
    '남문 상점에서 30셰켈로 기존 돌팔매를 Y자형으로 교체하면 조준할 때 예상 궤적이 보입니다.':'Replace the sling with a wooden slingshot for 30 shekels at the South Gate shop. Aim to see the predicted flight path.',
    'Y자형 나무 돌팔매':'Wooden slingshot',
    '기존 돌팔매 교체 · 예상 궤적 표시':'Replaces your sling · shows flight path',
    '이미 교체했습니다.':'Sling already replaced.',
    '회전식 돌팔매로 교체했습니다.':'Rotating sling equipped.',
    '무료 교체':'Switch free',
    '↑ ↓ 선택 · Enter 무료 교체 · Esc 닫기':'↑ ↓ select · Enter switch free · Esc close',
    'Y형을 구매하면 남문 상점에서 두 돌팔매를 무료로 바꿀 수 있습니다.':'After buying the slingshot, you can switch between it and the sling for free at the South Gate shop.',
    '동쪽 다리 옆 옷 공방 · F 입장 및 대화 · 화살표로 선택 · Enter 구매 또는 착용 · Esc 뒤로':'Workshop by the east bridge · F to enter or talk · Arrows to browse · Enter to buy or wear · Esc to go back',
    '동쪽 다리 옆 옷 공방에서 입장과 대화 버튼을 누르세요. 밀어서 옷을 고르고 구매나 무료 착용을 누르세요.':'At the east bridge workshop, tap to enter and talk. Swipe to browse, then tap to buy or wear for free.',
    '구매한 두 방식 간 무료 교체':'Switch between both styles at no cost',
    '교체 완료':'Equipped',
    'Y자형 나무 돌팔매로 교체했습니다.':'Wooden slingshot equipped in place of your sling.',

    "네 발에서 네 신을 벗어라. 네가 서 있는 곳은 거룩한 땅이기 때문이다.": "Remove your sandals from your feet, for the place on which you are standing is holy ground.",
    "슈모트(출애굽기) 3장 5절": "Exodus 3:5",
    "어딜 감히 들어가려 하느냐!": "How dare you enter here!",
    "다비드 왕가의 궁전": "Palace of the House of David",

    "실완 동굴":"Silwan Caves",
    "장비와 물품 왼쪽 전환":"Previous equipment or item (left)","장비와 물품 오른쪽 전환":"Next equipment or item (right)",
    '쇼므론':'Samaria','키네레트':'Kinneret','베이트 렉헴':'Bethlehem',
    '다비드의 도시':'City of David','올리브산':'Mount of Olives','서쪽 언덕':'Western Hill',
    '히놈 골짜기':'Hinnom Valley','티로포이온 골짜기':'Tyropoeon Valley',
    "남문 상점":"South Gate Market",
    "물주머니":"Waterskin",
    "양 치료용품":"Sheep care kit",
    "비상 식량":"Emergency rations",
    "양 떼 수분 +40":"Flock hydration +40",
    "가까운 양 한 마리 체력 +50":"One nearby sheep +50 HP",
    "다비드 체력 +30":"David +30 HP",
    "셰켈":"shekels",
    "구매했습니다.":"Purchased.",
    "구매":"Buy",
    "닫기":"Close",
    "셰켈이 부족합니다.":"Not enough shekels.",
    "가방이 가득 찼습니다.":"Your bag is full.",
    "보유한 수량이 없습니다.":"None left.",
    "다친 양에게 더 가까이 가세요.":"Move closer to an injured sheep.",
    "이미 가득 차 있습니다.":"Already full.",
    "사용했습니다.":"Item used.",
    "장비와 물품 전환":"Cycle equipment and supplies",
    "남문 상점 열기":"Open South Gate Market",
    "양 대기장에 빈자리가 없습니다.":"There is no room in the sheep pen.",
    "상점 열기 · 양 구매 · 양 타기와 내리기": "Open shop · Buy sheep · Mount or dismount", "양 타기": "Ride sheep", "양에서 내리기": "Dismount", "필살기": "Special", "양 떼가 물을 마시고 풀을 먹으며 쉽니다.": "The flock is drinking, grazing and resting.", "내릴 자리가 없습니다. 조금 더 이동하세요.": "Move to open ground to dismount.", "필살기 준비 완료": "Special attack ready",
    "양 구매 · 100셰켈":"Buy sheep · 100 shekels",
    "돌 줍기 · 양 구매":"Collect stone · Buy sheep",
    "양은 최대 30마리까지 살 수 있습니다.":"You can only buy sheep until your flock reaches 30.",
    "Ctrl / 좌클릭":"Ctrl / Left Click",
    "물품 사용":"Use item",
    "↑ ↓ 선택 · Enter 구매 · Esc 닫기":"↑ ↓ select · Enter buy · Esc close",
    "해가 지기 전에 양 떼를 모아 야영지로 향하세요.":"Gather the flock and head to camp before dark.",
    "양을 모두 지켰습니다! 야간 보너스 10셰켈":"Flock protected! Night bonus of 10 shekels",
    "맹수가 양 떼에 접근합니다!":"A predator is approaching the flock!",

    '양떼를 지켜라':'Protect the Flock','양 떼를 지켜라':'Protect the Flock',
    '고대 예루샬라임과 유대 광야의 3D 양치기 모험':'A 3D Shepherd Adventure in Ancient Jerusalem and the Judean Wilderness',
    '양 떼를 이끌고 물과 안전한 야영지를 찾으십시오.':'Lead the flock to water and a safe camp.',
    '야생 동물과 성 안의 위험으로부터 양 떼를 지키십시오.':'Protect the flock from wild animals and dangers inside the city.',
    '메뉴로 돌아가기':'Back to Main Menu',
    '게임 소개':'About','튜토리얼':'Tutorial',
    '새 게임':'New Game','이어하기':'Continue','설정':'Settings','토라웹으로 돌아가기':'Back to TorahWeb','캐릭터 선택':'Choose a Character',
    '현재 다비드 플레이만 활성화되어 있습니다.':'Only David is currently available.','다비드':'David',
    '청소년 목동 · 회전식 돌팔매':'Young shepherd · traditional sling','다비드로 시작':'Play as David',
    '아침':'Morning','점심':'Midday','오후':'Afternoon','저녁':'Evening','밤':'Night','새벽':'Dawn',
    '양떼의 갈증':'Flock Thirst','체력':'Health','무기':'Weapon','Tab으로 전환':'Press Tab to switch',
    '예루샬라임':'Jerusalem','양을 다음 구유가 있는 야영지까지 보호하십시오.':'Protect the flock on the way to the next camp with a water trough.',
    '돌팔매 기술 +2':'Sling Skill +2','필살기가 발동되었습니다!':'Special attack activated!',
    '전체 화면 종료: Esc 또는 F11 · 다른 창으로 전환: Alt+Tab':'Exit fullscreen: Esc or F11 · Switch windows: Alt+Tab',
    '게임 화면으로 돌아오면 WASD 또는 화면 클릭으로 시점을 다시 연결할 수 있습니다.':'When you return, press WASD or click the game to restore camera control.',
    '돌팔매 연습을 하시겠습니까?':'Practice with the sling?',
    '야영지의 과녁을 향해 최대 5번 연습합니다.':'Take up to five practice shots at the camp target.',
    '예':'Yes','아니오':'No','일시정지':'Paused','계속':'Resume','저장':'Save','저장 완료':'Game saved',
    '저장 실패':'Save failed','메인 화면':'Main Menu','마우스 감도':'Mouse Sensitivity',
    '환경음과 효과음 사용':'Enable ambience and sound effects','게임 볼륨':'Game Volume','확인':'Done',
    '낮을수록 천천히, 높을수록 빠르게 시야가 움직입니다.':'Lower values move the camera more slowly; higher values move it faster.',
    '치트키 입력':'Enter cheat code','쓰러졌습니다':'You Have Fallen',
    '마지막 저장 지점에서 다시 시작하시겠습니까?':'Restart from your latest save?',
    '다시 시작':'Restart',
    '저장하지 못했습니다. 브라우저의 사이트 데이터 허용 여부를 확인해 주세요.':'Could not save. Check that your browser allows site data.',
    '기혼 샘':'Gihon Spring','쉴로악흐':'Siloam','키드론 골짜기':'Kidron Valley',
    '예루샬라임 주변 광야':'Wilderness around Jerusalem','성전산':'Temple Mount',
    '예루샬라임 성내':'Inside Jerusalem','남문':'South Gate','북문':'North Gate',
    '동문':'East Gate','북동문':'Northeast Gate','서문':'West Gate',
    '기본 시점':'Standard Camera','사람 확대 시점':'Close Camera','눈 시점':'First-Person View',
    '원거리 시점':'Distant Camera','좋은 돌':'Good Stone','거친 돌':'Rough Stone',
    '둥근 돌':'Round Stone','큰 돌':'Large Stone','회전식 돌팔매':'Sling',
    '늑대':'Wolf','여우':'Fox','사자':'Lion','강도':'Bandit','적':'Enemy',
    '멀리 새로운 목동 야영지가 정해졌습니다.':'A new shepherd camp has been marked in the distance.',
    '돌팔매 조준 및 타격 기술이 향상되었습니다.':'Your sling accuracy and striking skill improved.',
    '돌팔매 연습을 마쳤습니다.':'Sling practice complete.','미션 성공!':'Mission Complete!',
    '늑대 한 마리를 물리쳤습니다. +15 셰켈':'Defeated one wolf. +15 shekels',
    '늑대 떼를 모두 물리쳤습니다. 존중 +10 · +15 셰켈':'Defeated the wolf pack. Respect +10 · +15 shekels',
    '회전식 돌팔매를 들었습니다.':'Sling equipped.',
    '양 떼 전체를 불러 모았습니다.':'The whole flock has been called together.',
    
    
    
    '과녁을 향해 돌팔매를 5번 연습하십시오.':'Take five sling shots at the target.',
    '치트키가 입력되었습니다.':'Cheat enabled.','치트키가 해제되었습니다.':'Cheat disabled.',
    '잃어버린 양을 찾아주십시오':'Find the lost sheep.','돌은 최대 25개까지 지닐 수 있습니다.':'You can carry up to 25 stones.',
    '가까운 곳에 적합한 돌이 없습니다.':'There is no suitable stone nearby.',
    '돌을 줍는 중 오류가 발생했습니다. 다시 시도해 주세요.':'The stone could not be collected. Try again.',
    '멀리서 맹수의 기척이 느껴집니다.':'A predator is nearby.','성 안에 강도가 나타났습니다.':'A bandit appeared inside the city.',
    '성 밖에 야생 동물이 나타났습니다.':'A wild animal appeared outside the city.','과녁 명중!':'Target hit!',
    '양 떼가 기혼 샘의 물을 마셔 갈증을 해소했습니다.':'The flock drank from Gihon Spring and quenched its thirst.',
    '양 떼가 쉴로악흐의 물을 마셔 갈증을 해소했습니다.':'The flock drank from Siloam and quenched its thirst.',
    '양 떼가 심하게 목말라합니다. 다음 물구유를 서둘러 찾으십시오.':'The flock is very thirsty. Hurry to the next water trough.',
    '미션 실패!':'Mission Failed!',
    '양 떼가 물을 마시지 못했습니다. 마지막 저장 지점에서 다시 시작하시겠습니까?':'The flock could not reach water. Restart from your latest save?',
    '양젖을 짜고 있습니다.':'Milking the flock.',
    '맹수에게 패배해 셰켈 5를 빼앗겼습니다.':'A predator defeated you. You lost 5 shekels.',
    '저장되었습니다.':'Game saved.',
    '이 게임은 데스크탑 환경에 맞게 제작되었습니다.':'This game is designed for desktop computers.',
    '더 넓은 화면과 키보드·마우스로 플레이해 주세요.':'Please play on a larger screen with a keyboard and mouse.',
    '코드·그래픽·음원·게임 자산의 무단 복제, 재배포 및 상업적 이용을 금합니다.':'Unauthorized copying, redistribution, or commercial use of the code, graphics, audio, or game assets is prohibited.',
    'Tab 또는 방향키로 선택 · Enter로 실행':'Select with Tab or the arrow keys · Confirm with Enter',
    'WASD 이동 · 마우스 360° 시점 · V 시점 변경 · Space 뛰기 · Shift 점프 · Z 양 호출 · 우클릭 조준 · 좌클릭 발사 · R 돌 줍기 · Ctrl 물품 사용 · Q 왼쪽 전환 · E 오른쪽 전환 · Enter 치트 콘솔 · Esc 메뉴':'WASD Move · Mouse Look · V Camera · Space Run · Shift Jump · Z Call Flock · Right Click Aim · Left Click Throw · R Collect Stone · Ctrl Use Item · Q Previous Item · E Next Item · Enter Cheat Console · Esc Menu',
    '언어 선택':'Select Language','언어 변경':'Change Language','영어':'English','한국어':'Korean','히브리어':'Hebrew',
    '키 소개':'Controls','설정으로 돌아가기':'Back to Settings','두루마리 형태의 미니맵':'Scroll-shaped minimap',
    '설정 메뉴':'Settings menu','일시정지 메뉴':'Pause menu','돌팔매 연습 선택':'Sling practice choice',
    '© 2026 Adam / JewishKorean. All rights reserved.':'© 2026 Adam / JewishKorean. All rights reserved.',
    'N':'N','이동':'Move','마우스':'Mouse','360° 시점 조작':'360° camera control','시점 변경':'Change camera',
    '점프 · 벽 쪽으로 이동하면 턱 잡기':'Jump · Move toward a wall to grab a ledge',
    '뛰기':'Run','점프':'Jump','양 호출':'Call the flock','우클릭':'Right Click','좌클릭':'Left Click',
    '조준':'Aim','발사':'Throw','돌 줍기':'Collect stone','무기 전환':'Switch weapon',
    '치트 콘솔':'Cheat console','메뉴':'Menu',
    '(치트키는 제작자에게 물어보세요)':'(Ask the creator for cheat codes)',
    '다비드로 게임 시작':'Start the game as David','청소년 다비드 캐릭터 선택 완성본':'Young David character portrait',
    '양치기 개가 새벽까지 야영지를 지킵니다. 자유롭게 다녀오세요.':'Your sheepdog will guard the camp until dawn. You can explore freely.',
    '양치기 개가 야영지에서 양 떼를 지키고 있습니다.':'Your sheepdog is guarding the flock at camp.',
    '유대 광야에 새 야영지가 정해졌습니다.':'A new camp has been set in the Judean Desert.',
    '모든 양을 잃었습니다':'The Entire Flock Was Lost',
    '양 떼를 모두 잃어 셰켈과 존중을 포함한 모든 진행 상황이 초기화되었습니다. 처음부터 다시 시작하십시오.':'The entire flock was lost. All progress, including shekels and respect, has been reset. Start again from the beginning.',
    '남은 양이 5마리 미만이어서 셰켈 보상 없음':'No shekel reward because fewer than five sheep remain',
    '다비드의 도시 · 성전산 · 키드론 골짜기 · 올리브산 성문과 골목을 따라 성전산까지 올라갈 수 있습니다.':"David's City · Temple Mount · Kidron Valley · Mount of Olives Follow the city gates and alleys to reach the Temple Mount.",
    '양들은 남문 밖 가축 상점 곁의 안전한 대기장에서 기다립니다.':'The flock is waiting in the safe pen beside the livestock shop outside the South Gate.',
    '남문 밖 대기장에서 양 떼와 다시 합류했습니다.':'You rejoined the flock in the pen outside the South Gate.',
    '양 한 마리가 위험합니다. 맹수를 빨리 막으십시오.':'A sheep is in danger. Stop the predator quickly.',
    '양 한 마리는 100셰켈입니다. 셰켈이 부족합니다.':'One sheep costs 100 shekels. You do not have enough.',
    '성 안에서 강도의 기척이 느껴집니다.':'A bandit is nearby inside the city.',
    '새벽이 되었습니다. 양 떼가 야영지에서 다시 이동을 시작합니다.':'Dawn has arrived. The flock is leaving the camp again.',
    '짧고 위험한 와디 길':'Short, Dangerous Wadi Route',
    '길고 안전한 올리브산 능선길':'Long, Safe Mount of Olives Ridge Route',
    '물이 있는 샘길':'Spring Route with Water',
    '짧은 와디 길: 맹수가 자주 나타나지만 도착 시 존중 보너스를 받습니다.':'Short wadi route: predators appear more often, but arrival grants bonus respect.',
    '올리브산 능선길: 더 멀지만 맹수 출현이 적습니다.':'Mount of Olives ridge route: farther, but predators appear less often.',
    '샘길: 기혼 샘이나 쉴로악흐에서 양 떼의 갈증을 채울 수 있습니다.':'Spring route: the flock can drink at Gihon Spring or Siloam.',
    '동문 경비병이 다비드를 추격합니다.':'The East Gate guard is chasing David.',
    '남문 경비병이 다비드를 추격합니다.':'The South Gate guard is chasing David.',
    '경비병 경계':'Guard Alert','성전 뜰에서 에너지가 회복되었습니다.':'David recovered his energy in the Temple courtyard.',
    '게임을 시작하지 못했습니다. 잠시 후 다시 시도해 주세요.':'The game could not start. Please try again in a moment.',
    '성 안의 사람을 공격해 경비병이 추격합니다.':'You attacked someone inside the city, and the guard is chasing you.',
    '나를 속이려 하지 마!':"You can't fool me!",
    '화면 회전 안내':'Screen rotation instructions','기기를 가로로 돌려주세요':'Rotate your device to landscape',
    '게임은 휴대폰과 태블릿에서 가로 화면으로 진행됩니다.':'The game runs in landscape mode on phones and tablets.',
    '모바일 게임 조작':'Mobile game controls','이동 조이스틱':'Movement joystick','양떼 부르기':'Call the flock',
    '돌팔매 던지기':'Throw with sling','무기 선택':'Select weapon','달리기':'Run','소리 설정':'Sound settings','게임 종료':'Exit Game',
    '종료하기 전에 저장하시겠습니까?':'Save before exiting?',
    '저장하지 않고 종료하면 마지막 저장 이후의 진행 상황은 사라집니다.':'Exiting without saving will discard progress since your last save.',
    '저장하고 종료':'Save and Exit','저장하지 않고 종료':'Exit Without Saving','취소':'Cancel',
    '저장 실패 · 종료하지 않았습니다. 다시 시도해 주세요.':'Save failed. The game is still open. Please try again.',
    '앱 설치 안내':'App installation','양 떼를 지켜라 앱 아이콘':'Protect the Flock app icon',
    '앱으로 설치하시겠습니까?':'Install this game as an app?','홈 화면에서 전체 화면으로 바로 게임을 시작할 수 있습니다.':'Launch the game directly from your home screen in full screen.',
    '앱으로 설치':'Install App','나중에':'Later',
    'iPhone/iPad에서는 공유 버튼을 누른 뒤 ‘홈 화면에 추가’를 선택하십시오.':'On iPhone or iPad, tap Share and then choose “Add to Home Screen.”',
    '브라우저 메뉴에서 ‘앱 설치’ 또는 ‘홈 화면에 추가’를 선택하십시오.':'Choose “Install app” or “Add to Home Screen” from the browser menu.'
  };

  function activeDictionary() {
    return lang === 'he' ? he : en;
  }

  function dynamicTerm(value) {
    const dictionary = activeDictionary();
    if (dictionary[value]) return dictionary[value];
    if (value === '+15 셰켈') return lang === 'he' ? '15+ שקלים' : '+15 shekels';
    return value;
  }

  function defeatedEnemy(value) {
    if (lang !== 'he') return dynamicTerm(value);
    return ({
      '사자':'האריה','늑대':'הזאב','여우':'השועל','강도':'השודד','적':'האויב'
    })[value] || dynamicTerm(value);
  }

  function hitTarget(value) {
    if (lang !== 'he') return dynamicTerm(value);
    return ({
      '사자':'באריה','늑대':'בזאב','여우':'בשועל','강도':'בשודד','적':'באויב'
    })[value] || ('ב־' + dynamicTerm(value));
  }

  const hePatterns = [
    [/^양 한 마리를 (100|90)셰켈에 샀습니다\. 현재 ([\d,]+)마리$/, 'קנית כבשה אחת במחיר $1 שקלים. כעת יש בצאן $2 כבשים.'],
    [/^맹수가 양 한 마리를 공격했습니다\. 남은 양 ([\d,]+)마리$/, 'חיית טרף תקפה כבשה. נותרו $1 כבשים.'],
    [/^늑대 한 마리를 물리쳤습니다\. (.+)$/, function (_all, reward) { return 'הבסת זאב אחד. ' + dynamicTerm(reward); }],
    [/^강도가 달아났습니다\.(?: 존중 \+(\d+))?$/,function(_,g){return 'השודד נמלט.'+(g?' כבוד +'+g:'');}],
    [/^셰켈 \+(\d+)$/, 'שקלים +$1'],
    [/^늑대 떼를 모두 물리쳤습니다\.(?: 존중 \+(\d+))? · (.+)$/, function (_all, gain, reward) { return 'הבסת את כל להקת הזאבים.'+(gain?' כבוד +'+gain:'')+' · ' + dynamicTerm(reward); }],
    [/^(.+)[을를] 물리쳤습니다\.(?: 존중 \+(\d+))? · (.+)$/, function (_all, enemy, gain, reward) { return 'הבסת את ' + defeatedEnemy(enemy) + '.'+(gain?' כבוד +'+gain:'')+' · ' + dynamicTerm(reward); }],
    [/^남은 양이 5마리 미만이어서 셰켈 보상 없음$/, 'אין פרס שקלים משום שנותרו פחות מחמש כבשים'],
    [/^\+15 셰켈$/, '15+ שקלים'],
    [/^돌\s*([\d,]+)(\/25)?$/, 'אבנים $1$2'],
    [/^존중\s*([\d,]+)(\/100)?$/, 'כבוד $1$2'],
    [/^([\d,.]+)\s*셰켈$/, '$1 שקלים'],
    [/^존중 \+([\d,]+) 상승 · 셰켈 \+(15|25)$/, 'כבוד +$1 · $2+ שקלים'],
    [/^(.+)에게 필살기 명중!$/, function (_all, target) { return 'פגיעת המהלך המיוחד ' + hitTarget(target) + '!'; }],
    [/^(.+) 명중!$/, function (_all, target) { return 'פגיעה ' + hitTarget(target) + '!'; }],
    [/^(.+)을 주웠습니다\. \(([\d,]+)\/25\)$/, function (_all, stone, count) { return 'אספת ' + dynamicTerm(stone) + '. (' + count + '/25)'; }]
  ];

  const enPatterns = [
    [/^양 한 마리를 (100|90)셰켈에 샀습니다\. 현재 ([\d,]+)마리$/, 'Bought one sheep for $1 shekels. Flock: $2 sheep.'],
    [/^맹수가 양 한 마리를 공격했습니다\. 남은 양 ([\d,]+)마리$/, 'A predator attacked one sheep. Sheep remaining: $1.'],
    [/^늑대 한 마리를 물리쳤습니다\. (.+)$/, function (_all, reward) { return 'Defeated one wolf. ' + dynamicTerm(reward); }],
    [/^강도가 달아났습니다\.(?: 존중 \+(\d+))?$/,function(_,g){return 'The bandit fled.'+(g?' Respect +'+g:'');}],
    [/^셰켈 \+(\d+)$/, 'Shekels +$1'],
    [/^늑대 떼를 모두 물리쳤습니다\.(?: 존중 \+(\d+))? · (.+)$/, function (_all, gain, reward) { return 'Defeated the wolf pack.'+(gain?' Respect +'+gain:'')+' · ' + dynamicTerm(reward); }],
    [/^(.+)[을를] 물리쳤습니다\.(?: 존중 \+(\d+))? · (.+)$/, function (_all, enemy, gain, reward) { return 'Defeated the ' + defeatedEnemy(enemy).toLowerCase() + '.'+(gain?' Respect +'+gain:'')+' · ' + dynamicTerm(reward); }],
    [/^남은 양이 5마리 미만이어서 셰켈 보상 없음$/, 'No shekel reward because fewer than five sheep remain'],
    [/^\+15 셰켈$/, '+15 shekels'],
    [/^돌\s*([\d,]+)(\/25)?$/, 'Stones $1$2'],
    [/^존중\s*([\d,]+)(\/100)?$/, 'Respect $1$2'],
    [/^([\d,.]+)\s*셰켈$/, '$1 shekels'],
    [/^존중 \+([\d,]+) 상승 · 셰켈 \+(15|25)$/, 'Respect +$1 · Shekels +$2'],
    [/^(.+)에게 필살기 명중!$/, function (_all, target) { return 'Special attack hit the ' + hitTarget(target).toLowerCase() + '!'; }],
    [/^(.+) 명중!$/, function (_all, target) { return 'Hit the ' + hitTarget(target).toLowerCase() + '!'; }],
    [/^(.+)을 주웠습니다\. \(([\d,]+)\/25\)$/, function (_all, stone, count) { return 'Collected ' + dynamicTerm(stone).toLowerCase() + '. (' + count + '/25)'; }]
  ];

  let observer;
  const originals=new WeakMap();
  function tr(value) {
    if (!lang || lang === 'ko' || value == null) return value;
    const text = String(value);
    const trimmed = text.trim();
    const normalized = trimmed.replace(/\s+/g, ' ');
    const dictionary = activeDictionary();
    if (dictionary[normalized]) return text.replace(trimmed, dictionary[normalized]);
    const patterns = lang === 'he' ? hePatterns : enPatterns;
    for (const entry of patterns) {
      const re = entry[0];
      const replacement = entry[1];
      if (!re.test(normalized)) continue;
      re.lastIndex = 0;
      return text.replace(trimmed, normalized.replace(re, replacement));
    }
    return text;
  }

  function applyDocumentDirection() {
    document.documentElement.lang = lang || 'en';
    document.documentElement.dir = lang === 'he' ? 'rtl' : 'ltr';
    if (document.body) document.body.classList.toggle('lang-he', lang === 'he');
    const version = document.querySelector('.alpha-badge')?.textContent?.trim();
    const suffix = version ? ' · ' + version : '';
    const description = document.querySelector('meta[name="description"]');
    if (lang === 'he') {
      document.title = 'שמור על הצאן' + suffix;
      if (description) description.content = 'הרפתקת רועים תלת־ממדית למחשבים ולמכשירים ניידים, בירושלים העתיקה ובמדבר יהודה.';
    } else if (lang === 'ko') {
      document.title = '양 떼를 지켜라' + suffix;
      if (description) description.content = '고대 예루샬라임과 유대 광야를 배경으로 양 떼를 지키는 데스크톱·모바일 3D 양치기 모험입니다.';
    } else {
      document.title = 'Protect the Flock' + suffix;
      if (description) description.content = 'A cross-device 3D shepherd adventure set in ancient Jerusalem and the Judean wilderness.';
    }
  }

  let translating = false;
  function renderString(node,attr,current){
    let record=originals.get(node);
    if(!record){record=Object.create(null);originals.set(node,record)}
    const old=record[attr];
    const source=old?.last===current?old.source:current;
    const last=tr(source);
    record[attr]={source,last};
    return last;
  }
  function translateNode(node) {
    if (!lang || !node) return;
    if (node.nodeType === Node.TEXT_NODE && node.parentElement?.closest('[data-no-i18n]')) return;
    if (node.nodeType === Node.ELEMENT_NODE && node.closest?.('[data-no-i18n]')) return;
    if (node.nodeType === Node.TEXT_NODE) {
      const current = node.nodeValue;
      if(!current.trim())return;
      const next = renderString(node,'text',current);
      if (next !== current) node.nodeValue = next;
    } else if (node.nodeType === Node.ELEMENT_NODE) {
      ['placeholder','aria-label','alt','title'].forEach(function (attr) {
        if (!node.hasAttribute(attr)) return;
        const current = node.getAttribute(attr);
        const next = renderString(node,attr,current);
        if (next !== current) node.setAttribute(attr, next);
      });
      node.childNodes.forEach(translateNode);
    }
  }

  function refreshButtons() {
    document.querySelectorAll('[data-lang]').forEach(function (button) {
      button.classList.toggle('active', button.dataset.lang === lang);
    });
  }

  function setLanguage(next) {
    if (!supported.includes(next) || next === lang) return;
    saveLanguage(next);
    const url = new URL(location.href);
    url.searchParams.set('lang', next);
    try{history.replaceState(history.state,'',url.toString())}catch{}
    lang=next;
    applyLanguage();
    window.dispatchEvent(new CustomEvent('shepherd:language-changed',{detail:next}));
  }

  function opening(){
    const gate=document.querySelector('#languageGate');
    const start=document.querySelector('#beginFilm'),back=document.querySelector('#gateBack');
    if(!gate||!start||!back||lang)return;
    let timer;
    function show(stage){
      clearTimeout(timer);
      gate.dataset.stage=stage;
      for(const [id,name] of [['launchView','start'],['developerFilm','film'],['languageView','choice']])
        document.getElementById(id).hidden=stage!==name;
      if(stage==='start')start.focus({preventScroll:true});
      if(stage==='choice'){
        const preferred=linkLanguage || 'en';
        gate.querySelector(`[data-lang="${preferred}"]`).focus({preventScroll:true});
      }
    }
    function playFilm(){
      show('film');
      timer=setTimeout(()=>show('choice'),6500);
    }
    start.onclick=playFilm;
    back.onclick=()=>show('start');
    if(linkLanguage) playFilm();
    document.addEventListener('keydown',event=>{
      if(!lang&&event.key==='Escape'&&gate.dataset.stage!=='start'){
        event.preventDefault();event.stopImmediatePropagation();show('start');
      }
    },true);
  }

  window.ShepherdI18n = { tr: tr, getLanguage: function () { return lang || 'en'; }, setLanguage: setLanguage };

  document.addEventListener('DOMContentLoaded', function () {
    opening();
    document.querySelectorAll('[data-lang]').forEach(function (button) {
      button.addEventListener('click', function () { setLanguage(button.dataset.lang); });
    });
    applyLanguage();
  });
  function applyLanguage(){
    const gate = document.querySelector('#languageGate');
    if (!lang) {
      document.documentElement.lang = 'en';
      document.documentElement.dir = 'ltr';
      document.body.classList.add('language-unselected');
      if (gate) gate.classList.remove('hidden');
      document.documentElement.classList.remove('i18n-pending');
      return;
    }
    document.body.classList.remove('language-unselected');
    if (gate) gate.classList.add('hidden');
    applyDocumentDirection();
    refreshButtons();
    translateNode(document.body);
    document.documentElement.classList.remove('i18n-pending');
    if(observer)return;
    observer = new MutationObserver(function (mutations) {
      if (translating) return;
      translating = true;
      try {
        for (const mutation of mutations) {
          if (mutation.type === 'characterData') translateNode(mutation.target);
          else if (mutation.type === 'childList') mutation.addedNodes.forEach(translateNode);
          else translateNode(mutation.target);
        }
      } finally {
        translating = false;
      }
    });
    observer.observe(document.body, { subtree:true, childList:true, characterData:true, attributes:true, attributeFilter:['placeholder','aria-label','alt','title'] });
  }
})();
