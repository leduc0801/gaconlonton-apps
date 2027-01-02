// Bài học Địa Chính Trị (gaconlonton). Mỗi bài: 4 thẻ [ý chính, giải thích] và 2 câu đố [câu hỏi, đáp án đúng, sai, sai, giải thích].
// Nội dung trung lập, mang tính kiến thức phổ thông, viết riêng cho app. Song ngữ vi/en, cùng thứ tự đáp án.
window.BAI = window.BAI || [];
window.TUYEN = {
  nen: ["Nền tảng", "Foundations", "Các khái niệm và học thuyết kinh điển", "Core ideas and classic theories"],
  bien: ["Biển và điểm nghẽn", "Seas and chokepoints", "Những eo biển, kênh đào nuôi thương mại thế giới", "The straits and canals that carry world trade"],
  tai: ["Tài nguyên", "Resources", "Năng lượng, nước, khoáng sản, lương thực, dân số", "Energy, water, minerals, food, people"],
  cong: ["Công cụ quốc gia", "Tools of statecraft", "Ngoại giao, liên minh, thương mại, tiền tệ", "Diplomacy, alliances, trade, money"],
  su: ["Bài học lịch sử", "Lessons from history", "Những cột mốc định hình trật tự thế giới", "Milestones that shaped the world order"]
};
const B = (id, g, hinh, vi, en) => BAI.push({ id, g, hinh, vi, en });

B("dct-la-gi", "nen", "cau",
 ["Địa chính trị là gì?", [
  ["Địa lý gặp quyền lực", "Địa chính trị nghiên cứu cách vị trí, địa hình, tài nguyên và dân số ảnh hưởng tới sức mạnh và lựa chọn của các quốc gia."],
  ["Năm 1899", "Nhà khoa học chính trị người Thụy Điển Rudolf Kjellén được cho là người đặt ra từ «địa chính trị» vào khoảng năm 1899."],
  ["Bản đồ không đổi nhanh", "Chính phủ thay đổi, công nghệ thay đổi, nhưng núi, sông, biển và eo biển gần như giữ nguyên. Vì vậy các câu hỏi địa chính trị thường lặp lại qua nhiều thế kỷ."],
  ["Một lăng kính, không phải định mệnh", "Địa lý tạo ra cơ hội và giới hạn, còn con người vẫn quyết định cách dùng chúng. Các nhà nghiên cứu tránh coi địa lý là yếu tố duy nhất."]],
  [["Ai được cho là người đặt ra từ «địa chính trị»?", "Rudolf Kjellén", "Adam Smith", "Isaac Newton", "Rudolf Kjellén, nhà khoa học chính trị Thụy Điển, dùng từ này vào khoảng năm 1899."],
   ["Địa chính trị chủ yếu xem xét điều gì?", "Ảnh hưởng của địa lý tới quyền lực quốc gia", "Giá cổ phiếu hằng ngày", "Thời tiết từng tuần", "Vị trí, địa hình, tài nguyên và dân số là những chất liệu chính của môn này."]]],
 ["What is geopolitics?", [
  ["Geography meets power", "Geopolitics studies how location, terrain, resources and population shape the strength and choices of countries."],
  ["The year 1899", "Swedish political scientist Rudolf Kjellén is credited with coining the word «geopolitics» around 1899."],
  ["Maps change slowly", "Governments and technology change, but mountains, rivers, seas and straits barely move. That is why geopolitical questions keep returning over the centuries."],
  ["A lens, not destiny", "Geography creates opportunities and limits, and people still decide how to use them. Scholars avoid treating geography as the only factor."]],
  [["Who is credited with coining the word «geopolitics»?", "Rudolf Kjellén", "Adam Smith", "Isaac Newton", "Rudolf Kjellén, a Swedish political scientist, used the term around 1899."],
   ["What does geopolitics mainly look at?", "How geography shapes national power", "Daily stock prices", "Weekly weather", "Location, terrain, resources and population are the raw material of the field."]]]);

B("khong-giap-bien", "nen", "nui",
 ["Khi đất nước không có biển", [
  ["44 quốc gia", "Khoảng 44 quốc gia trên thế giới không giáp biển. Hàng hóa của họ phải đi qua lãnh thổ nước láng giềng để ra cảng."],
  ["Lớn nhất: Kazakhstan", "Kazakhstan là quốc gia không giáp biển rộng nhất thế giới, với diện tích hơn 2,7 triệu km²."],
  ["Hai lần không giáp biển", "Liechtenstein và Uzbekistan bị bao quanh toàn bộ bởi những nước cũng không giáp biển. Muốn ra biển phải qua ít nhất hai biên giới."],
  ["Chi phí cao hơn", "Vận chuyển qua nhiều biên giới làm hàng hóa đắt hơn và chậm hơn. Vì thế quan hệ với nước láng giềng có cảng rất quan trọng với các nước này."]],
  [["Quốc gia không giáp biển rộng nhất thế giới là nước nào?", "Kazakhstan", "Mông Cổ", "Thụy Sĩ", "Kazakhstan rộng hơn 2,7 triệu km², lớn nhất trong các nước không giáp biển."],
   ["Nước nào sau đây «hai lần không giáp biển»?", "Uzbekistan", "Áo", "Bolivia", "Uzbekistan chỉ giáp những nước cũng không có biển, giống Liechtenstein."]]],
 ["When a country has no coast", [
  ["44 countries", "About 44 countries in the world are landlocked. Their goods must cross a neighbour's territory to reach a port."],
  ["The largest: Kazakhstan", "Kazakhstan is the world's largest landlocked country, covering more than 2.7 million km²."],
  ["Doubly landlocked", "Liechtenstein and Uzbekistan are surrounded only by other landlocked countries. Reaching the sea means crossing at least two borders."],
  ["Higher costs", "Crossing several borders makes goods slower and more expensive. Good relations with coastal neighbours matter a lot to these countries."]],
  [["Which is the world's largest landlocked country?", "Kazakhstan", "Mongolia", "Switzerland", "Kazakhstan covers more than 2.7 million km², the largest of all landlocked countries."],
   ["Which of these is «doubly landlocked»?", "Uzbekistan", "Austria", "Bolivia", "Uzbekistan borders only countries that are also landlocked, like Liechtenstein."]]]);

B("mackinder", "nen", "trai-tim",
 ["Vùng đất trái tim", [
  ["Năm 1904", "Nhà địa lý người Anh Halford Mackinder trình bày bài «Trục địa lý của lịch sử» tại Hội Địa lý Hoàng gia ở London."],
  ["Heartland", "Ông gọi vùng nội địa rộng lớn của lục địa Á Âu là «vùng đất trái tim», nơi tàu biển không vươn tới được."],
  ["Đường sắt đổi cuộc chơi", "Mackinder cho rằng đường sắt giúp sức mạnh trên đất liền di chuyển nhanh như tàu biển, làm thay đổi cán cân giữa đất và biển."],
  ["Một ý tưởng gây tranh luận", "Học thuyết của ông ảnh hưởng tới tư duy chiến lược suốt thế kỷ 20, dù nhiều người cho rằng nó đơn giản hóa quá mức."]],
  [["Halford Mackinder gọi vùng nội địa Á Âu là gì?", "Vùng đất trái tim", "Vùng vành đai", "Thế giới mới", "Theo ông, đó là vùng tàu biển không thể tiếp cận, giữa lòng lục địa Á Âu."],
   ["Theo Mackinder, công nghệ nào giúp sức mạnh trên đất liền lớn lên?", "Đường sắt", "Máy bay phản lực", "Internet", "Đường sắt cho phép di chuyển quân và hàng nhanh trên lục địa rộng lớn."]]],
 ["The Heartland", [
  ["The year 1904", "British geographer Halford Mackinder presented «The Geographical Pivot of History» at the Royal Geographical Society in London."],
  ["Heartland", "He called the vast interior of Eurasia the «Heartland», a region that ships could not reach."],
  ["Railways change the game", "Mackinder argued that railways let land power move almost as fast as sea power, shifting the balance between land and sea."],
  ["A debated idea", "His theory shaped strategic thinking through the 20th century, though many consider it an oversimplification."]],
  [["What did Halford Mackinder call the interior of Eurasia?", "The Heartland", "The Rimland", "The New World", "In his view it was the region at the core of Eurasia that ships could not reach."],
   ["According to Mackinder, which technology boosted land power?", "Railways", "Jet aircraft", "The internet", "Railways allowed troops and goods to move quickly across a huge continent."]]]);

B("mahan", "nen", "tau",
 ["Sức mạnh trên biển", [
  ["Năm 1890", "Sĩ quan hải quân Mỹ Alfred Thayer Mahan xuất bản cuốn «Ảnh hưởng của sức mạnh biển đối với lịch sử, 1660–1783»."],
  ["Biển là con đường", "Mahan cho rằng quốc gia nào kiểm soát các tuyến đường biển thì kiểm soát thương mại, và từ đó có sức mạnh kinh tế."],
  ["Ba yếu tố", "Theo ông, sức mạnh biển cần một đội tàu buôn lớn, hải quân mạnh và các cảng, căn cứ dọc tuyến đường."],
  ["Tầm ảnh hưởng rộng", "Cuốn sách được đọc ở nhiều nước và góp phần thúc đẩy cuộc chạy đua đóng tàu của các cường quốc trước Thế chiến thứ nhất."]],
  [["Alfred Thayer Mahan nổi tiếng với học thuyết nào?", "Sức mạnh trên biển", "Vùng đất trái tim", "Quyền lực mềm", "Cuốn sách năm 1890 của ông đề cao vai trò của hải quân và thương mại biển."],
   ["Sách của Mahan xuất bản năm nào?", "1890", "1790", "1990", "«Ảnh hưởng của sức mạnh biển đối với lịch sử» ra đời năm 1890."]]],
 ["Sea power", [
  ["The year 1890", "US naval officer Alfred Thayer Mahan published «The Influence of Sea Power upon History, 1660–1783»."],
  ["The sea is a highway", "Mahan argued that whoever controls sea lanes controls trade, and with it economic strength."],
  ["Three ingredients", "In his view sea power needs a large merchant fleet, a strong navy, and ports and bases along the routes."],
  ["Wide influence", "The book was read in many countries and helped fuel the naval building race among great powers before World War I."]],
  [["Alfred Thayer Mahan is famous for which theory?", "Sea power", "The Heartland", "Soft power", "His 1890 book stressed the role of navies and seaborne trade."],
   ["When was Mahan's book published?", "1890", "1790", "1990", "«The Influence of Sea Power upon History» came out in 1890."]]]);

B("spykman", "nen", "vanh-dai",
 ["Vùng vành đai", [
  ["Rimland", "Nhà nghiên cứu người Mỹ gốc Hà Lan Nicholas Spykman gọi dải đất ven biển bao quanh lục địa Á Âu là «vùng vành đai»."],
  ["Đông dân và giàu có", "Vùng vành đai trải từ Tây Âu qua Trung Đông, Nam Á tới Đông Á, nơi tập trung phần lớn dân số và sản xuất của lục địa."],
  ["Trả lời Mackinder", "Spykman cho rằng chính vùng vành đai, chứ không phải vùng đất trái tim, mới là chìa khóa của sức mạnh toàn cầu."],
  ["Năm 1944", "Cuốn «Địa lý của hòa bình» được xuất bản năm 1944, một năm sau khi ông qua đời."]],
  [["Nicholas Spykman coi vùng nào là chìa khóa sức mạnh?", "Vùng vành đai ven biển Á Âu", "Nam Cực", "Vùng đất trái tim", "Spykman nhấn mạnh dải ven biển đông dân bao quanh lục địa Á Âu."],
   ["Học thuyết của Spykman là một cách phản hồi ai?", "Halford Mackinder", "Adam Smith", "Karl Marx", "Ông đặt vùng vành đai lên trên vùng đất trái tim của Mackinder."]]],
 ["The Rimland", [
  ["Rimland", "Dutch-American scholar Nicholas Spykman called the coastal belt around Eurasia the «Rimland»."],
  ["Populous and rich", "The Rimland runs from Western Europe through the Middle East and South Asia to East Asia, home to most of the continent's people and production."],
  ["An answer to Mackinder", "Spykman argued that the Rimland, not the Heartland, was the key to global power."],
  ["The year 1944", "His book «The Geography of the Peace» was published in 1944, a year after his death."]],
  [["Which region did Nicholas Spykman see as the key to power?", "The coastal Rimland of Eurasia", "Antarctica", "The Heartland", "Spykman stressed the populous coastal belt around Eurasia."],
   ["Spykman's theory was a response to whom?", "Halford Mackinder", "Adam Smith", "Karl Marx", "He placed the Rimland above Mackinder's Heartland."]]]);

B("westphalia", "nen", "an",
 ["Hòa ước Westphalia", [
  ["Năm 1648", "Các hòa ước ký tại Münster và Osnabrück khép lại Chiến tranh Ba mươi năm (1618–1648) ở châu Âu."],
  ["Chủ quyền quốc gia", "Westphalia thường được coi là cột mốc của ý tưởng mỗi quốc gia có quyền tự quyết công việc bên trong lãnh thổ mình."],
  ["Bình đẳng về pháp lý", "Từ đó hình thành quan niệm các quốc gia có chủ quyền bình đẳng với nhau, dù lớn hay nhỏ."],
  ["Nền móng hiện đại", "Hệ thống quốc tế ngày nay, với biên giới, đại sứ quán và hiệp ước, vẫn dựa nhiều vào nguyên tắc này."]],
  [["Hòa ước Westphalia kết thúc cuộc chiến nào?", "Chiến tranh Ba mươi năm", "Chiến tranh Trăm năm", "Thế chiến thứ nhất", "Các hòa ước năm 1648 khép lại Chiến tranh Ba mươi năm."],
   ["Nguyên tắc nào thường gắn với Westphalia?", "Chủ quyền quốc gia", "Tự do thương mại", "Bầu cử phổ thông", "Mỗi quốc gia tự quyết công việc trong lãnh thổ của mình."]]],
 ["The Peace of Westphalia", [
  ["The year 1648", "Treaties signed in Münster and Osnabrück ended the Thirty Years' War (1618–1648) in Europe."],
  ["State sovereignty", "Westphalia is often seen as the milestone for the idea that each state runs its own affairs inside its territory."],
  ["Legal equality", "From it grew the notion that sovereign states are legally equal, whatever their size."],
  ["A modern foundation", "Today's international system, with borders, embassies and treaties, still leans heavily on this principle."]],
  [["Which war did the Peace of Westphalia end?", "The Thirty Years' War", "The Hundred Years' War", "World War I", "The 1648 treaties ended the Thirty Years' War."],
   ["Which principle is usually linked to Westphalia?", "State sovereignty", "Free trade", "Universal suffrage", "Each state decides matters within its own territory."]]]);

B("can-bang", "nen", "can",
 ["Cân bằng quyền lực", [
  ["Không để ai quá mạnh", "Cân bằng quyền lực là ý tưởng các quốc gia hợp sức hoặc tự tăng cường để không một nước nào đủ mạnh áp đặt lên tất cả."],
  ["Người cân bằng ngoài khơi", "Trong nhiều thế kỷ, nước Anh thường đứng về phía yếu hơn ở lục địa châu Âu để giữ thế cân bằng."],
  ["Hòa hợp châu Âu", "Sau năm 1815, các cường quốc châu Âu họp bàn định kỳ để giữ cân bằng, góp phần hạn chế chiến tranh lớn trong nhiều thập kỷ."],
  ["Đơn cực, lưỡng cực, đa cực", "Người ta mô tả thế giới theo số trung tâm quyền lực: một, hai hay nhiều. Mỗi cấu trúc có cách vận hành riêng."]],
  [["Thế giới có hai trung tâm quyền lực lớn được gọi là gì?", "Lưỡng cực", "Đơn cực", "Đa cực", "Thời Chiến tranh Lạnh thường được mô tả là thế giới lưỡng cực."],
   ["Mục tiêu của cân bằng quyền lực là gì?", "Không để một nước áp đảo tất cả", "Xóa bỏ mọi biên giới", "Dùng chung một đồng tiền", "Các nước hợp sức hoặc tự tăng cường để giữ thế cân bằng."]]],
 ["Balance of power", [
  ["No one too strong", "Balance of power is the idea that states team up or build strength so that no single state can dominate all others."],
  ["The offshore balancer", "For centuries Britain often sided with the weaker side on the European continent to keep the balance."],
  ["The Concert of Europe", "After 1815 Europe's great powers met regularly to keep the balance, helping to limit major wars for decades."],
  ["Unipolar, bipolar, multipolar", "The world is often described by its number of power centres: one, two or many. Each works in its own way."]],
  [["What is a world with two main power centres called?", "Bipolar", "Unipolar", "Multipolar", "The Cold War era is usually described as a bipolar world."],
   ["What is the goal of a balance of power?", "To stop one state dominating all", "To abolish all borders", "To share one currency", "States team up or build strength to keep things balanced."]]]);

B("quyen-luc-mem", "nen", "tim",
 ["Cứng, mềm và thông minh", [
  ["Quyền lực cứng", "Là khả năng buộc người khác làm theo bằng sức mạnh quân sự hay sức ép kinh tế: cây gậy và củ cà rốt."],
  ["Quyền lực mềm", "Nhà khoa học chính trị Joseph Nye đặt ra khái niệm này năm 1990: khả năng thu hút người khác nhờ văn hóa, giá trị và chính sách."],
  ["Nguồn của sức hút", "Phim ảnh, âm nhạc, đại học, thương hiệu, du lịch và viện trợ đều có thể góp phần tạo quyền lực mềm."],
  ["Quyền lực thông minh", "Về sau Nye dùng từ «quyền lực thông minh» để chỉ việc kết hợp khéo léo cả quyền lực cứng và mềm."]],
  [["Ai đặt ra khái niệm «quyền lực mềm»?", "Joseph Nye", "Halford Mackinder", "Alfred Mahan", "Joseph Nye dùng khái niệm này từ năm 1990."],
   ["Điều nào là ví dụ của quyền lực mềm?", "Sức hút của văn hóa và đại học", "Đe dọa quân sự", "Phong tỏa cảng biển", "Quyền lực mềm dựa vào sức hút, không dựa vào ép buộc."]]],
 ["Hard, soft and smart", [
  ["Hard power", "The ability to make others comply through military force or economic pressure: sticks and carrots."],
  ["Soft power", "Political scientist Joseph Nye coined the term in 1990: the ability to attract others through culture, values and policies."],
  ["Sources of attraction", "Films, music, universities, brands, tourism and aid can all add to soft power."],
  ["Smart power", "Nye later used «smart power» for combining hard and soft power skilfully."]],
  [["Who coined the term «soft power»?", "Joseph Nye", "Halford Mackinder", "Alfred Mahan", "Joseph Nye introduced the idea in 1990."],
   ["Which is an example of soft power?", "The appeal of culture and universities", "Military threats", "Blockading a port", "Soft power works through attraction, not coercion."]]]);
