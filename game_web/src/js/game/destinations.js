/* ============ ĐIỂM ĐẾN: 3 THẾ GIỚI × 100 CỬA ============
   Thế giới 1 – Trái Đất (cửa 1–100), Thế giới 2 – Hệ Mặt Trời (cửa 101–200), Thế giới 3 – Vũ trụ (cửa 201–300).
   Mỗi thế giới có 101 điểm: điểm 0 là nơi xuất phát, cửa thứ k bay từ điểm k-1 đến điểm k.
   Trái Đất: mỗi dòng "Tên VN|Tên EN|Nước VN|Nước EN|cờ|ICAO|Sân bay VN|Sân bay EN|Bạn có biết (VN)|Did you know (EN)".
     Để trống ICAO = nơi không có sân bay thật → game chỉ hiện tên.
   Vũ trụ: mỗi dòng "Tên VN|Tên EN|biểu tượng|Bạn có biết (VN)|Did you know (EN)".
   Thêm/sửa điểm đến: sửa đúng dòng tương ứng (giữ đủ 101 dòng mỗi thế giới). */
const CHAPTERS={
 vn:{n:'Việt Nam',n_en:'Vietnam',ic:'🇻🇳'},asia:{n:'Châu Á',n_en:'Asia',ic:'🌏'},eu:{n:'Châu Âu',n_en:'Europe',ic:'🌍'},af:{n:'Châu Phi',n_en:'Africa',ic:'🌍'},
 am:{n:'Châu Mỹ',n_en:'The Americas',ic:'🌎'},oc:{n:'Châu Đại Dương & Nam Cực',n_en:'Oceania & Antarctica',ic:'🏝️'},
 moon:{n:'Quỹ đạo Trái Đất & Mặt Trăng',n_en:'Earth orbit & the Moon',ic:'🌙'},inner:{n:'Mặt Trời & các hành tinh đá',n_en:'The Sun & rocky planets',ic:'☀️'},belt:{n:'Tiểu hành tinh & sao chổi',n_en:'Asteroids & comets',ic:'☄️'},
 jup:{n:'Sao Mộc & các mặt trăng',n_en:'Jupiter & its moons',ic:'🟠'},sat:{n:'Sao Thổ & các mặt trăng',n_en:'Saturn & its moons',ic:'🪐'},ice:{n:'Sao Thiên Vương & Sao Hải Vương',n_en:'Uranus & Neptune',ic:'🔵'},kuiper:{n:'Vành đai Kuiper & rìa hệ Mặt Trời',n_en:'Kuiper Belt & the edge',ic:'❄️'},
 stars:{n:'Các ngôi sao',n_en:'The stars',ic:'⭐'},neb:{n:'Tinh vân & sao chết',n_en:'Nebulae & dead stars',ic:'🌸'},exo:{n:'Hành tinh ngoài Hệ Mặt Trời',n_en:'Exoplanets',ic:'🪐'},core:{n:'Cụm sao & trung tâm Ngân Hà',n_en:'Star clusters & the galactic centre',ic:'🌀'},local:{n:'Nhóm Địa Phương',n_en:'The Local Group',ic:'👪'},gal:{n:'Các thiên hà',n_en:'Galaxies',ic:'🌀'},clus:{n:'Cụm & siêu đám thiên hà',n_en:'Clusters & superclusters',ic:'🕸️'},deep:{n:'Vũ trụ xa xăm',n_en:'The deep universe',ic:'🌌'}};

const EARTH_TXT=`Hà Nội|Hanoi|Việt Nam|Vietnam|🇻🇳|VVNB|Nội Bài|Noi Bai|Văn Miếu – Quốc Tử Giám ở Hà Nội là trường đại học đầu tiên của Việt Nam, mở năm 1076.|The Temple of Literature in Hanoi housed Vietnam's first university, opened in 1076.
Hạ Long|Ha Long|Việt Nam|Vietnam|🇻🇳||||Vịnh Hạ Long có gần 2.000 hòn đảo lớn nhỏ và được UNESCO công nhận là Di sản thiên nhiên thế giới.|Ha Long Bay has nearly 2,000 islands and is a UNESCO World Natural Heritage site.
Hải Phòng|Hai Phong|Việt Nam|Vietnam|🇻🇳|VVCI|Cát Bi|Cat Bi|Hải Phòng được gọi là “thành phố hoa phượng đỏ”.|Hai Phong is known as the “city of red flame flowers”.
Điện Biên Phủ|Dien Bien Phu|Việt Nam|Vietnam|🇻🇳|VVDB|Điện Biên|Dien Bien|Chiến thắng Điện Biên Phủ diễn ra tại đây năm 1954.|The famous Battle of Dien Bien Phu took place here in 1954.
Sa Pa|Sa Pa|Việt Nam|Vietnam|🇻🇳||||Gần Sa Pa có đỉnh Fansipan cao 3.143 m, được gọi là “nóc nhà Đông Dương”.|Near Sa Pa is Fansipan, 3,143 m high, called the “Roof of Indochina”.
Vinh|Vinh|Việt Nam|Vietnam|🇻🇳|VVVH|Vinh|Vinh|Làng Sen, quê nội của Chủ tịch Hồ Chí Minh, ở huyện Nam Đàn gần thành phố Vinh.|Sen village, President Ho Chi Minh's home village, is in Nam Dan near Vinh.
Đồng Hới|Dong Hoi|Việt Nam|Vietnam|🇻🇳|VVDH|Đồng Hới|Dong Hoi|Gần Đồng Hới là hang Sơn Đoòng – hang động tự nhiên lớn nhất thế giới.|Near Dong Hoi is Son Doong – the largest natural cave in the world.
Huế|Hue|Việt Nam|Vietnam|🇻🇳|VVPB|Phú Bài|Phu Bai|Huế từng là kinh đô triều Nguyễn; Quần thể di tích Cố đô Huế là di sản thế giới đầu tiên của Việt Nam (1993).|Hue was the Nguyen dynasty capital; its monuments became Vietnam's first World Heritage site in 1993.
Đà Nẵng|Da Nang|Việt Nam|Vietnam|🇻🇳|VVDN|Đà Nẵng|Da Nang|Cầu Rồng ở Đà Nẵng dài 666 m, cuối tuần con rồng còn phun lửa và phun nước.|The Dragon Bridge in Da Nang is 666 m long, and at weekends the dragon breathes fire and water.
Hội An|Hoi An|Việt Nam|Vietnam|🇻🇳||||Phố cổ Hội An là Di sản văn hóa thế giới từ năm 1999, nổi tiếng với Chùa Cầu.|Hoi An Ancient Town has been a World Heritage site since 1999 and is famous for its Covered Bridge.
Quy Nhơn|Quy Nhon|Việt Nam|Vietnam|🇻🇳|VVPC|Phù Cát|Phu Cat|Quy Nhơn có Kỳ Co, Eo Gió – những bãi biển và mỏm đá rất đẹp.|Quy Nhon has beautiful beaches and cliffs such as Ky Co and Eo Gio.
Buôn Ma Thuột|Buon Ma Thuot|Việt Nam|Vietnam|🇻🇳|VVBM|Buôn Ma Thuột|Buon Ma Thuot|Buôn Ma Thuột được mệnh danh là “thủ phủ cà phê” của Việt Nam.|Buon Ma Thuot is known as Vietnam's “coffee capital”.
Nha Trang|Nha Trang|Việt Nam|Vietnam|🇻🇳||||Viện Hải dương học Nha Trang xây từ năm 1922, trưng bày hàng nghìn loài sinh vật biển.|Nha Trang's Oceanographic Institute, founded in 1922, displays thousands of sea creatures.
Đà Lạt|Da Lat|Việt Nam|Vietnam|🇻🇳|VVDL|Liên Khương|Lien Khuong|Đà Lạt ở độ cao khoảng 1.500 m nên mát mẻ quanh năm.|Da Lat sits about 1,500 m above sea level, so it is cool all year round.
TP. Hồ Chí Minh|Ho Chi Minh City|Việt Nam|Vietnam|🇻🇳|VVTS|Tân Sơn Nhất|Tan Son Nhat|TP. Hồ Chí Minh là thành phố đông dân nhất Việt Nam, với hơn 9 triệu người.|Ho Chi Minh City is Vietnam's most populous city, with more than 9 million people.
Cần Thơ|Can Tho|Việt Nam|Vietnam|🇻🇳|VVCT|Cần Thơ|Can Tho|Ở chợ nổi Cái Răng, người ta mua bán ngay trên thuyền giữa sông.|At Cai Rang floating market, people buy and sell from boats on the river.
Côn Đảo|Con Dao|Việt Nam|Vietnam|🇻🇳|VVCS|Côn Đảo|Con Dao|Côn Đảo là nơi rùa biển lên bờ đẻ trứng nhiều nhất Việt Nam.|Con Dao is the most important sea-turtle nesting area in Vietnam.
Phú Quốc|Phu Quoc|Việt Nam|Vietnam|🇻🇳|VVPQ|Phú Quốc|Phu Quoc|Phú Quốc là hòn đảo lớn nhất Việt Nam, rộng khoảng 589 km².|Phu Quoc is Vietnam's largest island, about 589 km² in area.
Viêng Chăn|Vientiane|Lào|Laos|🇱🇦|VLVT|Wattay|Wattay|Thạt Luổng – ngôi tháp vàng – là biểu tượng của nước Lào.|Pha That Luang, the golden stupa, is the symbol of Laos.
Bangkok|Bangkok|Thái Lan|Thailand|🇹🇭|VTBS|Suvarnabhumi|Suvarnabhumi|Tên đầy đủ của Bangkok bằng tiếng Thái là một trong những tên thành phố dài nhất thế giới.|Bangkok's full name in Thai is one of the longest city names in the world.
Kuala Lumpur|Kuala Lumpur|Malaysia|Malaysia|🇲🇾|WMKK|Quốc tế Kuala Lumpur|Kuala Lumpur International|Tháp đôi Petronas cao 452 m, từng là tòa nhà cao nhất thế giới (1998–2004).|The Petronas Twin Towers are 452 m tall and were the world's tallest buildings from 1998 to 2004.
Singapore|Singapore|Singapore|Singapore|🇸🇬|WSSS|Changi|Changi|Sân bay Changi có thác nước trong nhà cao nhất thế giới, cao 40 m.|Changi Airport has the world's tallest indoor waterfall, 40 m high.
Jakarta|Jakarta|Indonesia|Indonesia|🇮🇩|WIII|Soekarno–Hatta|Soekarno–Hatta|Indonesia là quốc gia quần đảo lớn nhất thế giới với hơn 17.000 hòn đảo.|Indonesia is the world's largest archipelago country, with more than 17,000 islands.
Bali|Bali|Indonesia|Indonesia|🇮🇩|WADD|Ngurah Rai|Ngurah Rai|Bali được gọi là “Đảo của các vị thần” vì có hàng nghìn ngôi đền.|Bali is called the “Island of the Gods” because it has thousands of temples.
Manila|Manila|Philippines|Philippines|🇵🇭|RPLL|Ninoy Aquino|Ninoy Aquino|Philippines có hơn 7.000 hòn đảo.|The Philippines has more than 7,000 islands.
Hồng Kông|Hong Kong|Trung Quốc|China|🇭🇰|VHHH|Hồng Kông|Hong Kong|Hồng Kông là một trong những nơi có nhiều nhà chọc trời nhất thế giới.|Hong Kong has one of the largest numbers of skyscrapers in the world.
Thượng Hải|Shanghai|Trung Quốc|China|🇨🇳|ZSPD|Phố Đông|Pudong|Tàu đệm từ Thượng Hải chạy tới 300 km/h, nối sân bay Phố Đông với thành phố.|The Shanghai Maglev runs at up to 300 km/h between Pudong Airport and the city.
Bắc Kinh|Beijing|Trung Quốc|China|🇨🇳|ZBAA|Thủ đô Bắc Kinh|Beijing Capital|Vạn Lý Trường Thành dài hơn 20.000 km – gấp khoảng 12 lần chiều dài Việt Nam từ Bắc vào Nam.|The Great Wall is more than 20,000 km long – about 12 times the length of Vietnam.
Ulaanbaatar|Ulaanbaatar|Mông Cổ|Mongolia|🇲🇳|ZMCK|Thành Cát Tư Hãn|Chinggis Khaan|Ulaanbaatar là thủ đô lạnh nhất thế giới.|Ulaanbaatar is the coldest capital city in the world.
Seoul|Seoul|Hàn Quốc|South Korea|🇰🇷|RKSI|Incheon|Incheon|Chữ Hàn (Hangul) do vua Sejong cho tạo ra năm 1443.|The Korean alphabet, Hangul, was created by King Sejong in 1443.
Tokyo|Tokyo|Nhật Bản|Japan|🇯🇵|RJTT|Haneda|Haneda|Núi Phú Sĩ cao 3.776 m, là ngọn núi cao nhất Nhật Bản.|Mount Fuji is 3,776 m high – the tallest mountain in Japan.
Osaka|Osaka|Nhật Bản|Japan|🇯🇵|RJBB|Kansai|Kansai|Sân bay Kansai được xây trên một hòn đảo nhân tạo ngoài biển.|Kansai Airport was built on an artificial island in the sea.
Kathmandu|Kathmandu|Nepal|Nepal|🇳🇵|VNKT|Tribhuvan|Tribhuvan|Nepal có đỉnh Everest cao 8.849 m – cao nhất thế giới.|Nepal is home to Mount Everest, 8,849 m – the highest mountain on Earth.
New Delhi|New Delhi|Ấn Độ|India|🇮🇳|VIDP|Indira Gandhi|Indira Gandhi|Các chữ số 0, 1, 2, … 9 mà ta dùng hằng ngày có nguồn gốc từ Ấn Độ cổ.|The digits 0, 1, 2, … 9 we use every day come from ancient India.
Mumbai|Mumbai|Ấn Độ|India|🇮🇳|VABB|Chhatrapati Shivaji Maharaj|Chhatrapati Shivaji Maharaj|Mumbai là quê hương của điện ảnh Bollywood, làm ra rất nhiều phim mỗi năm.|Mumbai is home to Bollywood, which makes a huge number of films every year.
Colombo|Colombo|Sri Lanka|Sri Lanka|🇱🇰|VCBI|Bandaranaike|Bandaranaike|Sri Lanka là một trong những nước xuất khẩu chè lớn nhất thế giới.|Sri Lanka is one of the world's biggest tea exporters.
Malé|Malé|Maldives|Maldives|🇲🇻|VRMM|Velana|Velana|Maldives là quốc gia thấp nhất thế giới, phần lớn đất chỉ cao hơn mặt biển khoảng 1 m.|The Maldives is the world's lowest country – most land is only about 1 m above sea level.
Dubai|Dubai|UAE|UAE|🇦🇪|OMDB|Dubai|Dubai|Tòa nhà Burj Khalifa ở Dubai cao 828 m, cao nhất thế giới.|The Burj Khalifa in Dubai is 828 m tall – the tallest building in the world.
Doha|Doha|Qatar|Qatar|🇶🇦|OTHH|Hamad|Hamad|Qatar đã tổ chức World Cup bóng đá năm 2022.|Qatar hosted the 2022 FIFA World Cup.
Astana|Astana|Kazakhstan|Kazakhstan|🇰🇿|UACC|Nursultan Nazarbayev|Nursultan Nazarbayev|Kazakhstan là quốc gia không giáp biển rộng nhất thế giới.|Kazakhstan is the largest landlocked country in the world.
Istanbul|Istanbul|Thổ Nhĩ Kỳ|Türkiye|🇹🇷|LTFM|Istanbul|Istanbul|Istanbul nằm trên cả hai châu lục: châu Âu và châu Á.|Istanbul lies on two continents: Europe and Asia.
Athens|Athens|Hy Lạp|Greece|🇬🇷|LGAV|Eleftherios Venizelos|Eleftherios Venizelos|Thế vận hội cổ đại bắt đầu ở Hy Lạp từ năm 776 trước Công nguyên.|The ancient Olympic Games began in Greece in 776 BC.
Rome|Rome|Ý|Italy|🇮🇹|LIRF|Fiumicino|Fiumicino|Người La Mã cổ dùng chữ số I, V, X, L, C… – chính là cách ta viết thế kỉ XXI.|Ancient Romans used the numerals I, V, X, L, C… – the same ones we use to write the 21st century (XXI).
Venice|Venice|Ý|Italy|🇮🇹|LIPZ|Marco Polo|Marco Polo|Venice có khoảng 400 cây cầu, người dân đi lại bằng thuyền trên các con kênh.|Venice has about 400 bridges and people travel by boat along its canals.
Zurich|Zurich|Thụy Sĩ|Switzerland|🇨🇭|LSZH|Zurich|Zurich|Thụy Sĩ nổi tiếng với đồng hồ, sô-cô-la và dãy núi Alps.|Switzerland is famous for watches, chocolate and the Alps.
Vienna|Vienna|Áo|Austria|🇦🇹|LOWW|Vienna|Vienna|Nhà soạn nhạc Mozart từng sống và làm việc ở Vienna.|The composer Mozart lived and worked in Vienna.
Praha|Prague|Séc|Czechia|🇨🇿|LKPR|Václav Havel|Václav Havel|Đồng hồ thiên văn ở Praha đã chạy hơn 600 năm (từ năm 1410).|Prague's astronomical clock has been working for over 600 years (since 1410).
Moskva|Moscow|Nga|Russia|🇷🇺|UUEE|Sheremetyevo|Sheremetyevo|Nga là quốc gia rộng nhất thế giới, trải dài qua 11 múi giờ.|Russia is the largest country in the world and spans 11 time zones.
Stockholm|Stockholm|Thụy Điển|Sweden|🇸🇪|ESSA|Arlanda|Arlanda|Hầu hết các giải Nobel được trao ở Stockholm vào ngày 10 tháng 12 hằng năm.|Most Nobel Prizes are awarded in Stockholm on 10 December each year.
Oslo|Oslo|Na Uy|Norway|🇳🇴|ENGM|Oslo|Oslo|Ở miền bắc Na Uy có thể ngắm cực quang – những dải ánh sáng xanh nhảy múa trên trời.|In northern Norway you can see the aurora – green lights dancing in the sky.
Copenhagen|Copenhagen|Đan Mạch|Denmark|🇩🇰|EKCH|Copenhagen|Copenhagen|Đồ chơi LEGO được sáng tạo ở Đan Mạch.|LEGO toys were invented in Denmark.
Berlin|Berlin|Đức|Germany|🇩🇪|EDDB|Berlin Brandenburg|Berlin Brandenburg|Bức tường Berlin chia đôi thành phố từ năm 1961 đến năm 1989.|The Berlin Wall divided the city from 1961 to 1989.
Amsterdam|Amsterdam|Hà Lan|Netherlands|🇳🇱|EHAM|Schiphol|Schiphol|Khoảng một phần tư diện tích Hà Lan thấp hơn mực nước biển.|About a quarter of the Netherlands lies below sea level.
Reykjavik|Reykjavik|Iceland|Iceland|🇮🇸|BIKF|Keflavík|Keflavík|Iceland có rất nhiều núi lửa và suối nước nóng.|Iceland has many volcanoes and hot springs.
Dublin|Dublin|Ireland|Ireland|🇮🇪|EIDW|Dublin|Dublin|Ireland được gọi là “Đảo Ngọc Lục Bảo” vì cỏ cây xanh quanh năm.|Ireland is called the “Emerald Isle” because it is green all year round.
London|London|Anh|United Kingdom|🇬🇧|EGLL|Heathrow|Heathrow|Kinh tuyến gốc 0° đi qua Greenwich ở London – mốc để cả thế giới tính múi giờ.|The Prime Meridian (0°) runs through Greenwich in London – the starting line for the world's time zones.
Paris|Paris|Pháp|France|🇫🇷|LFPG|Charles de Gaulle|Charles de Gaulle|Tháp Eiffel hoàn thành năm 1889 và cao khoảng 330 m.|The Eiffel Tower was completed in 1889 and is about 330 m tall.
Barcelona|Barcelona|Tây Ban Nha|Spain|🇪🇸|LEBL|Barcelona–El Prat|Barcelona–El Prat|Kiến trúc sư Gaudí đã thiết kế nhiều công trình kỳ lạ ở Barcelona, như nhà thờ Sagrada Família.|The architect Gaudí designed many amazing buildings in Barcelona, such as the Sagrada Família.
Lisbon|Lisbon|Bồ Đào Nha|Portugal|🇵🇹|LPPT|Humberto Delgado|Humberto Delgado|Năm 1497, nhà thám hiểm Vasco da Gama rời Lisbon và tìm ra đường biển đến Ấn Độ.|In 1497 explorer Vasco da Gama sailed from Lisbon and found a sea route to India.
Marrakech|Marrakech|Ma-rốc|Morocco|🇲🇦|GMMX|Menara|Menara|Gần Marrakech là dãy núi Atlas và sa mạc Sahara – sa mạc nóng lớn nhất thế giới.|Near Marrakech are the Atlas Mountains and the Sahara – the largest hot desert in the world.
Cairo|Cairo|Ai Cập|Egypt|🇪🇬|HECA|Cairo|Cairo|Kim tự tháp Kheops (Giza) đã hơn 4.500 tuổi; khi mới xây nó cao khoảng 146 m.|The Great Pyramid of Giza is over 4,500 years old; when built it was about 146 m tall.
Addis Ababa|Addis Ababa|Ethiopia|Ethiopia|🇪🇹|HAAB|Bole|Bole|Ethiopia được coi là quê hương của cây cà phê.|Ethiopia is thought to be the original home of the coffee plant.
Nairobi|Nairobi|Kenya|Kenya|🇰🇪|HKJK|Jomo Kenyatta|Jomo Kenyatta|Ở khu bảo tồn Maasai Mara (Kenya), hơn một triệu con linh dương đầu bò di cư mỗi năm.|In Kenya's Maasai Mara, over a million wildebeest migrate every year.
Kilimanjaro|Kilimanjaro|Tanzania|Tanzania|🇹🇿|HTKJ|Kilimanjaro|Kilimanjaro|Núi Kilimanjaro cao 5.895 m, là núi cao nhất châu Phi.|Mount Kilimanjaro is 5,895 m high – the tallest mountain in Africa.
Antananarivo|Antananarivo|Madagascar|Madagascar|🇲🇬|FMMI|Ivato|Ivato|Vượn cáo (lemur) chỉ sống tự nhiên ở đảo Madagascar.|Lemurs live in the wild only on the island of Madagascar.
Thác Victoria|Victoria Falls|Zimbabwe|Zimbabwe|🇿🇼|FVFA|Victoria Falls|Victoria Falls|Thác Victoria rộng khoảng 1,7 km, người dân gọi là “Khói biết sấm”.|Victoria Falls is about 1.7 km wide; locals call it “the Smoke that Thunders”.
Cape Town|Cape Town|Nam Phi|South Africa|🇿🇦|FACT|Cape Town|Cape Town|Núi Bàn ở Cape Town có đỉnh phẳng như mặt bàn.|Table Mountain in Cape Town has a top as flat as a table.
Accra|Accra|Ghana|Ghana|🇬🇭|DGAA|Kotoka|Kotoka|Ghana là một trong những nước trồng ca cao (nguyên liệu làm sô-cô-la) lớn nhất thế giới.|Ghana is one of the world's biggest growers of cocoa, used to make chocolate.
Dakar|Dakar|Senegal|Senegal|🇸🇳|GOBD|Blaise Diagne|Blaise Diagne|Dakar nằm ở điểm cực tây của lục địa châu Phi.|Dakar is at the westernmost point of mainland Africa.
Rio de Janeiro|Rio de Janeiro|Brazil|Brazil|🇧🇷|SBGL|Galeão|Galeão|Brazil có phần lớn rừng nhiệt đới Amazon – khu rừng mưa lớn nhất thế giới.|Brazil holds most of the Amazon – the largest rainforest in the world.
Buenos Aires|Buenos Aires|Argentina|Argentina|🇦🇷|SAEZ|Ezeiza|Ezeiza|Điệu nhảy tango ra đời ở Buenos Aires.|The tango dance was born in Buenos Aires.
Ushuaia|Ushuaia|Argentina|Argentina|🇦🇷|SAWH|Malvinas Argentinas|Malvinas Argentinas|Ushuaia được gọi là “thành phố tận cùng thế giới”, cửa ngõ đi Nam Cực.|Ushuaia is called the “city at the end of the world” and is a gateway to Antarctica.
Santiago|Santiago|Chile|Chile|🇨🇱|SCEL|Arturo Merino Benítez|Arturo Merino Benítez|Chile có sa mạc Atacama, một trong những nơi khô hạn nhất Trái Đất.|Chile has the Atacama Desert, one of the driest places on Earth.
Lima|Lima|Peru|Peru|🇵🇪|SPJC|Jorge Chávez|Jorge Chávez|Peru là quê hương của cây khoai tây, với hàng nghìn giống khác nhau.|Peru is the homeland of the potato, with thousands of varieties.
Cusco|Cusco|Peru|Peru|🇵🇪|SPZO|Alejandro Velasco Astete|Alejandro Velasco Astete|Gần Cusco là thành cổ Machu Picchu của người Inca, nằm trên đỉnh núi.|Near Cusco is Machu Picchu, the Inca city high in the mountains.
Quito|Quito|Ecuador|Ecuador|🇪🇨|SEQM|Mariscal Sucre|Mariscal Sucre|Đường xích đạo đi qua gần Quito, chia Trái Đất thành Bắc và Nam bán cầu.|The Equator passes near Quito, dividing Earth into the Northern and Southern Hemispheres.
Galápagos|Galápagos|Ecuador|Ecuador|🇪🇨|SEGS|Seymour|Seymour|Quần đảo Galápagos có rùa khổng lồ sống hơn 100 năm.|The Galápagos Islands have giant tortoises that live for more than 100 years.
Panama|Panama City|Panama|Panama|🇵🇦|MPTO|Tocumen|Tocumen|Kênh đào Panama nối Đại Tây Dương với Thái Bình Dương.|The Panama Canal links the Atlantic and Pacific Oceans.
La Habana|Havana|Cuba|Cuba|🇨🇺|MUHA|José Martí|José Martí|Cuba là hòn đảo lớn nhất vùng biển Caribe.|Cuba is the largest island in the Caribbean.
Cancún|Cancún|Mexico|Mexico|🇲🇽|MMUN|Cancún|Cancún|Không xa Cancún là Chichén Itzá – thành phố kim tự tháp của người Maya.|Not far from Cancún is Chichén Itzá, a Maya pyramid city.
Mexico City|Mexico City|Mexico|Mexico|🇲🇽|MMMX|Benito Juárez|Benito Juárez|Thành phố Mexico được xây trên nền một hồ nước cổ.|Mexico City was built on the bed of an ancient lake.
Miami|Miami|Hoa Kỳ|United States|🇺🇸|KMIA|Miami|Miami|Gần Miami có vườn quốc gia Everglades, nơi sống của cá sấu.|Near Miami is Everglades National Park, home to alligators.
Washington|Washington, D.C.|Hoa Kỳ|United States|🇺🇸|KIAD|Dulles|Dulles|Washington, D.C. là thủ đô của Hoa Kỳ, nơi có Nhà Trắng.|Washington, D.C. is the capital of the United States and home of the White House.
New York|New York|Hoa Kỳ|United States|🇺🇸|KJFK|John F. Kennedy|John F. Kennedy|Tượng Nữ thần Tự do là món quà của nước Pháp năm 1886, cao khoảng 93 m tính cả bệ.|The Statue of Liberty was a gift from France in 1886; with its base it is about 93 m tall.
Toronto|Toronto|Canada|Canada|🇨🇦|CYYZ|Pearson|Pearson|Tháp CN ở Toronto cao 553 m.|Toronto's CN Tower is 553 m tall.
Chicago|Chicago|Hoa Kỳ|United States|🇺🇸|KORD|O'Hare|O'Hare|Tòa nhà chọc trời đầu tiên trên thế giới được xây ở Chicago năm 1885.|The world's first skyscraper was built in Chicago in 1885.
Las Vegas|Las Vegas|Hoa Kỳ|United States|🇺🇸|KLAS|Harry Reid|Harry Reid|Không xa Las Vegas là Grand Canyon – hẻm núi sâu khoảng 1,8 km do sông Colorado tạo ra.|Not far from Las Vegas is the Grand Canyon, about 1.8 km deep, carved by the Colorado River.
Los Angeles|Los Angeles|Hoa Kỳ|United States|🇺🇸|KLAX|Los Angeles|Los Angeles|Dòng chữ HOLLYWOOD khổng lồ nằm trên đồi ở Los Angeles.|The giant HOLLYWOOD sign stands on a hill in Los Angeles.
San Francisco|San Francisco|Hoa Kỳ|United States|🇺🇸|KSFO|San Francisco|San Francisco|Cầu Cổng Vàng ở San Francisco được sơn màu cam đỏ.|San Francisco's Golden Gate Bridge is painted orange-red.
Vancouver|Vancouver|Canada|Canada|🇨🇦|CYVR|Vancouver|Vancouver|Canada có đường bờ biển dài nhất thế giới.|Canada has the longest coastline in the world.
Anchorage|Anchorage|Hoa Kỳ|United States|🇺🇸|PANC|Ted Stevens|Ted Stevens|Bang Alaska có núi Denali cao 6.190 m – cao nhất Bắc Mỹ.|Alaska has Denali, 6,190 m – the highest mountain in North America.
Honolulu|Honolulu|Hoa Kỳ|United States|🇺🇸|PHNL|Daniel K. Inouye|Daniel K. Inouye|Quần đảo Hawaii được tạo thành từ núi lửa giữa Thái Bình Dương.|Hawaii was formed by volcanoes in the middle of the Pacific Ocean.
Nadi|Nadi|Fiji|Fiji|🇫🇯|NFFN|Nadi|Nadi|Fiji gồm hơn 300 hòn đảo ở Nam Thái Bình Dương.|Fiji is made up of more than 300 islands in the South Pacific.
Auckland|Auckland|New Zealand|New Zealand|🇳🇿|NZAA|Auckland|Auckland|New Zealand là quê hương của chim kiwi – loài chim không biết bay.|New Zealand is home to the kiwi, a bird that cannot fly.
Queenstown|Queenstown|New Zealand|New Zealand|🇳🇿|NZQN|Queenstown|Queenstown|Nhảy bungee thương mại đầu tiên trên thế giới bắt đầu ở Queenstown năm 1988.|The world's first commercial bungee jump started in Queenstown in 1988.
Sydney|Sydney|Úc|Australia|🇦🇺|YSSY|Kingsford Smith|Kingsford Smith|Nhà hát Opera Sydney có mái trông như những cánh buồm khổng lồ.|The Sydney Opera House has a roof that looks like giant sails.
Melbourne|Melbourne|Úc|Australia|🇦🇺|YMML|Melbourne|Melbourne|Melbourne có mạng lưới xe điện (tram) lớn nhất thế giới.|Melbourne has the largest tram network in the world.
Uluru|Uluru|Úc|Australia|🇦🇺|YAYE|Ayers Rock|Ayers Rock|Uluru là khối đá sa thạch khổng lồ, đỏ rực lúc hoàng hôn.|Uluru is a giant sandstone rock that glows red at sunset.
Cairns|Cairns|Úc|Australia|🇦🇺|YBCS|Cairns|Cairns|Gần Cairns là rạn san hô Great Barrier Reef – lớn nhất thế giới.|Near Cairns is the Great Barrier Reef – the largest coral reef system in the world.
Perth|Perth|Úc|Australia|🇦🇺|YPPH|Perth|Perth|Perth là một trong những thành phố lớn nằm biệt lập nhất thế giới.|Perth is one of the most isolated big cities in the world.
Nam Cực|Antarctica|||🇦🇶||||Nam Cực là châu lục lạnh nhất, từng đo được −89,2°C vào năm 1983.|Antarctica is the coldest continent – it once measured −89.2°C, in 1983.`;

const SOLAR_TXT=`Trái Đất|Earth|🌍|Trái Đất là hành tinh duy nhất ta biết có sự sống.|Earth is the only planet we know of that has life.
Đường Kármán|Kármán line|🚀|Đường Kármán ở độ cao 100 km thường được coi là ranh giới giữa bầu trời và vũ trụ.|The Kármán line, 100 km up, is often called the edge of space.
Vệ tinh Vinasat-1|Vinasat-1 satellite|🛰️|Vinasat-1 là vệ tinh viễn thông đầu tiên của Việt Nam, phóng năm 2008.|Vinasat-1, launched in 2008, was Vietnam's first communications satellite.
Trạm vũ trụ ISS|ISS space station|🛰️|Trạm ISS bay quanh Trái Đất ở độ cao khoảng 400 km, mỗi vòng mất khoảng 90 phút.|The ISS orbits Earth about 400 km up, taking about 90 minutes per lap.
Trạm Thiên Cung|Tiangong station|🛰️|Trạm vũ trụ Thiên Cung của Trung Quốc được hoàn thành năm 2022.|China's Tiangong space station was completed in 2022.
Kính Hubble|Hubble Telescope|🔭|Kính Hubble bay quanh Trái Đất từ năm 1990 và đã thực hiện hơn 1,5 triệu lần quan sát.|Hubble has orbited Earth since 1990 and made more than 1.5 million observations.
Mặt Trăng|The Moon|🌕|Mặt Trăng cách Trái Đất khoảng 384.000 km.|The Moon is about 384,000 km from Earth.
Biển Yên Tĩnh|Sea of Tranquility|👣|Ngày 20/7/1969, Neil Armstrong là người đầu tiên đặt chân lên Mặt Trăng tại đây.|On 20 July 1969 Neil Armstrong became the first person to walk on the Moon here.
Hố Tycho|Tycho crater|🌑|Hố Tycho rộng khoảng 85 km, có những tia sáng tỏa ra nhìn thấy cả từ Trái Đất.|Tycho crater is about 85 km wide, with bright rays you can see from Earth.
Mặt khuất Mặt Trăng|Far side of the Moon|🌘|Năm 2019, tàu Hằng Nga 4 lần đầu hạ cánh ở mặt khuất của Mặt Trăng.|In 2019 Chang'e 4 made the first landing on the far side of the Moon.
Hố Shackleton|Shackleton crater|🧊|Hố Shackleton ở cực nam Mặt Trăng luôn chìm trong bóng tối và có thể chứa băng.|Shackleton crater at the Moon's south pole is always in shadow and may hold ice.
Kính James Webb|James Webb Telescope|🔭|Kính James Webb ở cách Trái Đất khoảng 1,5 triệu km, phóng năm 2021.|The James Webb Telescope sits about 1.5 million km from Earth; it launched in 2021.
Sao Kim|Venus|🟡|Sao Kim là hành tinh nóng nhất, khoảng 465°C – đủ làm chảy chì.|Venus is the hottest planet – about 465°C, hot enough to melt lead.
Sao Thủy|Mercury|🌑|Sao Thủy nhỏ nhất và gần Mặt Trời nhất; một năm ở đó chỉ dài 88 ngày.|Mercury is the smallest planet and closest to the Sun; its year lasts only 88 days.
Tàu Parker|Parker Solar Probe|🚀|Tàu Parker là vật thể nhanh nhất con người từng chế tạo và bay gần Mặt Trời nhất.|The Parker Solar Probe is the fastest human-made object and has flown closest to the Sun.
Mặt Trời|The Sun|☀️|Mặt Trời lớn đến mức chứa được khoảng 1,3 triệu Trái Đất.|The Sun is so big that about 1.3 million Earths could fit inside it.
Sao Hỏa|Mars|🔴|Sao Hỏa có màu đỏ vì đất đá chứa nhiều gỉ sắt.|Mars is red because its soil contains a lot of rusty iron.
Phobos|Phobos|🥔|Phobos đang tiến dần về phía Sao Hỏa và vài chục triệu năm nữa sẽ vỡ ra.|Phobos is slowly spiralling towards Mars and will break apart in tens of millions of years.
Deimos|Deimos|🌑|Deimos là mặt trăng nhỏ của Sao Hỏa, chỉ rộng khoảng 12 km.|Deimos, a small moon of Mars, is only about 12 km across.
Núi Olympus Mons|Olympus Mons|🌋|Núi Olympus Mons trên Sao Hỏa cao khoảng 22 km, gấp hơn 2 lần đỉnh Everest.|Olympus Mons on Mars is about 22 km high – more than twice the height of Everest.
Valles Marineris|Valles Marineris|🏜️|Hẻm núi Valles Marineris dài khoảng 4.000 km.|The Valles Marineris canyon is about 4,000 km long.
Hố Gale|Gale crater|🤖|Xe tự hành Curiosity hạ cánh xuống hố Gale năm 2012.|The Curiosity rover landed in Gale crater in 2012.
Hố Jezero|Jezero crater|🚁|Năm 2021, trực thăng Ingenuity bay ở đây – chuyến bay có động cơ đầu tiên trên hành tinh khác.|In 2021 the Ingenuity helicopter flew here – the first powered flight on another planet.
Apophis|Apophis|☄️|Ngày 13/4/2029, tiểu hành tinh Apophis sẽ bay rất gần Trái Đất, có thể nhìn bằng mắt thường.|On 13 April 2029 the asteroid Apophis will pass very close to Earth and be visible without a telescope.
Eros|Eros|🪨|Năm 2001, tàu NEAR Shoemaker là tàu đầu tiên hạ cánh xuống một tiểu hành tinh – Eros.|In 2001 NEAR Shoemaker became the first spacecraft to land on an asteroid – Eros.
Itokawa|Itokawa|🥜|Tàu Hayabusa (Nhật Bản) lần đầu mang mẫu đất tiểu hành tinh về Trái Đất từ Itokawa năm 2010.|Japan's Hayabusa brought the first asteroid samples back to Earth from Itokawa in 2010.
Ryugu|Ryugu|💎|Tàu Hayabusa2 mang mẫu đá Ryugu về Trái Đất năm 2020.|Hayabusa2 brought rock samples from Ryugu back to Earth in 2020.
Bennu|Bennu|🪨|Tàu OSIRIS-REx mang mẫu đất đá từ Bennu về Trái Đất năm 2023.|OSIRIS-REx returned samples from Bennu to Earth in 2023.
Dimorphos|Dimorphos|🎯|Năm 2022, tàu DART cố ý đâm vào Dimorphos và làm thay đổi quỹ đạo của nó.|In 2022 the DART spacecraft crashed into Dimorphos on purpose and changed its orbit.
Vesta|Vesta|🪨|Vesta là tiểu hành tinh sáng nhất, đôi khi nhìn được bằng mắt thường.|Vesta is the brightest asteroid and can sometimes be seen without a telescope.
Ceres|Ceres|🌑|Ceres là vật thể lớn nhất trong vành đai tiểu hành tinh và là một hành tinh lùn.|Ceres is the largest object in the asteroid belt and is a dwarf planet.
Pallas|Pallas|🪨|Pallas là tiểu hành tinh thứ hai được phát hiện, năm 1802.|Pallas was the second asteroid ever discovered, in 1802.
Psyche|Psyche|🔩|Psyche có thể chứa nhiều kim loại; NASA phóng tàu đến thăm nó năm 2023.|Psyche may be rich in metal; NASA launched a spacecraft to visit it in 2023.
Ida & Dactyl|Ida & Dactyl|🌗|Năm 1993, người ta phát hiện Dactyl – mặt trăng đầu tiên được biết của một tiểu hành tinh.|In 1993 Dactyl was found – the first known moon of an asteroid.
Gaspra|Gaspra|🪨|Năm 1991, tàu Galileo chụp cận cảnh Gaspra – lần đầu ta nhìn rõ một tiểu hành tinh.|In 1991 Galileo took close-up pictures of Gaspra – our first close look at an asteroid.
Sao chổi Encke|Comet Encke|☄️|Sao chổi Encke quay quanh Mặt Trời chỉ mất khoảng 3,3 năm – một trong những chu kỳ ngắn nhất.|Comet Encke orbits the Sun in about 3.3 years – one of the shortest periods known.
Sao chổi Tempel 1|Comet Tempel 1|☄️|Năm 2005, tàu Deep Impact bắn một vật thể vào sao chổi Tempel 1 để xem bên trong.|In 2005 Deep Impact fired a probe into Comet Tempel 1 to see what is inside.
Sao Mộc|Jupiter|🟠|Sao Mộc là hành tinh lớn nhất hệ Mặt Trời, có thể chứa hơn 1.300 Trái Đất.|Jupiter is the largest planet – more than 1,300 Earths could fit inside.
Vết Đỏ Lớn|Great Red Spot|🌀|Vết Đỏ Lớn là cơn bão khổng lồ trên Sao Mộc, đã tồn tại hàng trăm năm và rộng hơn Trái Đất.|The Great Red Spot is a giant storm on Jupiter, hundreds of years old and wider than Earth.
Tàu Juno|Juno spacecraft|🛰️|Tàu Juno của NASA bay quanh Sao Mộc từ năm 2016.|NASA's Juno has been orbiting Jupiter since 2016.
Metis|Metis|🌑|Metis là mặt trăng gần Sao Mộc nhất, quay một vòng chỉ khoảng 7 giờ.|Metis is Jupiter's innermost moon and circles it in about 7 hours.
Amalthea|Amalthea|🔴|Amalthea có màu đỏ và hình thuôn dài như củ khoai.|Amalthea is reddish and long, like a potato.
Thebe|Thebe|🌑|Thebe được phát hiện nhờ ảnh của tàu Voyager 1 năm 1979.|Thebe was discovered in Voyager 1 pictures in 1979.
Io|Io|🌋|Io là thiên thể có núi lửa hoạt động mạnh nhất hệ Mặt Trời.|Io is the most volcanically active world in the Solar System.
Europa|Europa|🧊|Dưới lớp băng của Europa có thể có một đại dương nước mặn.|Under Europa's icy crust there may be an ocean of salty water.
Ganymede|Ganymede|🌑|Ganymede là mặt trăng lớn nhất hệ Mặt Trời, còn lớn hơn cả Sao Thủy.|Ganymede is the largest moon in the Solar System – bigger even than Mercury.
Callisto|Callisto|🌑|Callisto là một trong những thiên thể có nhiều hố va chạm nhất.|Callisto is one of the most heavily cratered objects in the Solar System.
Himalia|Himalia|🪨|Himalia, tìm thấy năm 1904, là mặt trăng lớn nhất trong nhóm mặt trăng nhỏ ở xa của Sao Mộc.|Himalia, found in 1904, is the largest of Jupiter's small outer moons.
Sao Thổ|Saturn|🪐|Vành đai của Sao Thổ được tạo bởi vô số mảnh băng và đá.|Saturn's rings are made of countless pieces of ice and rock.
Vành đai Sao Thổ|Saturn's rings|💍|Vành đai Sao Thổ rộng hàng trăm nghìn km nhưng nhiều chỗ chỉ dày khoảng 10 m.|Saturn's rings are hundreds of thousands of km wide but often only about 10 m thick.
Khe Cassini|Cassini Division|➖|Khe Cassini là khoảng trống lớn trong vành đai, được nhà thiên văn Cassini phát hiện năm 1675.|The Cassini Division is a big gap in the rings, discovered by Cassini in 1675.
Pan|Pan|🥟|Pan là mặt trăng nhỏ bay trong một khe của vành đai Sao Thổ, trông giống cái bánh xếp.|Pan is a tiny moon inside a gap in Saturn's rings and looks like a dumpling.
Atlas|Atlas|🛸|Atlas có một gờ quanh xích đạo nên trông giống chiếc đĩa bay.|Atlas has a ridge around its middle, so it looks like a flying saucer.
Prometheus|Prometheus|🐑|Prometheus là “mặt trăng chăn cừu”, giúp giữ vành đai F của Sao Thổ gọn gàng.|Prometheus is a “shepherd moon” that helps keep Saturn's F ring in shape.
Pandora|Pandora|🐑|Pandora cùng Prometheus chăn giữ vành đai F ở hai bên.|Pandora works with Prometheus to shepherd the F ring from both sides.
Janus & Epimetheus|Janus & Epimetheus|🔄|Janus và Epimetheus cứ khoảng 4 năm lại đổi chỗ quỹ đạo cho nhau.|Janus and Epimetheus swap orbits about every 4 years.
Mimas|Mimas|🎯|Mimas có hố va chạm Herschel khổng lồ, rộng gần bằng một phần ba mặt trăng.|Mimas has the huge Herschel crater, almost a third as wide as the moon itself.
Enceladus|Enceladus|⛲|Enceladus phun các cột nước và băng từ cực nam ra vũ trụ.|Enceladus shoots jets of water and ice into space from its south pole.
Tethys|Tethys|🌑|Tethys có hẻm núi Ithaca dài khoảng 2.000 km.|Tethys has the Ithaca Chasma canyon, about 2,000 km long.
Dione|Dione|🧊|Dione có những vách băng cao hàng trăm mét.|Dione has ice cliffs hundreds of metres high.
Rhea|Rhea|🌑|Rhea là mặt trăng lớn thứ hai của Sao Thổ.|Rhea is Saturn's second-largest moon.
Titan|Titan|🟠|Titan có bầu khí quyển dày và những hồ chứa khí mê-tan lỏng.|Titan has a thick atmosphere and lakes of liquid methane.
Hyperion|Hyperion|🧽|Hyperion xốp như bọt biển và quay lộn nhào không theo quy luật.|Hyperion looks like a sponge and tumbles chaotically.
Iapetus|Iapetus|☯️|Iapetus có hai mặt khác màu: một bên tối như than, một bên sáng như tuyết.|Iapetus has two faces: one dark as coal, the other bright as snow.
Phoebe|Phoebe|🔙|Phoebe quay quanh Sao Thổ theo chiều ngược với hầu hết các mặt trăng khác.|Phoebe orbits Saturn backwards compared with most other moons.
Sao Thiên Vương|Uranus|🔵|Sao Thiên Vương quay nghiêng gần như nằm ngang so với quỹ đạo của nó.|Uranus is tilted so far that it spins almost on its side.
Miranda|Miranda|🧩|Miranda có vách đá Verona Rupes cao khoảng 20 km – vách đá cao nhất từng biết.|Miranda has Verona Rupes, a cliff about 20 km high – the tallest known cliff.
Ariel|Ariel|✨|Ariel là mặt trăng sáng nhất của Sao Thiên Vương.|Ariel is the brightest of Uranus's moons.
Umbriel|Umbriel|🌑|Umbriel là mặt trăng tối nhất trong năm mặt trăng lớn của Sao Thiên Vương.|Umbriel is the darkest of Uranus's five large moons.
Titania|Titania|👑|Titania là mặt trăng lớn nhất của Sao Thiên Vương.|Titania is Uranus's largest moon.
Oberon|Oberon|🌑|Oberon là mặt trăng lớn ở xa Sao Thiên Vương nhất.|Oberon is the outermost of Uranus's large moons.
Puck|Puck|🌑|Puck được tàu Voyager 2 phát hiện năm 1985.|Puck was discovered by Voyager 2 in 1985.
Sao Hải Vương|Neptune|🌀|Sao Hải Vương có những cơn gió mạnh nhất hệ Mặt Trời, hơn 2.000 km/h.|Neptune has the strongest winds in the Solar System – over 2,000 km/h.
Vết Tối Lớn|Great Dark Spot|🌑|Năm 1989, Voyager 2 chụp được Vết Tối Lớn – một cơn bão khổng lồ trên Sao Hải Vương.|In 1989 Voyager 2 photographed the Great Dark Spot, a giant storm on Neptune.
Proteus|Proteus|🪨|Proteus là mặt trăng lớn thứ hai của Sao Hải Vương, có hình dạng méo mó.|Proteus is Neptune's second-largest moon and has a lumpy shape.
Triton|Triton|❄️|Triton quay ngược chiều quanh Sao Hải Vương và có những mạch phun khí nitơ.|Triton orbits Neptune backwards and has geysers of nitrogen gas.
Nereid|Nereid|🥚|Nereid có quỹ đạo rất dẹt, lúc gần lúc rất xa Sao Hải Vương.|Nereid has a very stretched orbit, sometimes near Neptune and sometimes very far.
Tàu Voyager 2|Voyager 2|🛰️|Voyager 2 là tàu duy nhất đã bay qua cả Sao Thiên Vương và Sao Hải Vương.|Voyager 2 is the only spacecraft to have visited both Uranus and Neptune.
Sao Diêm Vương|Pluto|💗|Sao Diêm Vương có một vùng băng hình trái tim tên là Tombaugh Regio.|Pluto has a heart-shaped icy region called Tombaugh Regio.
Charon|Charon|🌑|Charon to bằng khoảng một nửa Sao Diêm Vương.|Charon is about half the size of Pluto.
Nix|Nix|🌑|Nix là một mặt trăng nhỏ của Sao Diêm Vương, được phát hiện năm 2005.|Nix is a small moon of Pluto discovered in 2005.
Hydra|Hydra|🌑|Hydra là mặt trăng ở xa nhất trong các mặt trăng của Sao Diêm Vương.|Hydra is the outermost of Pluto's moons.
Tàu New Horizons|New Horizons|🛰️|Năm 2015, tàu New Horizons lần đầu chụp cận cảnh Sao Diêm Vương.|In 2015 New Horizons took the first close-up pictures of Pluto.
Arrokoth|Arrokoth|⛄|Arrokoth trông như người tuyết, là vật thể xa nhất từng được tàu vũ trụ ghé thăm (2019).|Arrokoth looks like a snowman and is the most distant object ever visited by a spacecraft (2019).
Haumea|Haumea|🥚|Haumea có hình quả trứng vì tự quay rất nhanh, khoảng 4 giờ một vòng.|Haumea is egg-shaped because it spins very fast – about once every 4 hours.
Makemake|Makemake|🌑|Makemake là hành tinh lùn mang tên một vị thần của đảo Phục Sinh.|Makemake is a dwarf planet named after a god from Easter Island.
Quaoar|Quaoar|💍|Quaoar có một vành đai ở khoảng cách mà các nhà khoa học từng nghĩ là không thể.|Quaoar has a ring at a distance scientists thought was impossible.
Orcus|Orcus|🌑|Orcus được gọi là “anti-Pluto” vì quỹ đạo của nó như ngược pha với Sao Diêm Vương.|Orcus is called the “anti-Pluto” because its orbit mirrors Pluto's.
Gonggong|Gonggong|🌊|Gonggong được đặt theo tên một vị thần nước trong truyền thuyết Trung Quốc.|Gonggong is named after a water god from Chinese legend.
Eris|Eris|⚖️|Việc tìm thấy Eris năm 2005 khiến Sao Diêm Vương được xếp lại thành hành tinh lùn.|Finding Eris in 2005 led to Pluto being reclassified as a dwarf planet.
Sao chổi Halley|Halley's Comet|☄️|Sao chổi Halley quay lại gần Trái Đất khoảng 76 năm một lần; lần tới là năm 2061.|Halley's Comet returns about every 76 years; next in 2061.
Sao chổi Hale-Bopp|Comet Hale-Bopp|☄️|Năm 1997, sao chổi Hale-Bopp sáng rực, nhìn thấy bằng mắt thường suốt hơn một năm.|In 1997 Comet Hale-Bopp was visible to the naked eye for more than a year.
Sao chổi 67P|Comet 67P|☄️|Năm 2014, tàu đổ bộ Philae lần đầu hạ cánh lên một sao chổi – 67P.|In 2014 the Philae lander made the first landing on a comet – 67P.
Sao chổi Wild 2|Comet Wild 2|☄️|Tàu Stardust mang bụi sao chổi Wild 2 về Trái Đất năm 2006.|The Stardust spacecraft brought dust from Comet Wild 2 back to Earth in 2006.
Sedna|Sedna|🔴|Sedna ở rất xa, đi hết một vòng quanh Mặt Trời mất hơn 10.000 năm.|Sedna is so far away that one trip around the Sun takes more than 10,000 years.
Tàu Pioneer 10|Pioneer 10|🛰️|Pioneer 10 mang một tấm biển vẽ hình con người, như lời chào gửi tới người ngoài hành tinh.|Pioneer 10 carries a plaque with pictures of humans, like a greeting to aliens.
Nhật quyển|Heliopause|🫧|Nhật quyển là ranh giới nơi gió Mặt Trời gặp gió giữa các vì sao.|The heliopause is where the solar wind meets the wind from interstellar space.
Tàu Voyager 1|Voyager 1|🛰️|Voyager 1 là vật thể nhân tạo xa nhất, đã ra không gian giữa các vì sao từ năm 2012.|Voyager 1 is the most distant human-made object and entered interstellar space in 2012.
Đĩa vàng Voyager|Voyager Golden Record|💿|Hai tàu Voyager mang đĩa vàng ghi âm thanh, hình ảnh và lời chào bằng 55 thứ tiếng.|Both Voyagers carry a Golden Record with sounds, pictures and greetings in 55 languages.
Đám mây Oort|Oort Cloud|☁️|Đám mây Oort được cho là quê nhà của nhiều sao chổi, ở rìa xa nhất hệ Mặt Trời.|The Oort Cloud is thought to be home to many comets at the far edge of the Solar System.
Rìa hệ Mặt Trời|Edge of the Solar System|🌌|Ánh sáng Mặt Trời phải đi hơn một năm mới tới được rìa ngoài đám mây Oort.|Sunlight takes more than a year to reach the outer edge of the Oort Cloud.`;

const GAL_TXT=`Hệ Mặt Trời|The Solar System|☀️|Hệ Mặt Trời gồm Mặt Trời, 8 hành tinh và vô số thiên thể nhỏ.|The Solar System has the Sun, 8 planets and countless smaller bodies.
Proxima Centauri|Proxima Centauri|⭐|Proxima Centauri là ngôi sao gần Mặt Trời nhất, cách khoảng 4,2 năm ánh sáng.|Proxima Centauri is the closest star to the Sun, about 4.2 light-years away.
Proxima b|Proxima b|🌍|Proxima b là hành tinh nằm trong “vùng có thể sống được” quanh Proxima Centauri.|Proxima b is a planet in the “habitable zone” of Proxima Centauri.
Alpha Centauri A & B|Alpha Centauri A & B|✨|Alpha Centauri A và B là hai ngôi sao giống Mặt Trời, quay quanh nhau.|Alpha Centauri A and B are two Sun-like stars that orbit each other.
Sao Barnard|Barnard's Star|⭐|Sao Barnard là ngôi sao “chạy” nhanh nhất trên bầu trời khi nhìn từ Trái Đất.|Barnard's Star moves across our sky faster than any other star.
Wolf 359|Wolf 359|🔴|Wolf 359 là sao lùn đỏ mờ, cách ta khoảng 7,9 năm ánh sáng.|Wolf 359 is a faint red dwarf about 7.9 light-years away.
Sao Thiên Lang|Sirius|💎|Sao Thiên Lang (Sirius) là ngôi sao sáng nhất bầu trời đêm, cách 8,6 năm ánh sáng.|Sirius is the brightest star in the night sky, 8.6 light-years away.
Sirius B|Sirius B|⚪|Sirius B là sao lùn trắng: to cỡ Trái Đất nhưng nặng gần bằng Mặt Trời.|Sirius B is a white dwarf: about Earth-sized but nearly as heavy as the Sun.
Epsilon Eridani|Epsilon Eridani|🌟|Epsilon Eridani là ngôi sao trẻ hơi giống Mặt Trời, cách ta khoảng 10,5 năm ánh sáng.|Epsilon Eridani is a young, somewhat Sun-like star about 10.5 light-years away.
Procyon|Procyon|⭐|Procyon là một trong những ngôi sao sáng nhất, thuộc chòm Tiểu Khuyển.|Procyon is one of the brightest stars, in Canis Minor, the Little Dog.
Tau Ceti|Tau Ceti|⭐|Tau Ceti là ngôi sao giống Mặt Trời ở gần ta, cách khoảng 12 năm ánh sáng.|Tau Ceti is a nearby Sun-like star about 12 light-years away.
Altair|Altair|🦅|Altair quay nhanh đến mức bị phình ra ở xích đạo.|Altair spins so fast that it bulges at its equator.
Vega|Vega|💫|Khoảng 12.000 năm nữa, Vega sẽ trở thành sao Bắc Cực.|In about 12,000 years Vega will become the North Star.
Fomalhaut|Fomalhaut|🌟|Fomalhaut được bao quanh bởi một vành bụi lớn mà kính Hubble đã chụp được.|Fomalhaut is surrounded by a large dust ring photographed by Hubble.
TRAPPIST-1|TRAPPIST-1|🪐|Ngôi sao TRAPPIST-1 có 7 hành tinh cỡ Trái Đất quay quanh.|TRAPPIST-1 has seven Earth-sized planets.
Sao Bắc Cực|Polaris|⭐|Sao Bắc Cực gần như đứng yên trên bầu trời nên giúp người xưa tìm hướng Bắc.|Polaris barely moves in our sky, so people used it to find north.
Chòm Bắc Đẩu|The Big Dipper|🥄|Bảy ngôi sao sáng của Bắc Đẩu tạo thành hình chiếc gáo múc nước.|The seven bright stars of the Big Dipper form the shape of a ladle.
Mizar & Alcor|Mizar & Alcor|👀|Cặp sao Mizar và Alcor trong chòm Đại Hùng từng được dùng để thử độ tinh mắt.|Mizar and Alcor in the Big Dipper were once used as an eyesight test.
Arcturus|Arcturus|🟠|Arcturus là sao khổng lồ cam, sáng nhất ở bán cầu bắc của bầu trời.|Arcturus is an orange giant, the brightest star in the northern celestial hemisphere.
Aldebaran|Aldebaran|👁️|Aldebaran là “con mắt đỏ” của chòm Kim Ngưu.|Aldebaran is the red “eye” of Taurus the Bull.
Sao Tua Rua|Pleiades|✨|Sao Tua Rua là một cụm sao trẻ; bằng mắt thường thấy khoảng 6–7 ngôi sao.|The Pleiades are a young star cluster; with the naked eye you can see about 6–7 stars.
Algol|Algol|😉|Algol "nháy mắt" khoảng 3 ngày một lần vì ngôi sao này che khuất ngôi sao kia.|Algol "winks" about every 3 days as one star passes in front of the other.
Sao Mira|Mira|🌗|Mira là sao biến quang: lúc sáng rõ, lúc mờ hẳn, theo chu kỳ gần 11 tháng.|Mira is a variable star that brightens and fades over about 11 months.
Capella|Capella|🌟|Capella thực ra gồm nhiều ngôi sao ở rất gần nhau.|Capella is actually several stars very close together.
Castor & Pollux|Castor & Pollux|👬|Castor và Pollux là hai ngôi sao “sinh đôi” của chòm Song Tử.|Castor and Pollux are the “twin” stars of Gemini.
Regulus|Regulus|🦁|Regulus là ngôi sao sáng nhất của chòm Sư Tử.|Regulus is the brightest star in Leo, the Lion.
Spica|Spica|💠|Spica, sao sáng nhất chòm Xử Nữ, thực ra là hai ngôi sao quay rất sát nhau.|Spica, the brightest star in Virgo, is really two stars orbiting very close together.
Canopus|Canopus|🌟|Canopus là ngôi sao sáng thứ hai trên bầu trời đêm.|Canopus is the second-brightest star in the night sky.
Achernar|Achernar|🥚|Achernar quay nhanh đến mức bị dẹt lại như quả trứng.|Achernar spins so fast that it is squashed into an egg shape.
Antares|Antares|❤️|Antares là sao siêu khổng lồ đỏ, “trái tim” của chòm Bọ Cạp.|Antares is a red supergiant, the “heart” of Scorpius.
Betelgeuse|Betelgeuse|🔴|Betelgeuse là sao siêu khổng lồ đỏ ở vai chòm Lạp Hộ; một ngày nào đó nó sẽ nổ thành siêu tân tinh.|Betelgeuse, a red supergiant in Orion's shoulder, will one day explode as a supernova.
Rigel|Rigel|🔵|Rigel là sao siêu khổng lồ xanh, sáng hơn Mặt Trời hàng chục nghìn lần.|Rigel is a blue supergiant tens of thousands of times brighter than the Sun.
Ba ông Sao|Orion's Belt|✨|Ba ngôi sao thẳng hàng Alnitak, Alnilam, Mintaka tạo nên “thắt lưng” của chòm Lạp Hộ.|Alnitak, Alnilam and Mintaka line up to form Orion's Belt.
Tinh vân Lạp Hộ|Orion Nebula|🌸|Tinh vân Lạp Hộ (Orion) là “vườn ươm sao”, nơi các ngôi sao mới đang hình thành.|The Orion Nebula is a “star nursery” where new stars are being born.
Tinh vân Đầu Ngựa|Horsehead Nebula|🐴|Tinh vân Đầu Ngựa là đám mây bụi tối có hình đầu ngựa.|The Horsehead Nebula is a dark dust cloud shaped like a horse's head.
Tinh vân Đầu Phù Thủy|Witch Head Nebula|🧙|Tinh vân Đầu Phù Thủy trông như khuôn mặt phù thủy nhìn nghiêng.|The Witch Head Nebula looks like a witch's face in profile.
Tinh vân Con Cua|Crab Nebula|🦀|Tinh vân Con Cua là tàn tích của một vụ nổ sao được người xưa ghi lại năm 1054.|The Crab Nebula is what remains of a star explosion recorded in 1054.
Sao xung Con Cua|Crab Pulsar|💓|Ở giữa Tinh vân Con Cua có sao xung quay khoảng 30 vòng mỗi giây.|At the heart of the Crab Nebula is a pulsar spinning about 30 times a second.
Tinh vân Chiếc Nhẫn|Ring Nebula|💍|Tinh vân Chiếc Nhẫn là lớp khí do một ngôi sao già thổi ra, trông như chiếc nhẫn.|The Ring Nebula is gas puffed out by an old star, shaped like a ring.
Tinh vân Quả Tạ|Dumbbell Nebula|🏋️|Tinh vân Quả Tạ là tinh vân hành tinh đầu tiên được phát hiện, năm 1764.|The Dumbbell Nebula was the first planetary nebula ever discovered, in 1764.
Tinh vân Mắt Mèo|Cat's Eye Nebula|🐱|Tinh vân Mắt Mèo có nhiều vòng khí đồng tâm rất đẹp.|The Cat's Eye Nebula has many beautiful rings of gas.
Tinh vân Helix|Helix Nebula|👁️|Tinh vân Helix trông giống một con mắt khổng lồ trong vũ trụ.|The Helix Nebula looks like a giant eye in space.
Tinh vân Con Bướm|Butterfly Nebula|🦋|Tinh vân Con Bướm có hai “cánh” khí trải rộng hai bên.|The Butterfly Nebula has two “wings” of gas spreading out.
Tinh vân Con Kiến|Ant Nebula|🐜|Tinh vân Con Kiến có hình giống đầu và thân một con kiến.|The Ant Nebula looks like the head and body of an ant.
Tinh vân Boomerang|Boomerang Nebula|🥶|Tinh vân Boomerang là nơi lạnh nhất từng đo được trong vũ trụ, khoảng −272 °C.|The Boomerang Nebula is the coldest known place in the universe, about −272 °C.
Tinh vân Đại Bàng|Eagle Nebula|🦅|Tinh vân Đại Bàng có “Những cột trụ sáng tạo” nổi tiếng do Hubble chụp năm 1995.|The Eagle Nebula contains the famous “Pillars of Creation”, photographed by Hubble in 1995.
Tinh vân Omega|Omega Nebula|🦢|Tinh vân Omega còn được gọi là Tinh vân Thiên Nga vì trông giống con thiên nga.|The Omega Nebula is also called the Swan Nebula because it looks like a swan.
Tinh vân Trifid|Trifid Nebula|🔱|Các dải bụi tối chia Tinh vân Trifid thành ba phần.|Dark dust lanes split the Trifid Nebula into three parts.
Tinh vân Đầm Phá|Lagoon Nebula|🌊|Tinh vân Đầm Phá đủ sáng để thấy bằng mắt thường ở nơi trời tối.|The Lagoon Nebula is bright enough to see with the naked eye from a dark place.
Tinh vân Hoa Hồng|Rosette Nebula|🌹|Tinh vân Hoa Hồng trông như một bông hồng đỏ khổng lồ.|The Rosette Nebula looks like a giant red rose.
Tinh vân Trái Tim|Heart Nebula|💗|Tinh vân Trái Tim trong chòm Thiên Hậu có hình trái tim.|The Heart Nebula in Cassiopeia is shaped like a heart.
Tinh vân Bắc Mỹ|North America Nebula|🗺️|Tinh vân Bắc Mỹ có hình giống lục địa Bắc Mỹ.|The North America Nebula is shaped like the North American continent.
Tinh vân Mạng Che|Veil Nebula|🕸️|Tinh vân Mạng Che là tàn tích của một siêu tân tinh nổ cách đây hàng nghìn năm.|The Veil Nebula is the remains of a supernova that exploded thousands of years ago.
Tinh vân Carina|Carina Nebula|🏞️|Ảnh “Vách đá vũ trụ” trong tinh vân Carina là một trong những ảnh đầu tiên của kính James Webb (2022).|The “Cosmic Cliffs” in the Carina Nebula were among the first James Webb images (2022).
Eta Carinae|Eta Carinae|💥|Eta Carinae là ngôi sao khổng lồ từng bùng sáng bất ngờ vào những năm 1840.|Eta Carinae is a giant star that suddenly flared up in the 1840s.
Cassiopeia A|Cassiopeia A|💫|Ánh sáng từ vụ nổ sao tạo ra Cassiopeia A đến Trái Đất khoảng 340 năm trước.|Light from the star explosion that made Cassiopeia A reached Earth about 340 years ago.
Siêu tân tinh Tycho|Tycho's Supernova|💥|Năm 1572, nhà thiên văn Tycho Brahe thấy một “ngôi sao mới” rực sáng – chính là siêu tân tinh này.|In 1572 Tycho Brahe saw a bright “new star” – this supernova.
Siêu tân tinh Kepler|Kepler's Supernova|💥|Năm 1604, Kepler quan sát siêu tân tinh này – vụ nổ sao cuối cùng trong Ngân Hà thấy được bằng mắt thường.|In 1604 Kepler observed this supernova – the last star explosion in the Milky Way seen with the naked eye.
Sao xung Vela|Vela Pulsar|💓|Sao xung Vela quay khoảng 11 vòng mỗi giây.|The Vela Pulsar spins about 11 times a second.
Sao xung đầu tiên|First pulsar|📡|Sao xung đầu tiên được nhà thiên văn Jocelyn Bell phát hiện năm 1967.|The first pulsar was discovered by astronomer Jocelyn Bell in 1967.
Sao từ SGR 1806-20|Magnetar SGR 1806-20|🧲|Năm 2004, sao từ này phát ra chớp sáng cực mạnh, ảnh hưởng tới tận bầu khí quyển Trái Đất.|In 2004 this magnetar released a huge flash that even affected Earth's upper atmosphere.
Sao neutron|Neutron star|🥄|Một thìa vật chất của sao neutron nặng tới hàng tỉ tấn.|A teaspoon of neutron-star material weighs billions of tonnes.
Cygnus X-1|Cygnus X-1|🕳️|Cygnus X-1 là một trong những hố đen đầu tiên được phát hiện.|Cygnus X-1 was one of the first black holes ever discovered.
VY Canis Majoris|VY Canis Majoris|🔴|VY Canis Majoris là một trong những ngôi sao lớn nhất từng biết.|VY Canis Majoris is one of the largest stars known.
UY Scuti|UY Scuti|🔴|UY Scuti là một trong những ngôi sao lớn nhất, rộng hơn Mặt Trời hàng trăm lần.|UY Scuti is one of the largest known stars, hundreds of times wider than the Sun.
Deneb|Deneb|🦢|Deneb là đuôi chòm Thiên Nga; ở rất xa nhưng vẫn sáng rõ vì phát sáng cực mạnh.|Deneb, the tail of Cygnus the Swan, is very far away but still bright because it shines so strongly.
Tam giác Mùa Hè|Summer Triangle|🔺|Ba ngôi sao Vega, Deneb và Altair tạo thành “Tam giác Mùa Hè”.|Vega, Deneb and Altair form the “Summer Triangle”.
Hành tinh quanh sao xung|Pulsar planets|📡|Những hành tinh ngoài Hệ Mặt Trời đầu tiên (năm 1992) lại quay quanh một sao xung.|The first planets found beyond the Solar System (in 1992) orbit a pulsar.
51 Pegasi b|51 Pegasi b|🔥|51 Pegasi b là hành tinh đầu tiên được tìm thấy quanh một ngôi sao giống Mặt Trời (1995).|51 Pegasi b was the first planet found orbiting a Sun-like star (1995).
HD 189733 b|HD 189733 b|🔵|Hành tinh màu xanh HD 189733 b có thể có mưa thủy tinh bay ngang.|The blue planet HD 189733 b may have sideways rain of glass.
WASP-12b|WASP-12b|🥚|WASP-12b ở quá gần ngôi sao nên bị kéo dài như quả trứng và đang dần bị "ăn".|WASP-12b is so close to its star that it is stretched like an egg and slowly being eaten.
55 Cancri e|55 Cancri e|🌋|55 Cancri e là hành tinh rất nóng, có thể có biển dung nham.|55 Cancri e is a scorching planet that may have lava oceans.
GJ 1214 b|GJ 1214 b|🌫️|GJ 1214 b bị bao phủ bởi một lớp mây mù dày.|GJ 1214 b is wrapped in a thick haze.
Gliese 581|Gliese 581|🔴|Sao lùn đỏ Gliese 581 có ít nhất ba hành tinh quay quanh.|The red dwarf Gliese 581 has at least three planets.
Kepler-10b|Kepler-10b|🪨|Kepler-10b là hành tinh đá đầu tiên được kính Kepler xác nhận.|Kepler-10b was the first rocky planet confirmed by the Kepler telescope.
Kepler-22b|Kepler-22b|🌊|Kepler-22b là hành tinh đầu tiên Kepler tìm thấy trong vùng có thể sống được quanh một ngôi sao giống Mặt Trời.|Kepler-22b was the first planet Kepler found in the habitable zone of a Sun-like star.
Kepler-16b|Kepler-16b|🌅|Hành tinh Kepler-16b có hai mặt trời, giống trong phim khoa học viễn tưởng.|Kepler-16b orbits two suns, like a planet from a science-fiction film.
Kepler-186f|Kepler-186f|🌍|Kepler-186f là hành tinh cỡ Trái Đất đầu tiên được tìm thấy trong vùng có thể sống được (2014).|Kepler-186f was the first Earth-sized planet found in a habitable zone (2014).
Kepler-452b|Kepler-452b|🌎|Kepler-452b được gọi là “người anh họ” của Trái Đất.|Kepler-452b is nicknamed Earth's “cousin”.
TOI-700 d|TOI-700 d|🌍|TOI-700 d là hành tinh cỡ Trái Đất trong vùng có thể sống được, do kính TESS tìm ra năm 2020.|TOI-700 d is an Earth-sized planet in the habitable zone, found by TESS in 2020.
K2-18b|K2-18b|💧|Kính Webb tìm thấy khí mêtan và CO₂ trong bầu khí quyển của K2-18b.|The Webb telescope found methane and carbon dioxide in K2-18b's atmosphere.
HR 8799|HR 8799|📸|HR 8799 là một trong những hệ hành tinh đầu tiên được chụp ảnh trực tiếp.|HR 8799 was one of the first planetary systems to be photographed directly.
Beta Pictoris|Beta Pictoris|💿|Beta Pictoris có một đĩa bụi lớn, nơi các hành tinh đang hình thành.|Beta Pictoris has a big dusty disc where planets are forming.
Sao Tabby|Tabby's Star|❓|Sao Tabby mờ đi bất thường khiến các nhà khoa học tò mò; có lẽ do bụi che khuất.|Tabby's Star dims strangely, puzzling scientists; dust is the likely cause.
Cánh tay Lạp Hộ|Orion Arm|🌀|Mặt Trời nằm trên cánh tay Lạp Hộ (Orion), một nhánh nhỏ của Ngân Hà.|Our Sun sits in the Orion Arm, a small spiral arm of the Milky Way.
Cụm sao Hyades|Hyades|✨|Hyades là cụm sao mở gần Trái Đất nhất, xếp thành hình chữ V trong chòm Kim Ngưu.|The Hyades is the nearest open star cluster, forming a V shape in Taurus.
Cụm sao Tổ Ong|Beehive Cluster|🐝|Cụm sao Tổ Ong trong chòm Cự Giải trông như một đốm mờ khi nhìn bằng mắt thường.|The Beehive Cluster in Cancer looks like a faint smudge to the naked eye.
Cụm sao Đôi|Double Cluster|👯|Cụm sao Đôi trong chòm Anh Tiên gồm hai cụm sao nằm sát cạnh nhau.|The Double Cluster in Perseus is two star clusters side by side.
Cụm sao M4|Cluster M4|🔮|M4 là một trong những cụm sao cầu gần ta nhất.|M4 is one of the closest globular clusters to us.
Cụm sao M13|Cluster M13|📡|Năm 1974, con người gửi “thông điệp Arecibo” về phía cụm sao M13.|In 1974 humans sent the “Arecibo message” towards the star cluster M13.
Omega Centauri|Omega Centauri|🔮|Omega Centauri là cụm sao cầu lớn nhất Ngân Hà, có khoảng 10 triệu ngôi sao.|Omega Centauri is the Milky Way's largest globular cluster, with about 10 million stars.
Cụm sao 47 Tucanae|47 Tucanae|💎|47 Tucanae là cụm sao cầu rực rỡ, sáng thứ hai trên bầu trời.|47 Tucanae is a dazzling globular cluster, the second brightest in the sky.
Cánh tay Anh Tiên|Perseus Arm|🌀|Cánh tay Anh Tiên là một trong hai nhánh xoắn lớn của Ngân Hà.|The Perseus Arm is one of the Milky Way's two major spiral arms.
Cánh tay Nhân Mã|Sagittarius Arm|🌀|Cánh tay Nhân Mã nằm giữa Mặt Trời và trung tâm Ngân Hà.|The Sagittarius Arm lies between the Sun and the centre of the Milky Way.
Đĩa Ngân Hà|Galactic disc|💿|Phần lớn ngôi sao của Ngân Hà nằm trong một đĩa phẳng và mỏng.|Most of the Milky Way's stars lie in a thin, flat disc.
Bong bóng Fermi|Fermi Bubbles|🫧|Bong bóng Fermi là hai bóng khí khổng lồ phồng lên phía trên và phía dưới tâm Ngân Hà.|The Fermi Bubbles are two giant bubbles of gas above and below the centre of the Milky Way.
Thanh trung tâm|Galactic bar|➖|Giữa Ngân Hà có một "thanh" sao dài, nên Ngân Hà là thiên hà xoắn ốc có thanh.|The Milky Way has a long bar of stars in its middle, so it is a barred spiral galaxy.
Phần lồi trung tâm|Galactic bulge|🥚|Phần lồi ở giữa Ngân Hà chứa rất nhiều sao già xếp dày đặc.|The bulge in the middle of the Milky Way is packed with old stars.
Cụm sao Arches|Arches Cluster|🏛️|Cụm Arches gần tâm Ngân Hà là một trong những cụm sao dày đặc nhất.|The Arches Cluster near the galactic centre is one of the densest star clusters.
Sagittarius B2|Sagittarius B2|🍓|Đám mây khí Sagittarius B2 gần tâm Ngân Hà có chứa chất tạo mùi giống quả mâm xôi.|The Sagittarius B2 gas cloud near the galactic centre contains a chemical that smells like raspberries.
Hố đen Sgr A*|Sagittarius A*|🕳️|Ở trung tâm Ngân Hà có hố đen Sagittarius A*, nặng khoảng 4 triệu lần Mặt Trời; ảnh đầu tiên của nó công bố năm 2022.|At the Milky Way's centre is the black hole Sagittarius A*, about 4 million Suns heavy; its first image was released in 2022.`;
const UNI_TXT=`Ngân Hà|The Milky Way|🌌|Ngân Hà rộng khoảng 100.000 năm ánh sáng và có hàng trăm tỉ ngôi sao.|The Milky Way is about 100,000 light-years across and has hundreds of billions of stars.
Mây Magellan Lớn|Large Magellanic Cloud|☁️|Đám mây Magellan Lớn là thiên hà vệ tinh của Ngân Hà, thấy rõ từ Nam bán cầu.|The Large Magellanic Cloud is a satellite galaxy of the Milky Way, easy to see from the Southern Hemisphere.
Siêu tân tinh 1987A|Supernova 1987A|💥|Năm 1987, một ngôi sao nổ trong Đám mây Magellan Lớn – siêu tân tinh gần nhất được thấy trong gần 400 năm.|In 1987 a star exploded in the Large Magellanic Cloud – the closest supernova seen in almost 400 years.
Tinh vân Tarantula|Tarantula Nebula|🕷️|Tinh vân Tarantula là vùng sinh sao sáng nhất ở gần Ngân Hà.|The Tarantula Nebula is the brightest star-forming region near our galaxy.
R136a1|R136a1|🌟|R136a1 là ngôi sao nặng nhất từng biết, nặng khoảng 200 lần Mặt Trời.|R136a1 is the most massive star known, about 200 times the mass of the Sun.
Mây Magellan Nhỏ|Small Magellanic Cloud|☁️|Đám mây Magellan Nhỏ là thiên hà lùn ở gần Ngân Hà.|The Small Magellanic Cloud is a dwarf galaxy near the Milky Way.
Dòng Magellan|Magellanic Stream|〰️|Dòng Magellan là một dải khí dài kéo ra từ hai Đám mây Magellan.|The Magellanic Stream is a long ribbon of gas pulled out of the two Magellanic Clouds.
Thiên hà lùn Nhân Mã|Sagittarius Dwarf Galaxy|🍽️|Thiên hà lùn Nhân Mã đang bị Ngân Hà kéo xé và "nuốt" dần.|The Sagittarius Dwarf Galaxy is being pulled apart and swallowed by the Milky Way.
Thiên hà lùn Thiên Long|Draco Dwarf|🐉|Thiên hà lùn Thiên Long chứa rất nhiều vật chất tối.|The Draco Dwarf galaxy contains a lot of dark matter.
Thiên hà lùn Leo I|Leo I dwarf galaxy|🦁|Trên bầu trời, thiên hà lùn Leo I nằm rất gần ngôi sao sáng Regulus.|In the sky, the Leo I dwarf galaxy sits very close to the bright star Regulus.
Thiên hà Barnard|Barnard's Galaxy|☁️|Thiên hà Barnard là thiên hà lùn không đều trong Nhóm Địa Phương.|Barnard's Galaxy is an irregular dwarf galaxy in the Local Group.
Thiên hà IC 1613|IC 1613|☁️|IC 1613 là thiên hà lùn mờ, có rất ít bụi.|IC 1613 is a faint dwarf galaxy with very little dust.
Thiên hà Tiên Nữ|Andromeda Galaxy|🌀|Thiên hà Tiên Nữ cách ta khoảng 2,5 triệu năm ánh sáng – một trong những vật thể xa nhất thấy được bằng mắt thường.|The Andromeda Galaxy is about 2.5 million light-years away – one of the most distant things visible to the naked eye.
Thiên hà M32|Galaxy M32|🟡|M32 là thiên hà lùn nhỏ đi kèm Thiên hà Tiên Nữ.|M32 is a small dwarf galaxy that travels with Andromeda.
Thiên hà M110|Galaxy M110|🟡|M110 là một thiên hà vệ tinh khác của Thiên hà Tiên Nữ.|M110 is another satellite galaxy of Andromeda.
Thiên hà Tam Giác|Triangulum Galaxy|🔺|Thiên hà Tam Giác là thành viên lớn thứ ba của Nhóm Địa Phương.|The Triangulum Galaxy is the third-largest member of our Local Group.
Nhóm Địa Phương|Local Group|👪|Nhóm Địa Phương là “gia đình” hàng chục thiên hà, gồm Ngân Hà và Tiên Nữ.|The Local Group is a “family” of dozens of galaxies, including the Milky Way and Andromeda.
Tiên Nữ gặp Ngân Hà|Milky Way meets Andromeda|💞|Vài tỉ năm nữa, Ngân Hà và Thiên hà Tiên Nữ có thể sẽ va vào nhau và hợp thành một.|In a few billion years the Milky Way and Andromeda may collide and merge into one.
Thiên hà Maffei 1|Maffei 1|🌫️|Maffei 1 ở khá gần nhưng bị bụi Ngân Hà che khuất, mãi đến năm 1968 mới được phát hiện.|Maffei 1 is fairly close but hidden by Milky Way dust, so it was only found in 1968.
Thiên hà IC 342|IC 342|🙈|IC 342 được gọi là "Thiên hà ẩn" vì nằm sau lớp bụi của Ngân Hà.|IC 342 is called the "Hidden Galaxy" because it sits behind the Milky Way's dust.
Thiên hà Bode|Bode's Galaxy|🌀|Thiên hà Bode (M81) là thiên hà xoắn ốc sáng, đẹp trong chòm Đại Hùng.|Bode's Galaxy (M81) is a bright, beautiful spiral in Ursa Major.
Thiên hà Xì Gà|Cigar Galaxy|💨|Thiên hà Xì Gà (M82) sinh sao mới nhanh hơn Ngân Hà khoảng 10 lần.|The Cigar Galaxy (M82) makes new stars about ten times faster than the Milky Way.
Thiên hà Xoáy Nước|Whirlpool Galaxy|🌀|Thiên hà Xoáy Nước đang “kéo tay” một thiên hà nhỏ hơn bên cạnh.|The Whirlpool Galaxy is tugging on a smaller neighbouring galaxy.
Thiên hà Chong Chóng|Pinwheel Galaxy|🌬️|Thiên hà Chong Chóng lớn gần gấp đôi Ngân Hà.|The Pinwheel Galaxy is nearly twice as wide as the Milky Way.
Thiên hà Hướng Dương|Sunflower Galaxy|🌻|Thiên hà Hướng Dương (M63) có các nhánh xoắn trông như cánh hoa hướng dương.|The Sunflower Galaxy (M63) has arms that look like sunflower petals.
Thiên hà Mắt Đen|Black Eye Galaxy|👁️|Thiên hà Mắt Đen có một dải bụi tối trông như con mắt bị thâm.|The Black Eye Galaxy has a dark dust band that looks like a bruised eye.
Thiên hà Sombrero|Sombrero Galaxy|🎩|Thiên hà Sombrero có dải bụi tối trông như vành chiếc mũ.|The Sombrero Galaxy has a dark dust lane like the brim of a hat.
Thiên hà Cây Kim|Needle Galaxy|🪡|Thiên hà Cây Kim (NGC 4565) nằm nghiêng nên trông mỏng như cây kim.|The Needle Galaxy (NGC 4565) is seen edge-on, so it looks as thin as a needle.
Thiên hà Bóng Ma|Phantom Galaxy|👻|Thiên hà Bóng Ma (M74) có các nhánh xoắn rất cân đối, được kính Webb chụp năm 2022.|The Phantom Galaxy (M74) has very neat spiral arms and was imaged by Webb in 2022.
Thiên hà NGC 1300|NGC 1300|➖|NGC 1300 là thiên hà xoắn ốc có thanh rất đẹp, giống Ngân Hà.|NGC 1300 is a beautiful barred spiral galaxy, like the Milky Way.
Thiên hà M77|Galaxy M77|💡|M77 có lõi rất sáng vì hố đen ở tâm đang "ăn" khí.|M77 has a very bright core because its central black hole is feeding on gas.
Centaurus A|Centaurus A|📡|Centaurus A phun ra những luồng vật chất khổng lồ từ hố đen ở tâm.|Centaurus A shoots giant jets of matter from the black hole at its centre.
Thiên hà Râu|Antennae Galaxies|🐜|Hai thiên hà Râu đang va vào nhau, tạo ra hàng tỉ ngôi sao mới.|The two Antennae galaxies are colliding, creating billions of new stars.
Thiên hà Con Chuột|The Mice|🐭|Hai thiên hà "Con Chuột" đang va nhau và kéo ra những cái đuôi dài.|The two "Mice" galaxies are colliding and pulling out long tails.
Thiên hà Con Nòng Nọc|Tadpole Galaxy|🐸|Thiên hà Con Nòng Nọc có một cái đuôi sao dài khoảng 280.000 năm ánh sáng.|The Tadpole Galaxy has a tail of stars about 280,000 light-years long.
Thiên hà Bánh Xe|Cartwheel Galaxy|🛞|Thiên hà Bánh Xe có hình bánh xe sau khi một thiên hà nhỏ lao xuyên qua.|The Cartwheel Galaxy got its wheel shape after a smaller galaxy crashed through it.
Vật thể Hoag|Hoag's Object|⭕|Vật thể Hoag là thiên hà hình chiếc nhẫn gần như tròn hoàn hảo.|Hoag's Object is a galaxy shaped like an almost perfect ring.
Bộ Ngũ Stephan|Stephan's Quintet|🖐️|Bộ Ngũ Stephan gồm năm thiên hà trông như đang tụ họp, được kính Webb chụp năm 2022.|Stephan's Quintet is a group of five galaxies, imaged by Webb in 2022.
Arp 220|Arp 220|🎆|Arp 220 là hai thiên hà đang hợp nhất, sinh ra rất nhiều sao mới.|Arp 220 is two merging galaxies making huge numbers of new stars.
Thiên hà NGC 1052-DF2|NGC 1052-DF2|❔|NGC 1052-DF2 dường như gần như không có vật chất tối – một điều rất lạ.|NGC 1052-DF2 seems to have almost no dark matter, which is very strange.
Dragonfly 44|Dragonfly 44|🫥|Dragonfly 44 là thiên hà rất mờ, phần lớn được tạo nên từ vật chất tối.|Dragonfly 44 is a very faint galaxy made mostly of dark matter.
Thiên hà Malin 1|Malin 1|🥞|Malin 1 là thiên hà đĩa khổng lồ, mờ nhạt, rộng gấp nhiều lần Ngân Hà.|Malin 1 is a giant, faint disc galaxy many times wider than the Milky Way.
Thiên hà IC 1101|IC 1101|🐋|IC 1101 là một trong những thiên hà lớn nhất từng biết.|IC 1101 is one of the largest galaxies known.
Thiên hà M87|Galaxy M87|🕳️|Năm 2019, bức ảnh đầu tiên của một hố đen được công bố – ở tâm thiên hà M87.|In 2019 the first-ever image of a black hole was released – at the heart of galaxy M87.
Vật thể Hanny|Hanny's Voorwerp|🟢|Vật thể Hanny là đám mây khí xanh lục do một cô giáo tình nguyện phát hiện năm 2007.|Hanny's Voorwerp is a green gas cloud discovered by a volunteer schoolteacher in 2007.
Thiên hà Hạt Đậu Xanh|Green Pea galaxies|🫛|Các "thiên hà Hạt Đậu Xanh" nhỏ, màu xanh lục, do tình nguyện viên dự án Galaxy Zoo phát hiện.|The tiny green "Green Pea" galaxies were spotted by Galaxy Zoo volunteers.
Cygnus A|Cygnus A|📻|Cygnus A là một trong những nguồn sóng vô tuyến mạnh nhất trên bầu trời.|Cygnus A is one of the strongest radio sources in the sky.
Blazar|Blazars|🔦|Blazar là thiên hà có tia vật chất từ hố đen chiếu thẳng về phía Trái Đất.|A blazar is a galaxy whose black-hole jet points straight at Earth.
Cụm Xử Nữ|Virgo Cluster|🏙️|Cụm thiên hà Xử Nữ có hơn một nghìn thiên hà.|The Virgo Cluster contains more than a thousand galaxies.
Cụm Thiên Lò|Fornax Cluster|🔥|Cụm Thiên Lò là một trong những cụm thiên hà gần ta nhất.|The Fornax Cluster is one of the closest galaxy clusters to us.
Cụm Hậu Phát|Coma Cluster|💇|Cụm Hậu Phát có hàng nghìn thiên hà; tại đây năm 1933 Fritz Zwicky lần đầu nghi có vật chất tối.|The Coma Cluster has thousands of galaxies; there, in 1933, Fritz Zwicky first suspected dark matter.
Cụm Anh Tiên|Perseus Cluster|🎵|Hố đen trong Cụm Anh Tiên tạo ra "âm thanh" thấp hơn nốt Si giáng tới 57 quãng tám.|The black hole in the Perseus Cluster makes a "sound" 57 octaves below B-flat.
Siêu đám Xử Nữ|Virgo Supercluster|🏘️|Siêu đám Xử Nữ là "khu phố" chứa Nhóm Địa Phương và Cụm Xử Nữ.|The Virgo Supercluster is the "neighbourhood" holding the Local Group and the Virgo Cluster.
Siêu đám Laniakea|Laniakea Supercluster|🌊|Laniakea trong tiếng Hawaii nghĩa là “bầu trời bao la” – siêu đám thiên hà chứa Ngân Hà.|Laniakea means “immense heaven” in Hawaiian – it is the supercluster that contains the Milky Way.
Điểm Hút Lớn|Great Attractor|🧲|Điểm Hút Lớn là vùng có lực hấp dẫn kéo Ngân Hà và nhiều thiên hà khác về phía nó.|The Great Attractor is a region whose gravity pulls the Milky Way and many other galaxies towards it.
Siêu đám Shapley|Shapley Supercluster|🏙️|Siêu đám Shapley là một trong những tập hợp thiên hà nặng nhất gần ta.|The Shapley Supercluster is one of the most massive gatherings of galaxies near us.
Khoảng Trống Địa Phương|Local Void|⚪|Ngân Hà nằm ở rìa một vùng gần như trống rỗng gọi là Khoảng Trống Địa Phương.|The Milky Way sits at the edge of a nearly empty region called the Local Void.
Khoảng Trống Mục Phu|Boötes Void|⚫|Khoảng Trống Mục Phu rộng khoảng 300 triệu năm ánh sáng mà gần như không có thiên hà.|The Boötes Void is about 300 million light-years wide with almost no galaxies.
Vạn Lý Trường Thành CfA2|CfA2 Great Wall|🧱|Năm 1989, người ta phát hiện "bức tường" thiên hà CfA2 dài hàng trăm triệu năm ánh sáng.|In 1989 astronomers found the CfA2 Great Wall of galaxies, hundreds of millions of light-years long.
Vạn Lý Trường Thành Sloan|Sloan Great Wall|🧱|Vạn Lý Trường Thành Sloan là một dải thiên hà dài hơn 1 tỉ năm ánh sáng.|The Sloan Great Wall is a band of galaxies more than a billion light-years long.
Mạng lưới vũ trụ|Cosmic web|🕸️|Các thiên hà xếp thành một mạng lưới khổng lồ gồm sợi, tường và khoảng trống.|Galaxies are arranged in a huge cosmic web of filaments, walls and voids.
Cụm Viên Đạn|Bullet Cluster|🎯|Cụm Viên Đạn là bằng chứng nổi tiếng cho “vật chất tối” mà ta không nhìn thấy.|The Bullet Cluster is famous evidence for invisible “dark matter”.
Vật chất tối|Dark matter|👻|Vật chất tối không phát sáng nhưng nặng gấp khoảng 5 lần vật chất thường.|Dark matter gives off no light but outweighs ordinary matter about 5 to 1.
Cụm El Gordo|El Gordo Cluster|🐘|El Gordo (“Ông Béo”) là một trong những cụm thiên hà nặng nhất ở rất xa.|El Gordo (“the Fat One”) is one of the most massive distant galaxy clusters known.
Cụm Pandora|Pandora's Cluster|🎁|Abell 2744 được gọi là "Cụm Pandora" vì nhiều cụm thiên hà nhỏ đã va vào nhau ở đó.|Abell 2744 is nicknamed "Pandora's Cluster" because several smaller clusters crashed together there.
Abell 1689|Abell 1689|🔍|Lực hấp dẫn của cụm Abell 1689 bẻ cong ánh sáng, giúp thấy các thiên hà xa hơn ở phía sau.|Abell 1689's gravity bends light, revealing more distant galaxies behind it.
Thấu kính hấp dẫn|Gravitational lensing|🔎|Vật rất nặng bẻ cong ánh sáng như chiếc kính lúp khổng lồ – Einstein đã dự đoán điều này.|Very massive objects bend light like a giant magnifying glass – Einstein predicted this.
Vòng Einstein|Einstein ring|💍|Khi một thiên hà xa nằm ngay sau một thiên hà gần, ánh sáng của nó có thể tạo thành một vòng tròn.|When a distant galaxy sits right behind a nearer one, its light can form a ring.
Năng lượng tối|Dark energy|🚀|Năng lượng tối khiến vũ trụ giãn nở ngày càng nhanh.|Dark energy makes the universe expand faster and faster.
Sóng hấp dẫn|Gravitational waves|〰️|Năm 2015, máy dò LIGO lần đầu "nghe" thấy sóng hấp dẫn từ hai hố đen va nhau.|In 2015 the LIGO detectors first picked up gravitational waves from two colliding black holes.
Chớp tia gamma|Gamma-ray bursts|⚡|Chớp tia gamma là những vụ nổ sáng nhất vũ trụ, chỉ kéo dài vài giây đến vài phút.|Gamma-ray bursts are the brightest explosions in the universe, lasting seconds to minutes.
Chuẩn tinh|Quasars|💡|Chuẩn tinh là lõi thiên hà cực sáng, do hố đen khổng lồ "ăn" khí tạo ra.|Quasars are super-bright galaxy cores powered by feeding giant black holes.
Chuẩn tinh 3C 273|Quasar 3C 273|💡|3C 273 là chuẩn tinh đầu tiên được xác định (1963), sáng hơn cả nghìn tỉ Mặt Trời.|3C 273 was the first quasar identified (1963) and shines brighter than a trillion Suns.
TON 618|TON 618|🕳️|TON 618 chứa một trong những hố đen nặng nhất từng biết, gấp hàng chục tỉ lần Mặt Trời.|TON 618 hosts one of the heaviest black holes known, tens of billions of times the Sun's mass.
Chuẩn tinh J0529-4351|Quasar J0529-4351|🌟|J0529-4351 là một trong những vật thể sáng nhất từng thấy, sáng gấp hơn 500 nghìn tỉ lần Mặt Trời.|J0529-4351 is one of the brightest objects ever seen, over 500 trillion times brighter than the Sun.
Chữ thập Einstein|Einstein Cross|✚|Chữ thập Einstein là một chuẩn tinh hiện ra 4 lần vì lực hấp dẫn của thiên hà bẻ cong ánh sáng.|The Einstein Cross is one quasar seen four times because a galaxy's gravity bends its light.
Hồ nước vũ trụ|Cosmic water reservoir|💧|Người ta tìm thấy một lượng nước khổng lồ quanh một chuẩn tinh cách ta khoảng 12 tỉ năm ánh sáng.|A huge reservoir of water was found around a quasar about 12 billion light-years away.
Hố đen khổng lồ|Supermassive black holes|⚫|Hầu như thiên hà lớn nào cũng có một hố đen khổng lồ ở tâm.|Almost every big galaxy has a supermassive black hole at its centre.
Kính Chân trời Sự kiện|Event Horizon Telescope|🌐|Kính Chân trời Sự kiện nối nhiều kính khắp Trái Đất và đã chụp được ảnh hố đen.|The Event Horizon Telescope links dishes around the Earth and has photographed black holes.
Kính Euclid|Euclid telescope|🗺️|Kính Euclid của châu Âu (phóng năm 2023) đang vẽ bản đồ hàng tỉ thiên hà để tìm hiểu vật chất tối.|Europe's Euclid telescope (launched in 2023) is mapping billions of galaxies to study dark matter.
Trường Sâu Hubble|Hubble Deep Field|🔍|Năm 1995, Hubble chụp một mảnh trời rất nhỏ và thấy khoảng 3.000 thiên hà.|In 1995 Hubble photographed a tiny patch of sky and found about 3,000 galaxies.
Trường Siêu Sâu Hubble|Hubble Ultra Deep Field|🔭|Ảnh Trường Siêu Sâu Hubble chứa khoảng 10.000 thiên hà.|The Hubble Ultra Deep Field contains about 10,000 galaxies.
Đài quan sát Vera Rubin|Vera Rubin Observatory|🏔️|Đài quan sát Vera Rubin ở Chile chụp toàn bộ bầu trời phía nam vài đêm một lần.|The Vera Rubin Observatory in Chile photographs the whole southern sky every few nights.
Trường Sâu của Webb|Webb's First Deep Field|🖼️|Năm 2022, kính Webb công bố ảnh trường sâu đầu tiên với hàng nghìn thiên hà.|In 2022 Webb released its first deep field image, full of thousands of galaxies.
Ngôi sao Earendel|Earendel|✨|Earendel là ngôi sao đơn lẻ xa nhất từng thấy, nhờ thấu kính hấp dẫn phóng to.|Earendel is the most distant single star ever seen, magnified by gravitational lensing.
Thiên hà GN-z11|Galaxy GN-z11|🌠|GN-z11 ở rất xa; ánh sáng của nó lên đường khi vũ trụ còn rất trẻ.|GN-z11 is very far away; its light set off when the universe was very young.
Thiên hà JADES-GS-z14-0|Galaxy JADES-GS-z14-0|🌠|Đây là một trong những thiên hà xa nhất mà kính Webb tìm thấy (2024).|This is one of the most distant galaxies found by Webb (2024).
Nhìn về quá khứ|Looking back in time|⏳|Nhìn càng xa vào vũ trụ là ta nhìn về quá khứ càng xa.|The farther we look into space, the further back in time we see.
Năm ánh sáng|Light-year|📐|Một năm ánh sáng là quãng đường ánh sáng đi trong một năm – khoảng 9.460 tỉ km.|A light-year is how far light travels in a year – about 9.46 trillion km.
Dịch chuyển đỏ|Redshift|🔴|Ánh sáng từ thiên hà xa bị kéo dãn và đỏ hơn khi vũ trụ giãn nở.|Light from distant galaxies is stretched and reddened as the universe expands.
Định luật Hubble|Hubble's law|📏|Thiên hà càng xa thì càng lùi ra xa ta nhanh hơn.|The farther away a galaxy is, the faster it moves away from us.
Bụi sao trong ta|We are stardust|🌟|Phần lớn nguyên tố trong cơ thể ta được tạo ra bên trong các ngôi sao.|Most of the elements in our bodies were made inside stars.
Vũ trụ trong suốt trở lại|Reionization|🔆|Khi các ngôi sao đầu tiên bật sáng, chúng làm khí trong vũ trụ trở nên trong suốt.|When the first stars lit up, they made the gas in the universe transparent.
Những ngôi sao đầu tiên|The first stars|✨|Những ngôi sao đầu tiên ra đời khoảng vài trăm triệu năm sau Vụ Nổ Lớn.|The first stars formed a few hundred million years after the Big Bang.
Thời kỳ Tối|Cosmic Dark Ages|⚫|Trước khi có những ngôi sao đầu tiên, vũ trụ trải qua “Thời kỳ Tối” không có ánh sáng sao.|Before the first stars, the universe went through the “Dark Ages” with no starlight.
Những nguyên tử đầu tiên|The first atoms|⚛️|Khoảng 380.000 năm sau Vụ Nổ Lớn, những nguyên tử đầu tiên được hình thành.|About 380,000 years after the Big Bang, the first atoms formed.
Bức xạ nền vi sóng|Cosmic microwave background|📻|Bức xạ nền vi sóng là ánh sáng còn sót lại từ khoảng 380.000 năm sau Vụ Nổ Lớn.|The cosmic microwave background is light left over from about 380,000 years after the Big Bang.
Lạm phát vũ trụ|Cosmic inflation|💨|Ngay sau Vụ Nổ Lớn, vũ trụ có thể đã phình to cực nhanh chỉ trong chớp mắt.|Right after the Big Bang, the universe may have swelled up incredibly fast in a flash.
Vụ Nổ Lớn|The Big Bang|💥|Vũ trụ bắt đầu từ Vụ Nổ Lớn khoảng 13,8 tỉ năm trước.|The universe began with the Big Bang about 13.8 billion years ago.
Vũ trụ giãn nở|The expanding universe|🎈|Vũ trụ vẫn đang giãn nở – các thiên hà xa đang lùi ra xa chúng ta.|The universe is still expanding – distant galaxies are moving away from us.
Rìa vũ trụ quan sát được|Edge of the observable universe|🌌|Phần vũ trụ ta có thể quan sát rộng khoảng 93 tỉ năm ánh sáng.|The observable universe is about 93 billion light-years across.`;

/* ---- dựng dữ liệu ---- */
const chapAt=(ranges,i)=>{for(const[k,a,b]of ranges)if(i>=a&&i<=b)return k;return ranges[ranges.length-1][0]};
function parseEarth(t){const R=[['vn',0,17],['asia',18,40],['eu',41,58],['af',59,68],['am',69,91],['oc',92,100]];const bgByChap={vn:1,asia:2,eu:3,af:2,am:1,oc:1};
 return t.trim().split('\n').map((ln,i)=>{const[city,city_en,country,country_en,flag,icao,ap,ap_en,fact,fact_en]=ln.split('|');const c=chapAt(R,i);
  return{w:0,i,c,city,city_en:city_en||city,country:country||null,country_en:country_en||null,flag,icao:icao||null,ap:ap||null,ap_en:ap_en||ap||null,bg:i===100||i%5===4?4:bgByChap[c],fact,fact_en}})}
function parseSpace(t,w,R,bg){return t.trim().split('\n').map((ln,i)=>{const[city,city_en,flag,fact,fact_en]=ln.split('|');return{w,i,c:chapAt(R,i),city,city_en:city_en||city,country:null,flag,icao:null,bg,fact,fact_en}})}
const WORLDS=[
 {id:'earth',n:'Trái Đất',n_en:'Earth',ic:'🌍',stops:parseEarth(EARTH_TXT)},
 {id:'solar',n:'Hệ Mặt Trời',n_en:'Solar System',ic:'🪐',stops:parseSpace(SOLAR_TXT,1,[['moon',0,11],['inner',12,22],['belt',23,36],['jup',37,47],['sat',48,64],['ice',65,77],['kuiper',78,100]],5)},
 {id:'gal',n:'Ngân Hà',n_en:'Milky Way',ic:'✨',stops:parseSpace(GAL_TXT,2,[['stars',0,32],['neb',33,66],['exo',67,83],['core',84,100]],7)},
 {id:'uni',n:'Vũ trụ',n_en:'Universe',ic:'🌌',stops:parseSpace(UNI_TXT,3,[['local',0,17],['gal',18,47],['clus',48,70],['deep',71,100]],6)}];
const WLEN=100,NWORLD=WORLDS.length,TOTAL_LEGS=WLEN*NWORLD;
const STOPS=WORLDS[0].stops; // giữ tương thích
const normL=l=>((l-1)%TOTAL_LEGS+TOTAL_LEGS)%TOTAL_LEGS+1;
const worldOf=l=>Math.floor((normL(l)-1)/WLEN);       // 0 Trái Đất, 1 Hệ Mặt Trời, 2 Ngân Hà, 3 Vũ trụ
const gateOf=l=>(normL(l)-1)%WLEN+1;                  // cửa 1..100 trong thế giới
const legFrom=l=>WORLDS[worldOf(l)].stops[gateOf(l)-1],legTo=l=>WORLDS[worldOf(l)].stops[gateOf(l)];
/* Tên hiển thị theo ngôn ngữ; nhãn hộ chiếu = mã ICAO, nơi không có sân bay thì hiện tên */
const cityN=s=>TX(s,'city'),countryN=s=>TX(s,'country');
const apLabel=s=>s.icao?(S.lang==='en'?`${s.icao} · ${TX(s,'ap')} Airport`:`${s.icao} · Sân bay ${TX(s,'ap')}`):cityN(s);
const route=l=>[cityN(legFrom(l)),cityN(legTo(l))];
const lapOf=l=>1;
const worldName=w=>TX(WORLDS[w],'n');
