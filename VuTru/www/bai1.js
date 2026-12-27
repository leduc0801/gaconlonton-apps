// Bài học Vũ trụ mỗi ngày. Mỗi bài: 4 thẻ [ý chính, lời giải thích] và 2 câu đố [câu hỏi, đáp án đúng, sai, sai, giải thích].
// Viết lại từ loạt bài "Vũ trụ mỗi ngày" của gaconlonton. Song ngữ: vi và en đi cùng nhau, giữ cùng thứ tự đáp án.
window.BAI = window.BAI || [];
window.NHOM = {
  he: ["Hệ Mặt Trời", "Solar System"],
  sao: ["Các vì sao", "Stars"],
  xa: ["Thiên hà và vũ trụ", "Galaxies and the cosmos"],
  dem: ["Ngắm bầu trời", "Sky watching"],
  kham: ["Khám phá không gian", "Space exploration"]
};
const B = (id, g, hinh, troi, vi, en) => BAI.push({ id, g, hinh, troi, vi, en });

B("mat-troi", "he", "troi", "cam",
 ["Tia nắng 170.000 tuổi", [
  ["8 phút 20 giây", "Thời gian ánh nắng bay từ Mặt Trời tới Trái Đất. Mặt Trời bạn thấy lúc này là Mặt Trời của hơn 8 phút trước."],
  ["Hàng trăm nghìn năm", "Trước đó, năng lượng phải len từ lõi ra bề mặt. Vật chất bên trong đặc tới mức ánh sáng bị hấp thụ rồi phát lại vô số lần."],
  ["Hơn 99%", "Mặt Trời chiếm hơn 99% khối lượng cả Hệ Mặt Trời. Khoảng 1,3 triệu Trái Đất mới lấp đầy nó."],
  ["Thêm 5 tỷ năm", "Mặt Trời đã sáng khoảng 4,6 tỷ năm và còn đủ nhiên liệu cho chừng 5 tỷ năm nữa."]],
  [["Ánh nắng đi từ Mặt Trời tới Trái Đất mất bao lâu?", "Khoảng 8 phút", "Khoảng 8 giây", "Khoảng 8 giờ", "Ánh sáng đi khoảng 300.000 km mỗi giây, quãng đường 150 triệu km mất hơn 8 phút."],
   ["Mặt Trời chiếm bao nhiêu khối lượng Hệ Mặt Trời?", "Hơn 99%", "Khoảng một nửa", "Khoảng 10%", "Tất cả hành tinh, mặt trăng và tiểu hành tinh gộp lại chưa tới 1%."]]],
 ["Sunlight that's 170,000 years old", [
  ["8 minutes 20 seconds", "That is how long sunlight takes to reach Earth. The Sun you see right now is the Sun of about 8 minutes ago."],
  ["Hundreds of thousands of years", "Before that, the energy has to work its way out from the core. The inside is so dense that light is absorbed and re-emitted countless times."],
  ["More than 99%", "The Sun holds more than 99% of the Solar System's mass. About 1.3 million Earths would fit inside it."],
  ["5 billion more years", "The Sun has been shining for about 4.6 billion years and has fuel for roughly 5 billion more."]],
  [["How long does sunlight take to reach Earth?", "About 8 minutes", "About 8 seconds", "About 8 hours", "Light travels about 300,000 km per second, so 150 million km takes just over 8 minutes."],
   ["How much of the Solar System's mass is in the Sun?", "More than 99%", "About half", "About 10%", "All the planets, moons and asteroids together make up less than 1%."]]]);

B("thuy-tinh", "he", "thuy", "dem",
 ["Thủy Tinh, năm ngắn hơn ngày", [
  ["88 ngày", "Thủy Tinh là hành tinh gần Mặt Trời nhất, đi hết một vòng quanh Mặt Trời chỉ mất 88 ngày Trái Đất."],
  ["176 ngày", "Nhưng từ lúc Mặt Trời mọc tới lần mọc sau trên Thủy Tinh mất khoảng 176 ngày Trái Đất, dài gấp đôi một năm của nó."],
  ["430°C và −180°C", "Gần như không có khí quyển giữ nhiệt, nên ban ngày nóng chảy chì còn ban đêm lạnh buốt."],
  ["Nhỏ nhất", "Thủy Tinh là hành tinh nhỏ nhất, chỉ lớn hơn Mặt Trăng của chúng ta một chút."]],
  [["Một năm trên Thủy Tinh dài bao nhiêu ngày Trái Đất?", "88 ngày", "365 ngày", "12 ngày", "Ở gần Mặt Trời nên Thủy Tinh chạy nhanh và quãng đường ngắn."],
   ["Vì sao Thủy Tinh chênh lệch nhiệt độ ngày đêm rất lớn?", "Gần như không có khí quyển", "Vì có nhiều núi lửa", "Vì quay rất nhanh", "Không có lớp khí giữ nhiệt nên nhiệt thoát ra không gian khi trời tối."]]],
 ["Mercury, where a year is shorter than a day", [
  ["88 days", "Mercury is the closest planet to the Sun and takes only 88 Earth days to go around it."],
  ["176 days", "But from one sunrise to the next on Mercury takes about 176 Earth days, twice as long as its year."],
  ["430°C and −180°C", "With almost no atmosphere to hold heat, days are hot enough to melt lead and nights are freezing."],
  ["The smallest", "Mercury is the smallest planet, only a little bigger than our Moon."]],
  [["How many Earth days is one year on Mercury?", "88 days", "365 days", "12 days", "Being close to the Sun, Mercury moves fast on a short path."],
   ["Why is the day–night temperature gap on Mercury so large?", "It has almost no atmosphere", "It has many volcanoes", "It spins very fast", "Without a layer of gas to hold heat, the heat escapes to space at night."]]]);

B("kim-tinh", "he", "kim", "hong",
 ["Kim Tinh, Sao Mai và Sao Hôm", [
  ["465°C", "Kim Tinh là hành tinh nóng nhất, dù xa Mặt Trời hơn Thủy Tinh. Lớp khí CO₂ dày giữ nhiệt như một nhà kính khổng lồ."],
  ["Quay ngược", "Kim Tinh tự quay theo chiều ngược với phần lớn hành tinh. Ở đó, Mặt Trời mọc ở phía tây."],
  ["243 và 225 ngày", "Một vòng tự quay mất 243 ngày, lâu hơn cả một vòng quanh Mặt Trời là 225 ngày."],
  ["Sao Mai, Sao Hôm", "Người xưa thấy nó lúc rạng sáng và lúc chập tối nên đặt hai tên. Sau Mặt Trăng, đây là vật sáng nhất trên trời đêm."]],
  [["Hành tinh nào nóng nhất Hệ Mặt Trời?", "Kim Tinh", "Thủy Tinh", "Hỏa Tinh", "Hiệu ứng nhà kính từ khí CO₂ dày làm Kim Tinh nóng hơn cả Thủy Tinh."],
   ["Sao Mai và Sao Hôm là tên gọi của gì?", "Kim Tinh", "Sao Bắc Cực", "Mộc Tinh", "Cùng là Kim Tinh, thấy lúc sáng sớm hoặc chập tối."]]],
 ["Venus, the morning and evening star", [
  ["465°C", "Venus is the hottest planet, even though it is farther from the Sun than Mercury. Its thick CO₂ atmosphere traps heat like a giant greenhouse."],
  ["Spinning backward", "Venus spins the opposite way to most planets. There, the Sun rises in the west."],
  ["243 and 225 days", "One spin takes 243 days, longer than one trip around the Sun, which takes 225 days."],
  ["Morning star, evening star", "People of old saw it at dawn and at dusk and gave it two names. After the Moon, it is the brightest thing in the night sky."]],
  [["Which planet is the hottest in the Solar System?", "Venus", "Mercury", "Mars", "The greenhouse effect of its thick CO₂ makes Venus hotter than Mercury."],
   ["What are the 'morning star' and 'evening star'?", "Venus", "The North Star", "Jupiter", "Both are Venus, seen at dawn or at dusk."]]]);

B("trai-dat", "he", "dat", "xanh",
 ["Trái Đất, hành tinh nghiêng", [
  ["23,4 độ", "Trục Trái Đất nghiêng 23,4 độ. Chính độ nghiêng này, chứ không phải khoảng cách tới Mặt Trời, tạo ra bốn mùa."],
  ["71%", "Nước phủ khoảng 71% bề mặt. Nhìn từ không gian, Trái Đất là một chấm xanh nhạt."],
  ["78% và 21%", "Không khí ta thở có khoảng 78% nitơ và 21% oxy, phần còn lại là argon, CO₂ và hơi nước."],
  ["Nơi duy nhất", "Đến nay, Trái Đất vẫn là nơi duy nhất ta biết có sự sống."]],
  [["Điều gì tạo ra bốn mùa trên Trái Đất?", "Trục Trái Đất nghiêng", "Khoảng cách tới Mặt Trời thay đổi", "Mặt Trăng che nắng", "Độ nghiêng làm mỗi bán cầu lần lượt nhận nắng nhiều hay ít trong năm."],
   ["Khí nào nhiều nhất trong không khí?", "Nitơ", "Oxy", "CO₂", "Nitơ chiếm khoảng 78%, oxy khoảng 21%."]]],
 ["Earth, the tilted planet", [
  ["23.4 degrees", "Earth's axis is tilted 23.4 degrees. This tilt, not the distance to the Sun, is what gives us seasons."],
  ["71%", "Water covers about 71% of the surface. From space, Earth is a pale blue dot."],
  ["78% and 21%", "The air we breathe is about 78% nitrogen and 21% oxygen, with argon, CO₂ and water vapour making up the rest."],
  ["The only one", "So far, Earth is still the only place we know of with life."]],
  [["What causes the seasons on Earth?", "The tilt of Earth's axis", "Changing distance from the Sun", "The Moon blocking sunlight", "The tilt makes each hemisphere get more or less sunlight through the year."],
   ["Which gas is most common in the air?", "Nitrogen", "Oxygen", "CO₂", "Nitrogen is about 78% and oxygen about 21%."]]]);

B("mat-trang", "he", "trang", "tim",
 ["Mặt Trăng đang rời xa ta", [
  ["3,8 cm mỗi năm", "Mặt Trăng lùi xa Trái Đất chậm cỡ móng tay mọc. Người ta đo được nhờ chiếu laser vào gương do các chuyến Apollo để lại."],
  ["384.400 km", "Khoảng cách trung bình tới Mặt Trăng. Xếp vừa khoảng 30 Trái Đất vào giữa."],
  ["Luôn một mặt", "Mặt Trăng tự quay một vòng đúng bằng thời gian quay quanh Trái Đất, nên ta luôn thấy cùng một mặt."],
  ["12 người", "Từ năm 1969 tới 1972, 12 phi hành gia đã đi bộ trên Mặt Trăng."]],
  [["Vì sao ta luôn thấy cùng một mặt của Mặt Trăng?", "Nó tự quay một vòng bằng đúng một vòng quanh Trái Đất", "Nó không tự quay", "Mặt kia luôn tối", "Hiện tượng này gọi là khóa thủy triều."],
   ["Mỗi năm Mặt Trăng lùi xa Trái Đất khoảng bao nhiêu?", "3,8 cm", "3,8 m", "3,8 km", "Rất chậm, đo được bằng laser chiếu lên gương phản xạ trên Mặt Trăng."]]],
 ["The Moon is slowly leaving us", [
  ["3.8 cm a year", "The Moon is drifting away about as fast as fingernails grow. We measure it by bouncing lasers off mirrors left by the Apollo missions."],
  ["384,400 km", "The average distance to the Moon. About 30 Earths would fit in between."],
  ["Always one face", "The Moon spins once in exactly the time it takes to orbit Earth, so we always see the same side."],
  ["12 people", "Between 1969 and 1972, 12 astronauts walked on the Moon."]],
  [["Why do we always see the same side of the Moon?", "It spins once per orbit around Earth", "It does not spin at all", "The other side is always dark", "This is called tidal locking."],
   ["How far does the Moon drift from Earth each year?", "3.8 cm", "3.8 m", "3.8 km", "Very slowly, measured with lasers bounced off mirrors on the Moon."]]]);

B("hoa-tinh", "he", "hoa", "cam",
 ["Hỏa Tinh, hành tinh gỉ sét", [
  ["Màu gỉ sét", "Hỏa Tinh đỏ vì bụi đất chứa nhiều oxit sắt, chính là chất làm sắt bị gỉ."],
  ["Khoảng 22 km", "Núi lửa Olympus Mons cao khoảng 22 km, gấp 2,5 lần đỉnh Everest. Đây là núi cao nhất từng biết trong Hệ Mặt Trời."],
  ["24 giờ 37 phút", "Một ngày trên Hỏa Tinh chỉ dài hơn ngày Trái Đất chừng 40 phút."],
  ["Hai mặt trăng", "Phobos và Deimos là hai mặt trăng nhỏ, hình dạng méo như củ khoai."]],
  [["Vì sao Hỏa Tinh có màu đỏ?", "Đất chứa nhiều oxit sắt", "Vì rất nóng", "Vì phản chiếu ánh Mặt Trời đỏ", "Oxit sắt cũng là thứ làm sắt gỉ trên Trái Đất."],
   ["Ngọn núi cao nhất từng biết trong Hệ Mặt Trời ở đâu?", "Hỏa Tinh", "Trái Đất", "Kim Tinh", "Olympus Mons trên Hỏa Tinh cao khoảng 22 km."]]],
 ["Mars, the rusty planet", [
  ["Rust red", "Mars is red because its dust is full of iron oxide, the same stuff that makes iron rust."],
  ["About 22 km", "The volcano Olympus Mons is about 22 km tall, around 2.5 times Mount Everest. It is the tallest known mountain in the Solar System."],
  ["24 hours 37 minutes", "A day on Mars is only about 40 minutes longer than a day on Earth."],
  ["Two moons", "Phobos and Deimos are two small moons, lumpy like potatoes."]],
  [["Why is Mars red?", "Its soil has lots of iron oxide", "It is very hot", "It reflects red sunlight", "Iron oxide is also what makes iron rust on Earth."],
   ["Where is the tallest known mountain in the Solar System?", "Mars", "Earth", "Venus", "Olympus Mons on Mars is about 22 km tall."]]]);

B("moc-tinh", "he", "moc", "cam",
 ["Mộc Tinh, người khổng lồ khí", [
  ["Hơn 1.300", "Mộc Tinh to tới mức có thể chứa hơn 1.300 Trái Đất. Nó nặng gấp hơn hai lần mọi hành tinh khác cộng lại."],
  ["Khoảng 10 giờ", "Dù khổng lồ, Mộc Tinh quay rất nhanh: một ngày chỉ khoảng 10 giờ, ngắn nhất trong các hành tinh."],
  ["Vết Đỏ Lớn", "Một cơn bão rộng hơn Trái Đất đã xoáy liên tục ít nhất hơn 150 năm."],
  ["Năm 1610", "Galileo thấy bốn mặt trăng lớn của Mộc Tinh, bằng chứng rằng không phải mọi thứ đều quay quanh Trái Đất."]],
  [["Hành tinh nào lớn nhất Hệ Mặt Trời?", "Mộc Tinh", "Thổ Tinh", "Hải Vương Tinh", "Mộc Tinh chứa được hơn 1.300 Trái Đất."],
   ["Vết Đỏ Lớn trên Mộc Tinh là gì?", "Một cơn bão khổng lồ", "Một núi lửa", "Một hồ dung nham", "Cơn bão này còn rộng hơn cả Trái Đất."]]],
 ["Jupiter, the gas giant", [
  ["More than 1,300", "Jupiter is big enough to hold more than 1,300 Earths. It has over twice the mass of all the other planets combined."],
  ["About 10 hours", "Despite its size, Jupiter spins fast: a day lasts only about 10 hours, the shortest of any planet."],
  ["The Great Red Spot", "A storm wider than Earth has been swirling non-stop for at least 150 years."],
  ["The year 1610", "Galileo saw Jupiter's four big moons, proof that not everything goes around Earth."]],
  [["Which is the largest planet in the Solar System?", "Jupiter", "Saturn", "Neptune", "Jupiter could hold more than 1,300 Earths."],
   ["What is Jupiter's Great Red Spot?", "A giant storm", "A volcano", "A lava lake", "This storm is wider than Earth."]]]);

B("tho-tinh", "he", "tho", "hong",
 ["Thổ Tinh và chiếc nhẫn băng", [
  ["Băng và đá", "Vành đai Thổ Tinh gồm vô số mảnh băng và đá, từ hạt bụi tới khối to bằng ngôi nhà."],
  ["Mỏng như tờ giấy", "Vành đai rộng hàng trăm nghìn km nhưng phần lớn chỉ dày khoảng chục mét."],
  ["Nổi trên nước", "Thổ Tinh nhẹ hơn nước. Nếu có bồn tắm đủ lớn, nó sẽ nổi."],
  ["Titan", "Mặt trăng lớn nhất của Thổ Tinh có khí quyển dày và hồ chứa khí mê-tan lỏng."]],
  [["Vành đai Thổ Tinh làm bằng gì?", "Băng và đá", "Khí nóng", "Kim loại nóng chảy", "Hàng tỷ mảnh băng đá phản chiếu ánh Mặt Trời."],
   ["Điều gì đặc biệt về mật độ của Thổ Tinh?", "Nhẹ hơn nước", "Nặng nhất Hệ Mặt Trời", "Rỗng ở giữa", "Mật độ trung bình của Thổ Tinh thấp hơn nước."]]],
 ["Saturn and its ring of ice", [
  ["Ice and rock", "Saturn's rings are countless pieces of ice and rock, from dust grains to chunks the size of a house."],
  ["Thin as paper", "The rings are hundreds of thousands of km wide but mostly only about ten metres thick."],
  ["It would float", "Saturn is less dense than water. With a big enough bathtub, it would float."],
  ["Titan", "Saturn's largest moon has a thick atmosphere and lakes of liquid methane."]],
  [["What are Saturn's rings made of?", "Ice and rock", "Hot gas", "Molten metal", "Billions of icy pieces reflect sunlight."],
   ["What is special about Saturn's density?", "It is less dense than water", "It is the densest planet", "It is hollow inside", "Saturn's average density is lower than water's."]]]);

B("thien-vuong", "he", "thien", "bien",
 ["Thiên Vương Tinh lăn nghiêng", [
  ["Khoảng 98 độ", "Trục Thiên Vương Tinh gần như nằm ngang, như một quả bóng lăn trên quỹ đạo."],
  ["42 năm ngày", "Mỗi cực có khoảng 42 năm ngày liền, rồi 42 năm đêm liền."],
  ["Năm 1781", "William Herschel tìm ra nó bằng kính thiên văn. Đây là hành tinh đầu tiên được phát hiện nhờ kính."],
  ["Xanh ngọc", "Khí mê-tan hấp thụ ánh đỏ, chỉ để lại màu xanh ngọc nhạt."]],
  [["Điều gì lạ ở trục quay của Thiên Vương Tinh?", "Gần như nằm ngang", "Thẳng đứng hoàn toàn", "Đổi chiều mỗi năm", "Trục nghiêng khoảng 98 độ."],
   ["Thiên Vương Tinh được phát hiện như thế nào?", "Nhờ kính thiên văn năm 1781", "Từ thời cổ đại bằng mắt thường", "Nhờ tàu vũ trụ", "William Herschel thấy nó qua kính thiên văn."]]],
 ["Uranus, the planet on its side", [
  ["About 98 degrees", "Uranus's axis lies almost flat, so it rolls along its orbit like a ball."],
  ["42 years of daylight", "Each pole gets about 42 years of daylight, then 42 years of night."],
  ["The year 1781", "William Herschel found it with a telescope. It was the first planet discovered with one."],
  ["Blue-green", "Methane gas absorbs red light, leaving a pale blue-green colour."]],
  [["What is odd about Uranus's axis?", "It lies almost flat", "It is perfectly upright", "It flips every year", "Its axis is tilted about 98 degrees."],
   ["How was Uranus discovered?", "With a telescope in 1781", "By eye in ancient times", "By a spacecraft", "William Herschel spotted it through a telescope."]]]);

B("hai-vuong", "he", "hai", "xanh",
 ["Hải Vương Tinh, tìm ra bằng giấy bút", [
  ["Năm 1846", "Các nhà toán học tính ra vị trí một hành tinh lạ từ cách Thiên Vương Tinh chạy lệch. Kính thiên văn hướng tới và thấy ngay Hải Vương Tinh."],
  ["165 năm", "Một năm trên Hải Vương Tinh dài 165 năm Trái Đất. Mãi tới 2011 nó mới đi hết vòng đầu tiên kể từ khi được tìm thấy."],
  ["Gió 2.000 km/h", "Hải Vương Tinh có gió mạnh nhất Hệ Mặt Trời."],
  ["Xa nhất", "Đây là hành tinh xa Mặt Trời nhất, khoảng 4,5 tỷ km."]],
  [["Hải Vương Tinh được tìm ra nhờ đâu?", "Tính toán từ quỹ đạo lệch của Thiên Vương Tinh", "Tình cờ khi chụp ảnh Mặt Trăng", "Tàu Voyager phát hiện", "Toán học đã chỉ chỗ trước khi kính thiên văn nhìn thấy."],
   ["Một năm trên Hải Vương Tinh dài bao lâu?", "165 năm Trái Đất", "16,5 năm", "1.650 năm", "Vì ở rất xa, nó đi rất chậm trên quỹ đạo dài."]]],
 ["Neptune, found with pen and paper", [
  ["The year 1846", "Mathematicians worked out where an unknown planet must be from the way Uranus drifted off course. Astronomers looked there and found Neptune."],
  ["165 years", "A year on Neptune lasts 165 Earth years. It only finished its first orbit since discovery in 2011."],
  ["Winds of 2,000 km/h", "Neptune has the strongest winds in the Solar System."],
  ["The farthest", "It is the planet farthest from the Sun, about 4.5 billion km away."]],
  [["How was Neptune found?", "By calculations from Uranus's odd orbit", "By chance in a photo of the Moon", "By the Voyager probe", "Maths pointed to it before a telescope saw it."],
   ["How long is a year on Neptune?", "165 Earth years", "16.5 years", "1,650 years", "Being so far out, it moves slowly on a long orbit."]]]);

B("diem-vuong", "he", "pluto", "tim",
 ["Diêm Vương Tinh và trái tim băng", [
  ["Năm 2006", "Diêm Vương Tinh được xếp lại thành hành tinh lùn, vì quỹ đạo của nó còn chung với nhiều vật thể băng khác."],
  ["Nhỏ hơn Mặt Trăng", "Diêm Vương Tinh còn nhỏ hơn Mặt Trăng của Trái Đất."],
  ["Trái tim", "Năm 2015, tàu New Horizons bay ngang và chụp được một đồng bằng băng hình trái tim."],
  ["Vành đai Kuiper", "Nó là một thành viên của vành đai Kuiper, vùng băng giá ngoài Hải Vương Tinh."]],
  [["Hiện nay Diêm Vương Tinh được xếp là gì?", "Hành tinh lùn", "Hành tinh thứ chín", "Sao chổi", "Từ năm 2006 nó là hành tinh lùn."],
   ["Tàu nào chụp được 'trái tim' của Diêm Vương Tinh?", "New Horizons", "Voyager 1", "Apollo 11", "New Horizons bay ngang Diêm Vương Tinh năm 2015."]]],
 ["Pluto and its icy heart", [
  ["The year 2006", "Pluto was reclassified as a dwarf planet because it shares its orbit with many other icy bodies."],
  ["Smaller than the Moon", "Pluto is smaller than Earth's Moon."],
  ["A heart", "In 2015 the New Horizons probe flew past and photographed a heart-shaped plain of ice."],
  ["The Kuiper Belt", "Pluto belongs to the Kuiper Belt, a frozen region beyond Neptune."]],
  [["What is Pluto classified as today?", "A dwarf planet", "The ninth planet", "A comet", "It has been a dwarf planet since 2006."],
   ["Which spacecraft photographed Pluto's 'heart'?", "New Horizons", "Voyager 1", "Apollo 11", "New Horizons flew past Pluto in 2015."]]]);

B("sao-choi", "he", "choi", "bien",
 ["Sao chổi, quả cầu tuyết bẩn", [
  ["Băng và bụi", "Sao chổi là khối băng trộn bụi đá. Khi tới gần Mặt Trời, băng bốc hơi tạo thành đầu và đuôi sáng."],
  ["Đuôi quay lưng", "Đuôi sao chổi luôn hướng ra xa Mặt Trời, vì gió Mặt Trời thổi nó đi, không phải vì nó đang bay về phía đó."],
  ["76 năm", "Sao chổi Halley ghé lại khoảng 76 năm một lần. Lần tới là năm 2061."],
  ["Mưa sao băng", "Khi Trái Đất đi qua dải bụi sao chổi để lại, ta thấy mưa sao băng."]],
  [["Đuôi sao chổi luôn hướng về đâu?", "Ra xa Mặt Trời", "Về phía Mặt Trời", "Về phía Trái Đất", "Gió Mặt Trời đẩy khí và bụi ra phía sau."],
   ["Sao chổi Halley ghé lại bao lâu một lần?", "Khoảng 76 năm", "Mỗi năm", "Khoảng 7 năm", "Lần tới Halley quay lại là năm 2061."]]],
 ["Comets, dirty snowballs", [
  ["Ice and dust", "A comet is a lump of ice mixed with rocky dust. Near the Sun, the ice turns to gas and forms a glowing head and tail."],
  ["Tails point away", "A comet's tail always points away from the Sun, because the solar wind blows it back, not because of the way it is moving."],
  ["76 years", "Halley's Comet returns about every 76 years. Its next visit is in 2061."],
  ["Meteor showers", "When Earth passes through dust a comet left behind, we see a meteor shower."]],
  [["Which way does a comet's tail always point?", "Away from the Sun", "Toward the Sun", "Toward Earth", "The solar wind pushes gas and dust backward."],
   ["How often does Halley's Comet return?", "About every 76 years", "Every year", "About every 7 years", "Halley's next return is in 2061."]]]);
