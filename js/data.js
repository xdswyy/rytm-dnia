// Wartości na 100 g: nazwa, kcal, białko, tłuszcz, węglowodany, typowa porcja (g)
const FOODS=`Jajko|143|12.6|9.5|0.7|60
Pierś z kurczaka, surowa|110|23|1.6|0|150
Pierś z kurczaka, pieczona|165|31|3.6|0|130
Udko z kurczaka, pieczone|209|26|10.9|0|120
Pierś z indyka, surowa|107|23.5|1.2|0|150
Wołowina mielona 10% tł.|176|20|10|0|125
Schab, surowy|143|21|6|0|120
Kotlet schabowy panierowany|290|21|17|13|150
Szynka gotowana|110|19|3|1.5|30
Kabanos|480|26|41|1|25
Kiełbasa śląska|250|14|21|1|100
Łosoś, surowy|208|20|13|0|125
Łosoś wędzony|180|22|10|0|50
Dorsz, surowy|82|18|0.7|0|150
Tuńczyk w sosie własnym|116|26|0.8|0|100
Śledź w oleju|300|14|27|1|60
Krewetki|99|24|0.3|0.2|100
Tofu naturalne|130|14|8|2|100
Twaróg chudy|98|19|0.5|3.5|100
Twaróg półtłusty|133|18|4.5|3.7|100
Serek wiejski|97|11|5|2|200
Skyr naturalny|64|12|0|4|150
Jogurt naturalny 2%|60|4.5|2|6|150
Jogurt grecki 10%|125|5|10|4|150
Kefir 2%|51|3.4|2|4.7|250
Maślanka|41|3.3|0.9|4.8|250
Mleko 2%|50|3.4|2|4.8|250
Mleko 3,2%|61|3.2|3.2|4.8|250
Napój owsiany|45|1|1.5|6.6|250
Napój sojowy bez cukru|33|3.3|1.8|0.6|250
Ser żółty gouda|356|25|27|2|25
Mozzarella|250|18|19|1.5|60
Ser feta|264|14|21|4|50
Serek kanapkowy|240|6|23|3.5|25
Parmezan|400|36|29|0|15
Chleb żytni razowy|225|6|1.5|44|40
Chleb pszenny|260|8.5|2|51|35
Chleb pełnoziarnisty|240|9|3|42|40
Bułka kajzerka|290|9|3|56|55
Tortilla pszenna|310|8|7|52|60
Bagietka|270|9|1.5|55|60
Wafle ryżowe|385|8|3|82|10
Płatki owsiane|370|13|7|58|50
Granola|450|10|17|62|50
Płatki kukurydziane|375|7.5|1|84|30
Ryż biały, suchy|355|7|0.7|79|75
Ryż biały, gotowany|130|2.7|0.3|28|180
Ryż basmati, gotowany|125|3|0.4|27|180
Makaron, suchy|355|12|1.5|72|80
Makaron, gotowany|155|5.8|0.9|31|200
Makaron pełnoziarnisty, gotowany|145|5.8|1.3|27|200
Kasza gryczana, sucha|345|13|3|66|75
Kasza gryczana, gotowana|105|3.8|0.9|20|180
Kasza bulgur, gotowana|85|3|0.3|18|180
Kasza jaglana, gotowana|119|3.5|1|23|180
Kuskus, gotowany|112|3.8|0.2|23|180
Komosa ryżowa, gotowana|120|4.4|1.9|21|180
Ziemniaki, gotowane|80|1.9|0.1|17|200
Bataty, pieczone|90|2|0.2|20|200
Frytki|290|3.5|14|37|130
Ciecierzyca, gotowana|150|8|2.5|22|120
Soczewica, gotowana|115|9|0.4|18|150
Fasola czerwona z puszki|105|7|0.6|15|120
Groszek zielony|80|5.4|0.4|11|80
Kukurydza z puszki|85|3|1.5|14|80
Hummus|270|7|20|13|50
Pomidor|18|0.9|0.2|3.9|120
Ogórek|14|0.7|0.1|2.5|100
Ogórek kiszony|11|0.9|0.2|1.9|60
Kapusta kiszona|19|0.9|0.1|3|100
Papryka czerwona|31|1|0.3|6|100
Marchew|41|0.9|0.2|8.5|80
Brokuł|34|2.8|0.4|5|150
Kalafior|25|1.9|0.3|4|150
Szpinak|23|2.9|0.4|1.5|50
Sałata|15|1.4|0.2|2|30
Cebula|40|1.1|0.1|8|50
Pieczarki|22|3.1|0.3|2|100
Cukinia|17|1.2|0.3|2.5|150
Buraki, gotowane|44|1.7|0.2|8|120
Awokado|160|2|14.7|2|70
Banan|89|1.1|0.3|21|120
Jabłko|52|0.3|0.2|12|170
Gruszka|57|0.4|0.1|13|170
Pomarańcza|47|0.9|0.1|10|180
Mandarynka|53|0.8|0.3|12|70
Kiwi|61|1.1|0.5|12|75
Winogrona|69|0.7|0.2|17|100
Truskawki|32|0.7|0.3|6|150
Borówki|57|0.7|0.3|12|100
Maliny|52|1.2|0.7|6|100
Arbuz|30|0.6|0.2|7|250
Masło|735|0.7|82|0.7|10
Oliwa z oliwek|884|0|100|0|10
Olej rzepakowy|884|0|100|0|10
Majonez|690|1.3|75|2.5|15
Ketchup|100|1.2|0.2|23|15
Masło orzechowe|600|25|50|14|20
Orzechy włoskie|654|15|65|7|30
Migdały|579|21|50|9|30
Orzechy nerkowca|553|18|44|27|30
Pestki dyni|560|30|49|5|15
Siemię lniane|530|18|42|2|10
Miód|320|0.3|0|80|15
Dżem|245|0.4|0.2|60|20
Cukier|400|0|0|100|5
Czekolada gorzka 70%|580|8|42|36|20
Czekolada mleczna|535|7.5|30|58|20
Lody waniliowe|205|3.5|11|24|80
Drożdżówka|330|7|11|50|100
Sernik|320|8|19|28|120
Chipsy ziemniaczane|535|6|34|50|30
Odżywka białkowa WPC|390|78|6|7|30
Baton proteinowy|360|33|12|30|50
Pierogi ruskie|190|6|5|30|250
Pierogi z mięsem|210|9|7|28|250
Rosół z makaronem|45|3|1.5|5|350
Żurek|65|3|4|4|350
Barszcz czerwony|30|1|0.8|5|350
Zupa pomidorowa|50|1.5|2|7|350
Bigos|110|6|7.5|4|300
Gołąbki|120|6|6|10|300
Naleśniki z serem|200|9|7|25|200
Pizza margherita|250|11|9|31|300
Kebab w bułce|215|11|11|18|350
Sushi, zestaw|145|6|3|24|250
Hamburger|255|13|11|26|200
Kawa z mlekiem|20|1|0.8|1.8|250
Sok pomarańczowy|45|0.7|0.2|10|250
Cola|42|0|0|10.6|330
Piwo jasne|43|0.5|0|3.5|500
Wino czerwone wytrawne|85|0.1|0|2.6|150`.split('\n').map((r,i)=>{const[n,k,p,f,c,g]=r.split('|');return{id:'b'+i,n,k:+k,p:+p,f:+f,c:+c,g:+g}});

// nazwa, partia, wskazówka, jednostka (s = sekundy)
const EX=`Przysiad ze sztangą|Nogi|Stopy na szerokość bioder, kolana w linii palców, plecy proste.
Przysiad goblet|Nogi|Ciężar trzymaj blisko klatki, zejdź tak nisko, jak pozwalają proste plecy.
Przysiad bez obciążenia|Nogi|Biodra w tył i w dół, pięty cały czas na podłodze.
Martwy ciąg|Nogi|Sztanga blisko nóg, napnij brzuch przed oderwaniem od ziemi.
Rumuński martwy ciąg|Nogi|Cofaj biodra, kolana lekko ugięte, czuj tył uda.
Wykroki|Nogi|Długi krok, tylne kolano kieruj w dół.
Przysiad bułgarski|Nogi|Tylna stopa na ławce, ciężar na przedniej pięcie.
Wyciskanie nogami|Nogi|Nie odrywaj lędźwi od oparcia.
Uginanie nóg na maszynie|Nogi|Opuszczaj wolniej, niż podnosisz.
Wznosy bioder (hip thrust)|Nogi|Na górze napnij pośladki, nie wyginaj lędźwi.
Mostek biodrowy|Nogi|Pięty blisko pośladków, zatrzymaj na sekundę u góry.
Wspięcia na palce|Nogi|Pełny zakres, pauza u góry.
Wyciskanie sztangi leżąc|Klatka|Łopatki ściągnięte, stopy mocno na podłodze. Przy dużym ciężarze ćwicz z asekuracją.
Wyciskanie hantli leżąc|Klatka|Łokcie około 45 stopni od tułowia.
Wyciskanie hantli na skosie|Klatka|Ławka pod kątem około 30 stopni.
Rozpiętki|Klatka|Łokcie lekko ugięte przez cały ruch.
Pompki|Klatka|Ciało w jednej linii, brzuch napięty.
Pompki na kolanach|Klatka|Linia prosta od kolan do głowy.
Pompki na poręczach|Klatka|Schodź do komfortowej głębokości barków.
Podciąganie|Plecy|Zacznij od ściągnięcia łopatek w dół.
Ściąganie drążka|Plecy|Ciągnij łokciami w dół, nie odchylaj się mocno.
Wiosłowanie sztangą|Plecy|Tułów pochylony, plecy proste, ciągnij do brzucha.
Wiosłowanie hantlem|Plecy|Podeprzyj się o ławkę, łokieć blisko tułowia.
Wiosłowanie na wyciągu|Plecy|Klatka wysoko, bez bujania.
Superman|Plecy|Unoś ręce i nogi jednocześnie, patrz w podłogę.
Wyciskanie nad głowę|Barki|Napnij brzuch i pośladki, nie wyginaj pleców.
Wznosy bokiem|Barki|Lekki ciężar, unoś do wysokości barków.
Face pull|Barki|Ciągnij linkę do twarzy, łokcie szeroko.
Pompki pike|Barki|Biodra wysoko, głowa kieruje się przed dłonie.
Uginanie ramion|Ręce|Łokcie nieruchomo przy tułowiu.
Uginanie młotkowe|Ręce|Kciuki skierowane w górę.
Prostowanie ramion na wyciągu|Ręce|Łokcie przy tułowiu, pełny wyprost.
Dipy na krześle|Ręce|Stabilne krzesło, plecy blisko siedziska.
Deska|Brzuch|Łokcie pod barkami, nie opuszczaj bioder.|s
Deska bokiem|Brzuch|Biodra wysoko, czas na każdą stronę.|s
Dead bug|Brzuch|Lędźwie dociśnięte do podłogi.
Unoszenie nóg|Brzuch|Opuszczaj powoli, bez odrywania lędźwi.
Brzuszki|Brzuch|Unoś łopatki, nie ciągnij głowy rękami.
Mountain climbers|Kondycja|Barki nad dłońmi, równe tempo.|s
Pajacyki|Kondycja|Miękkie lądowanie.|s
Burpees|Kondycja|Pilnuj techniki, zwolnij, gdy się rozpada.
Swing z kettlem|Kondycja|Ruch z bioder, nie z ramion.`.split('\n').map(r=>{const[n,g,t,u]=r.split('|');return{n,g,t,u:u||''}});

const PLANS=[
{id:'fa',name:'Całe ciało A',ex:[['Przysiad ze sztangą',3,8,120],['Wyciskanie sztangi leżąc',3,8,120],['Wiosłowanie sztangą',3,10,90],['Wznosy bokiem',3,12,60],['Deska',3,40,60]]},
{id:'fb',name:'Całe ciało B',ex:[['Rumuński martwy ciąg',3,8,120],['Wyciskanie nad głowę',3,8,120],['Ściąganie drążka',3,10,90],['Wykroki',3,10,90],['Uginanie ramion',3,12,60]]},
{id:'dom',name:'W domu, bez sprzętu',ex:[['Przysiad bez obciążenia',3,15,60],['Pompki',3,10,60],['Mostek biodrowy',3,15,60],['Superman',3,12,45],['Deska',3,30,45],['Pajacyki',3,40,45]]}
].map(p=>({...p,ex:p.ex.map(([n,s,r,rest])=>({n,s,r,rest}))}));

const TEMPLATE=[['07:00','Pobudka i szklanka wody','task'],['07:30','Śniadanie','meal',0],['10:30','Woda','water'],['13:00','Obiad','meal',1],['15:30','Spacer','task'],['16:30','Przekąska','meal',3],['18:00','Trening','train',null,[1,3,5]],['19:30','Kolacja','meal',2],['22:30','Czas spać','sleep']].map(([t,name,type,meal,days],i)=>({id:'t'+i,t,name,type,meal:meal??null,days:days||[0,1,2,3,4,5,6]}));
