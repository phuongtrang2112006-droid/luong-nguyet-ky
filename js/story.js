/* Cốt truyện, nhiệm vụ, vật phẩm.
   Cú pháp cảnh:  "ai.cảmxúc: lời"   "# lời dẫn"   "@lệnh tham số"   "?" mở lựa chọn, "+ chữ [điểm tâm ý]" từng nhánh, "?." đóng.
   "@if a,b" ... "@else" ... "@end" rẽ theo kết cục đã chọn. */
const ITEMS = {
  banhbao: { n: 'Bánh bao nóng', d: 'Hồi 60 sinh lực. Tam Nương gói, ấm tay.', k: 'food', heal: 60, p: 8 }, tradao: { n: 'Trà đào lộ', d: 'Hồi 180 sinh lực, thơm mùi rừng đào.', k: 'food', heal: 180, p: 26 }, canhtuyet: { n: 'Canh tuyết liên', d: 'Hồi 500 sinh lực.', k: 'food', heal: 500, p: 70 },
  hoadao: { n: 'Cành đào sớm', d: 'Thanh Hàn thích hoa còn đọng sương.', k: 'gift', h: 5, p: 20 }, banhque: { n: 'Bánh hoa quế', d: 'Ngọt vừa. Nàng ấy sẽ bẻ đôi rồi đưa bạn nửa to hơn.', k: 'gift', h: 6, p: 28 }, daydan: { n: 'Dây đàn tơ trúc', d: 'Dành cho cây cầm giữa hồ.', k: 'gift', h: 9, p: 60 }, luocngoc: { n: 'Lược ngọc', d: 'Chải tóc trắng, răng lược không vướng.', k: 'gift', h: 13, p: 130 }, tuyetlien: { n: 'Tuyết liên', d: 'Nở một đêm trên Tuyết Phong.', k: 'gift', h: 11 }, sen: { n: 'Đoá sen hồ', d: 'Tự tay trồng, tự tay hái.', k: 'gift', h: 8 }, mauđon: { n: 'Thược dược đỏ', d: 'Loài hoa mang tên một người.', k: 'gift', h: 12 },
  daolo: { n: 'Đào lộ', d: 'Sương đọng trên cánh đào lúc rạng sáng.', k: 'mat' }, mangngoc: { n: 'Măng ngọc', d: 'Măng trong suốt, gõ kêu như chuông.', k: 'mat' }, quang: { n: 'Hàn thiết', d: 'Dùng rèn kiếm ở Hạ Gia Thiết Phố.', k: 'mat', p: 24 }, yemsa: { n: 'Yểm sa', d: 'Bụi đen còn lại khi một yểm linh tan. Rèn kiếm cần đến.', k: 'mat' }, thao: { n: 'Thảo dược', d: 'Cỏ thơm mọc ven đường.', k: 'mat' }, to: { n: 'Tơ ánh trăng', d: 'Chỉ nhìn thấy vào ban đêm.', k: 'mat' },
  hatsen: { n: 'Hạt sen', d: 'Gieo ở Thính Vũ Viện. Lớn trong 1 ngày.', k: 'seed', grow: 1, give: 'sen', p: 12 }, hatthao: { n: 'Hạt thảo dược', d: 'Gieo ở Thính Vũ Viện. Lớn trong 1 ngày.', k: 'seed', grow: 1, give: 'thao', num: 3, p: 8 }, hatduoc: { n: 'Hạt thược dược', d: 'Gieo ở Thính Vũ Viện. Lớn trong 2 ngày.', k: 'seed', grow: 2, give: 'mauđon', p: 30 },
  cabac: { n: 'Cá chép bạc', d: 'Bán được 12 lượng.', k: 'fish', sell: 12 }, calua: { n: 'Cá lưng lửa', d: 'Bán được 24 lượng.', k: 'fish', sell: 24 }, canguyet: { n: 'Cá nguyệt quang', d: 'Chỉ cắn câu ban đêm. Bán được 60 lượng.', k: 'fish', sell: 60 }, giaycu: { n: 'Chiếc giày cũ', d: 'Lão Trần nhận ra ngay: giày của lão.', k: 'fish', sell: 1 }
};
const SHOPS = {
  manh: ['banhbao', 'tradao', 'canhtuyet', 'banhque', 'hatthao'], ly: ['hoadao', 'daydan', 'luocngoc', 'hatsen', 'hatduoc', 'quang']
};
const CH = ['', 'Thuyền Trôi Dưới Trăng', 'Hoa Đào Nhận Mặt Người', 'Trúc Hải Nghe Đàn', 'Đêm Hoa Đăng', 'Tuyết Phong Vấn Tâm', 'Người Không Có Tên', 'Hai Vầng Trăng', 'Lần Đầu Gặp Gỡ'];
const NPCS = {
  manh: { at: [-13.4, 116], yaw: Math.PI / 2, pose: 'idle' }, dau: { at: [-12.4, 119.6], yaw: 1.2, pose: 'relax' }, ky: { at: [16.2, 110], yaw: -Math.PI / 2, pose: 'hips' }, tu: { at: [17, 134], yaw: -Math.PI / 2, pose: 'idle' }, tran: { at: [36.2, 73.400], yaw: 3.6, pose: 'relax' }, ly: { at: [167, 45.200], yaw: -2.07, pose: 'cross' }, ba: { at: [-13.6, 121.800], yaw: 1.5, pose: 'sit' }, han: { at: [0, -2.450], yaw: 0, pose: 'play' }
};

/* =============== CHÍNH TUYẾN =============== */
const Q = (ch, t, o, type, x = {}) => Object.assign({ ch, t, o, type }, x);
const MAIN = [
  Q(1, 'Người chưa từng gặp', 'Mở đầu', 'auto', { s: 'mo_dau' }),
  Q(1, 'Vong Ưu Quán', 'Vào trấn, tìm Mạnh Tam Nương ở Vong Ưu Quán', 'talk', { who: 'manh', s: 'c1_tra', xp: 40 }),
  Q(1, 'Thanh kiếm mẻ', 'Nhờ Hạ Vân Kỳ sửa kiếm', 'talk', { who: 'ky', s: 'c1_ren', xp: 40 }),
  Q(1, 'Bờ đông không yên', 'Đánh tan Yểm Linh ở bờ hồ phía đông', 'kill', { foe: 'linh', lv: 1, n: 4, at: [58, 84], r: 13, xp: 70, gold: 30 }),
  Q(1, 'Người giữ hồ', 'Quay lại Vọng Nguyệt Đình gặp Cố Thanh Hàn', 'talk', { who: 'han', s: 'c1_han', xp: 60 }),
  Q(1, 'Căn nhà để trống', 'Đến Thính Vũ Viện, phía tây trấn', 'go', { at: [-101, 116.500], r: 5, s: 'c1_nha', xp: 100, gold: 50, end: 1 }),

  Q(2, 'Bà ơi, con là Đậu', 'Tiểu Đậu đang khóc trước Vong Ưu Quán', 'talk', { who: 'dau', s: 'c2_dau', xp: 50, time: 7 }),
  Q(2, 'Sương trên cánh đào', 'Hứng đào lộ trong Đào Hoa Lâm', 'gather', { item: 'daolo', n: 5, at: [-146, 24], r: 26, verb: 'Hứng đào lộ', c: '#ffb0cc', s: 'c2_lo', xp: 80 }),
  Q(2, 'Thứ nấp trong hoa', 'Dẹp Đào Yểm quanh rừng', 'kill', { foe: 'dao', lv: 3, n: 5, at: [-152, 8], r: 16, xp: 100, gold: 40 }),
  Q(2, 'Cây đào cổ', 'Đến gốc đào cổ treo lụa đỏ', 'go', { at: [-160, 8.500], r: 5, s: 'c2_cay', xp: 60 }),
  Q(2, 'Đào Yểm Vương', 'Hạ Đào Yểm Vương', 'boss', { boss: { foe: 'dao', lv: 4, name: 'Đào Yểm Vương', hp: 9, scale: 2.1 }, at: [-152, 20], s: 'c2_sau', xp: 160, gold: 80 }),
  Q(2, 'Một chén thuốc', 'Đưa đào lộ cho Mạnh Tam Nương', 'talk', { who: 'manh', s: 'c2_thuoc', xp: 140, gold: 60, end: 1 }),

  Q(3, 'Dây đàn đứt', 'Hỏi chuyện Cố Thanh Hàn ở Vọng Nguyệt Đình', 'talk', { who: 'han', s: 'c3_di', xp: 60, home: 1 }),
  Q(3, 'Một chiếc dù', 'Vào Trúc Hải', 'go', { at: [128, 18], r: 7, s: 'c3_mua', xp: 80 }),
  Q(3, 'Hồ ly buôn bán', 'Tìm Dạ Ly trong Trúc Hải', 'talk', { who: 'ly', s: 'c3_ly', xp: 60 }),
  Q(3, 'Bốn búp măng ngọc', 'Đào măng ngọc', 'gather', { item: 'mangngoc', n: 4, at: [146, 22], r: 27, verb: 'Đào măng ngọc', c: '#9ff0c0', xp: 100, foe: 'den', lv: 6 }),
  Q(3, 'Trúc Yểm Vương', 'Hạ Trúc Yểm Vương chặn đường', 'boss', { boss: { foe: 'truc', lv: 7, name: 'Trúc Yểm Vương', hp: 10, scale: 2.1 }, at: [152, 30], xp: 200, gold: 100 }),
  Q(3, 'Một câu nói thật', 'Quay lại gặp Dạ Ly', 'talk', { who: 'ly', s: 'c3_ly2', xp: 80 }),
  Q(3, 'Khúc nhạc dang dở', 'Cùng Thanh Hàn gảy khúc Vọng Nguyệt', 'guqin', { who: 'han', song: 'A', s: 'c3_dan', xp: 220, gold: 60, end: 1, home: 1 }),

  Q(4, 'Áo mới đi hội', 'Đến Cẩm Tú Các gặp Tô Cẩm Tú', 'talk', { who: 'tu', s: 'c4_ao', xp: 80, time: 15 }),
  Q(4, 'Treo đèn', 'Treo đèn lồng quanh quảng trường', 'gather', { n: 5, pts: [[-10, 108], [10, 112], [-9, 134], [9, 138], [0, 150]], verb: 'Treo đèn lồng', c: '#ffb04a', xp: 100 }),
  Q(4, 'Cây trâm khó hơn thanh kiếm', 'Vân Kỳ có chuyện muốn nhờ', 'talk', { who: 'ky', s: 'c4_ky', xp: 100 }),
  Q(4, 'Hẹn dưới cây ước nguyện', 'Gặp Thanh Hàn dưới cây ước nguyện', 'go', { at: [0, 128.500], r: 5, s: 'c4_hen', xp: 120 }),
  Q(4, 'Thả đèn', 'Cùng nàng ra bến hồ', 'go', { at: [0, 73], r: 5, s: 'c4_dang', xp: 120 }),
  Q(4, 'Tướng Yểm', 'Hạ Tướng Yểm bên bờ hồ', 'boss', { boss: { foe: 'tuong', lv: 10, name: 'Tướng Yểm Vô Diện', hp: 10, scale: 1.9 }, at: [-20, 84], s: 'c4_thuong', xp: 320, gold: 140, end: 1 }),

  Q(5, 'Người đã quên', 'Hỏi Mạnh Tam Nương về người giữ hồ đời trước', 'talk', { who: 'manh', s: 'c5_manh', xp: 120, time: 9 }),
  Q(5, 'Năm mươi lượng của lão Trần', 'Ra bến thuyền tìm Lão Trần', 'talk', { who: 'tran', s: 'c5_tran', xp: 120 }),
  Q(5, 'Bậc đá phủ tuyết', 'Dẹp Tuyết Yểm chặn đường lên núi', 'kill', { foe: 'tuyet', lv: 11, n: 6, at: [0, -112], r: 14, xp: 240, gold: 80 }),
  Q(5, 'Gửi ta của lần sau', 'Tìm ba phong thư giấu trên Tuyết Phong', 'gather', { n: 3, pts: [[-15, -172], [17, -168], [-11, -197]], verb: 'Mở thư', c: '#ff8a8a', each: ['c5_thu1', 'c5_thu2', 'c5_thu3'], xp: 260 }),
  Q(5, 'Lần thứ tư', 'Vào sân Thủ Nguyệt Điện', 'go', { at: [0, -188.500], r: 4.500, s: 'c5_su_that', xp: 420, gold: 120, end: 1, time: 17.900 }),

  Q(6, 'Hỏi đúng câu', 'Hỏi Dạ Ly về người dưới đáy hồ', 'talk', { who: 'ly', s: 'c6_ly', xp: 160 }),
  Q(6, 'Phế tích', 'Dẹp Thạch Yểm ở Phế Tích Vô Danh', 'kill', { foe: 'da', lv: 14, n: 6, at: [136, -122], r: 15, xp: 320, gold: 100 }),
  Q(6, 'Ba tấm bia bị đục', 'Đọc ba tấm bia', 'gather', { n: 3, pts: [[139.500, -146], [161, -147], [163, -126]], verb: 'Đọc bia', c: '#c98aff', each: ['c6_bia1', 'c6_bia2', 'c6_bia3'], xp: 320 }),
  Q(6, 'Thạch Yểm Vương', 'Hạ Thạch Yểm Vương', 'boss', { boss: { foe: 'da', lv: 16, name: 'Thạch Yểm Vương', hp: 8, scale: 1.9 }, at: [150, -124], s: 'c6_mo', xp: 480, gold: 200 }),
  Q(6, 'Bài đồng dao', 'Hỏi Tiểu Đậu về bài hát của trẻ con trong trấn', 'talk', { who: 'dau', s: 'c6_dau', xp: 380, gold: 100, end: 1 }),

  Q(7, 'Đêm trước', 'Về Thính Vũ Viện với Thanh Hàn', 'go', { at: [-101, 122], r: 5, s: 'c7_nha', xp: 240, time: 20.500 }),
  Q(7, 'Những người ở lại', 'Chào mọi người trong trấn', 'multi', { who: ['manh', 'ky', 'tu', 'tran'], ss: ['c7_manh', 'c7_ky', 'c7_tu', 'c7_tran'], xp: 320, time: 17 }),
  Q(7, 'Hai vầng trăng', 'Ra Vọng Nguyệt Đình khi trăng lên', 'go', { at: [0, 5], r: 4, s: 'c7_trang', xp: 200, time: 22.500 }),
  Q(7, 'Người cầm đèn', 'Giữ vững trước Tịch Yểm Chi Chủ', 'boss', { boss: { foe: 'hong', lv: 18, name: 'Tịch Yểm Chi Chủ', hp: 15, scale: 1.0 }, at: [0, 30], s: 'c7_ten', xp: 800, gold: 300 }),
  Q(7, 'Trọn khúc Vọng Nguyệt', 'Gảy trọn khúc nhạc, kể cả đoạn cuối', 'guqin', { who: 'han', song: 'full', s: 'c7_ket', xp: 800, end: 1, home: 1 }),

  Q(8, 'Buổi sáng sau đó', 'Ghé Vong Ưu Quán', 'talk', { who: 'manh', s: 'c8_manh', xp: 300, time: 8 }),
  Q(8, 'Chuẩn bị', 'Nhờ bạn bè lo hôn lễ', 'multi', { who: ['tu', 'ky', 'ly'], ss: ['c8_tu', 'c8_ky', 'c8_ly'], xp: 400 }),
  Q(8, 'Lần đầu thành thân', 'Đến cây ước nguyện lúc hoàng hôn', 'go', { at: [0, 128.500], r: 5, s: 'c8_cuoi', xp: 1000, gold: 500, time: 18.200, end: 1 }),
  Q(8, 'Những ngày sau này', 'Sống tiếp: nhận cáo thị, leo tháp, trồng hoa, nhặt ký ức', 'free')
];

const SC = {};
SC.mo_dau = `
@time 22.5
@shot trang
# Người trong trấn kể, cứ hai năm một lần, mặt hồ Vọng Nguyệt lại hiện ra hai vầng trăng.
# Một vầng trên trời. Một vầng dưới đáy nước.
@shot ho
# Đêm ấy, ai nhìn xuống hồ quá lâu, sáng ra sẽ quên mất một người.
@shot ben
@place tran 1.6 75 -1.2
@place dao -0.2 74.4 1.7
tran: Tới bến rồi, cô nương. Đi hết cây cầu là tới đình. Hết đình thì... chỉ còn nước thôi.
dao.smile: Đa tạ lão bá. Tiền đò bao nhiêu?
tran.sad: Khỏi. Lão chở cô... à, khách lần đầu tới trấn thì không lấy tiền. Lệ vậy.
dao: Lệ lạ thật.
@hide tran
@shot cau
# Lâm Tịch Dao, hai mươi sáu tuổi, kiếm khách. Hai năm trước nàng tỉnh dậy trên một chuyến xe buôn, chẳng nhớ gì ngoài tên mình và cách cầm kiếm.
# Trong tay áo nàng có một dải lụa đỏ. Trên lụa là nét chữ của chính nàng: "Về Vọng Nguyệt."
@place dao 0 3.4 3.14
@place han 0 -2.45 0 play
@shot dinh
# Giữa hồ có người đang gảy đàn.
@sfx snap
@pose han idle
@place han 0 -0.5 0
@cast dao han
han.shock: ...
dao: Xin lỗi, ta làm cô nương giật mình. Dây đứt rồi... tay cô chảy máu kìa.
han.calm: Không sao. Dây cũ.
# Áo nàng trắng, tóc nàng cũng trắng, như thể tuyết đã rơi lên đó rồi quên tan.
dao: Ta hỏi câu này hơi đường đột. Chúng ta... từng gặp nhau chưa?
# Gió trên mặt hồ ngừng hẳn.
@close han
han.calm: Chưa.
han.calm: Chúng ta mới gặp lần đầu.
?
+ Vậy mà ta thấy cô rất quen. [2]
han.sad: Đêm có trăng, nhìn ai cũng thấy quen.
+ Khúc vừa rồi tên gì? Nghe như chưa hết. [3]
han.shock: ...Vọng Nguyệt. Nó vốn không có đoạn kết. Người dạy ta nói đoạn cuối thất truyền đã ba trăm năm.
+ Để ta băng tay cho cô trước đã. [4]
@pose dao offer
han.shy: ...Với người lạ nào cô nương cũng vậy sao?
dao.smile: Với người lạ đang chảy máu thì vậy.
@pose dao idle
?.
han: Khuya rồi. Cô vào trấn tìm Vong Ưu Quán, bảo Mạnh Tam Nương là khách trọ. Bà ấy sẽ lo cho cô.
dao: Ta còn chưa biết quý danh.
han: Cố Thanh Hàn. Người giữ hồ này.
dao.smile: Ta là Lâm Tịch Dao.
han.tender: Ta biết rồi.
dao.shock: Hả?
han.calm: Ý ta là, ta nghe rõ rồi.
`;
SC.c1_tra = `
@cast dao manh dau
manh.smile: Ngồi đi cô nương. Trà tới liền.
# Chén trà đặt xuống trước mặt: hoa quế, hai lát gừng, không đường.
dao.shock: Ta... còn chưa gọi.
manh: Ờ ha. Quán này ai vào cũng uống thế.
dau.joy: Đâu có! Con chưa thấy bà bỏ gừng cho ai bao giờ.
manh.angry: Đậu. Đi rửa chén.
dao: Đúng vị ta thích nhất. Lạ thật.
manh.smile: Thiên hạ thì rộng, khẩu vị thì hẹp. Cô tới đây làm gì?
dao: Tìm một người biết ta là ai.
manh.sad: Vậy ta chịu. Chuyện của chính ta, ta còn quên gần hết.
dau.joy: ♪ Trăng một, trăng hai, ai chờ, ai đợi. Hồng rơi đáy nước, dược nở trên đồi ♪
dao.smile: Bài gì vui tai vậy, nhóc?
dau.joy: Đồng dao! Cả trấn ai cũng thuộc, mà không ai nhớ là ai dạy.
manh: Kiếm của cô mẻ rồi kìa. Qua Hạ Gia Thiết Phố bên kia quảng trường, tìm con bé Vân Kỳ. Dạo này ban đêm bờ hồ không yên.
@give banhbao 3
`;
SC.c1_ren = `
@cast dao ky
ky.calm: Kiếm tốt. Người dùng kiếm thì phá.
dao.angry: Này.
ky.smile: Khen đấy. Mẻ ba chỗ, chỗ nào cũng là vết đỡ đòn thay người khác. Kẻ chỉ lo cho mình thì kiếm không mẻ kiểu này.
dao.sad: Ta không nhớ đã đỡ thay cho ai.
ky.calm: Kiếm nhớ là được.
@sfx hit
ky: Xong. Nghe cho kỹ: bấm chuột trái hoặc J để chém, Q phóng kiếm khí, E múa hoa vũ, Shift lướt tránh đòn. Thấy vòng đỏ dưới chân thì đừng đứng đó.
ky: Bờ đông đêm nay có yểm linh. Chúng không ăn thịt. Chúng ăn ký ức. Để chúng chạm lâu quá là quên đường về nhà.
dao: Đánh được không?
ky.smile: Được. Chúng sợ nhất người nhớ rõ mình đang bảo vệ ai.
`;
SC.c1_han = `
@cast dao han
han.shock: Cô bị thương?
dao.smile: Xước thôi. Mấy cái mặt nạ ấy... lúc chạm vào ta, chúng khựng lại. Như thể đã lục rồi, và biết trong ta chẳng còn gì để lấy.
han.sad: ...
dao: Rốt cuộc chúng là gì?
han.calm: Sương của hồ. Cứ hai năm, đêm hai vầng trăng, sương dâng lên thành Tịch Yểm. Nếu không có người tự nguyện dâng ký ức xuống hồ, cả trấn sẽ quên hết: quên tên, quên mặt, quên đường về.
dao: Dâng rồi thì sao?
han: Thì trấn được thêm hai năm. Còn người ấy quên sạch.
dao.sad: Đêm hai vầng trăng kế tiếp là khi nào?
han: Cuối mùa này.
?
+ Vậy lần này ai sẽ dâng? [2]
han.calm: Người giữ hồ. Là ta.
dao: Cô nói như nói chuyện đi chợ.
+ Ta ở lại giúp cô. [4]
han.shock: Cô nương không nợ gì trấn này.
dao.smile: Ta không nhớ mình nợ ai. Nên cứ trả trước cho chắc.
?.
han.tender: ...Trấn đang thiếu một người gác đêm. Có nhà ở. Để trống đã hai năm.
han: Thính Vũ Viện, phía tây trấn. Ta dẫn cô đi.
@follow 1
`;
SC.c1_nha = `
@time 23
@cast dao han
@shot nha
# Thính Vũ Viện. Hàng rào tre, sáu luống đất, một cây đào nghiêng về phía cửa sổ.
@cast dao han
dao: Đôi hài trước cửa... vừa chân ta.
han.calm: Trùng hợp.
dao: Giá kiếm đúng tầm tay. Gối cũng đúng tầm cao. Chủ cũ nhà này là người thế nào?
han.tender: Ồn ào. Hay cười. Ngủ hay đạp chăn. Nấu ăn rất dở mà không ai dám nói.
dao.smile: Nghe là biết cô thích người ta.
@close han
han.sad: ...
dao: Người ấy đâu rồi?
han.calm: Đi xa.
?
+ Người ấy sẽ về chứ? [3]
han.tender: Lần nào cũng về.
+ Cô đợi lâu chưa? [3]
han.calm: Lâu. Nhưng ta quen đợi rồi.
?.
han: Đất trong vườn còn tốt. Muốn trồng gì cứ trồng. Đêm nay ngủ sớm đi, Lâm cô nương.
# Nàng đi tới cổng thì dừng lại, không quay đầu.
han.sad: Đêm lạnh. Nhớ... đắp chăn.
@give hatthao 3
@give hatsen 1
@tip Vườn đã mở. Đến các luống đất ở Thính Vũ Viện để gieo hạt.
`;
SC.c2_dau = `
@cast dao dau ba han
dau.cry: Chị Dao! Bà nội con... bà hỏi con là con nhà ai.
ba.smile: Cậu bé này ngoan quá. Con nhà ai mà lạc tới đây vậy?
dau.cry: Con là Đậu mà nội. Đậu của nội nè.
ba.smile: Đậu à. Tên hay ghê.
dao.sad: ...
@cast dao manh han
manh.sad: Sương từ Đào Hoa Lâm tràn xuống từ hôm qua. Đào lộ sắc với gừng già thì giữ người ta lại được thêm ít lâu.
dao: Thêm ít lâu thôi sao?
manh.calm: Cái gì cũng chỉ giữ được thêm ít lâu, cô nương. Muốn còn thì phải giữ hoài.
dao.angry: Ta đi hái.
han: Ta đi cùng.
dao.smile: Cố cô nương biết đánh nhau sao?
han.calm: Biết một ít.
@sfx ice
# Thanh Hàn phẩy tay. Vũng nước đầu ngõ đông thành băng, dài tới tận cổng trấn.
dao.shock: "Một ít".
@follow 1
@unlock_r
@tip Thanh Hàn đồng hành cùng bạn: nàng đóng băng kẻ địch và hồi sức cho bạn. Bấm R khi đầy khí để tung Song Nguyệt Hợp Bích.
`;
SC.c2_lo = `
@cast dao han
dao: Đủ rồi. Lối tắt ra cây đào cổ là bên trái, qua tảng đá hình con rùa.
han.shock: Cô nương từng tới đây?
dao.shock: ...Chưa. Ta không biết sao ta biết. Chân ta biết.
han.sad: Chân cô nhớ dai thật.
`;
SC.c2_cay = `
@cast dao han
@shot daoco
# Cây đào cổ treo đầy lụa đỏ. Có dải đã bạc tới mức không còn đọc được chữ.
@cast dao han
dao: Người ta treo tên mình lên để cầu duyên à?
han.calm: Cầu đừng quên. Ở trấn này, hai việc đó là một.
# Tịch Dao với tay. Một dải lụa như tự tìm đến ngón tay nàng. Trên lụa có hai cái tên. Tên sau còn đọc được chữ "Hàn". Tên trước đã bị ai đó cẩn thận cắt đi.
dao: Của cô?
han.sad: Của ta.
dao: Sao lại cắt tên người kia?
@close han
han.cry: Để nếu người ấy quay lại, người ấy sẽ không thấy.
@sfx boom
# Mặt đất rung lên. Hoa rụng ngược lên trời.
han.angry: Lùi ra sau ta!
`;
SC.c2_sau = `
@cast dao han
@pose han hurt
dao.shock: Cố cô nương! Đỡ ta... à không, để ta đỡ cô.
@pair hold
han.calm: Ta không sao. Chỉ hơi lạnh.
dao: Cô là người điều khiển băng.
han.shy: ...Người điều khiển băng cũng biết lạnh.
dao: Lúc nó lao tới, cô gọi ta là gì?
han.shock: Lâm cô nương.
dao.sly: Không phải. Cô gọi "A Dao".
han.shy: Cô nghe nhầm. Gió lớn.
?
+ Vậy gọi lại một lần cho ta nghe thử. [5]
@close han
han.shy: ...A Dao.
# Hoa đào rơi đúng một cánh lên vai nàng. Không ai phủi đi.
+ Ừ. Gió lớn thật. [3]
han.tender: ...Đa tạ.
dao.smile: Đa tạ gió à?
+ Gọi vậy cũng được. Ta thích. [4]
han.shock: Cô... thích?
dao.smile: Nghe như có ai đang đợi ta về ăn cơm.
?.
@pair none
han: Về thôi. Bà của Đậu đang đợi thuốc.
`;
SC.c2_thuoc = `
@cast dao manh ba dau
# Đào lộ, ba lát gừng già, lửa nhỏ. Bà cụ uống hết một chén, rồi nhìn thằng bé rất lâu.
ba.shock: Đậu? Sao gầy thế này hả con? Ăn cơm chưa?
dau.cry: Nội ơi!
@cast dao han manh
manh.smile: Cố cô nương, vẫn bàn cũ nhé?
han.calm: Vâng. Phiền Tam Nương.
manh: Hôm nào cô cũng tới, uống một chén, nhìn ta pha trà rồi về. Cô có chuyện gì buồn à?
@close han
han.tender: Không. Trà ngon.
# Tịch Dao nhìn hai người. Thanh Hàn cầm chén bằng cả hai tay, như đứa trẻ được cho thứ gì quý lắm.
dao.sad: (Nàng nhìn bà ấy như nhìn mẹ. Còn bà ấy nhìn nàng như nhìn khách.)
@give tradao 2
@give hoadao 2
@tip Bảng cáo thị ở cổng trấn đã nhận việc mỗi ngày. Lão Trần cho mượn cần câu ở bến thuyền.
`;
SC.c3_di = `
@cast dao han
dao: Dây đàn vẫn chưa thay à?
han.calm: Loại dây này chỉ Trúc Hải có. Người bán không lấy tiền, nên phiền.
dao: Không lấy tiền thì lấy gì?
han: Tuỳ hứng.
dao.smile: Vậy ta đi với cô. Ta giỏi mặc cả.
han.smile: Cô không giỏi chút nào.
dao: Sao cô biết?
han.calm: ...Đoán.
@follow 1
`;
SC.c3_mua = `
@rain 1
@cast dao han
# Mưa đổ xuống Trúc Hải không báo trước. Cả rừng tre kêu lên như ngàn dây đàn cùng gảy một lúc.
@pose han umb
@umb han 1
dao: Cô mang theo một chiếc dù?
han.calm: Ừ.
dao: Chỉ một chiếc.
han.shy: ...Ừ.
@pair walk
dao: Vai trái cô ướt hết rồi.
han: Dù nhỏ.
dao: Dù không nhỏ. Cô nghiêng dù sang ta.
@close han
han.shy: Đường trơn. Nhìn dưới chân đi.
?
+ (Kéo nàng sát lại, để dù che được cả hai.) [6]
@pair hold
han.shock: ...
dao.smile: Vậy là không ai ướt.
han.tender: Ừ. Không ai ướt.
+ (Nắm cán dù, dựng thẳng lại.) [4]
dao.angry: Cô ốm thì ai đàn cho ta nghe?
han.shy: Cô thích nghe ta đàn?
dao.shy: ...Đường trơn. Nhìn dưới chân đi.
+ (Không nói gì, chỉ đi chậm hơn.) [5]
# Rừng tre dài ba dặm. Hai người đi hết gần một canh giờ. Không ai nhắc tới chuyện đi nhanh lên.
?.
@pair none
@umb han 0
@rain 0
`;
SC.c3_ly = `
@cast dao ly han
ly.sly: Ô kìa. Hai vị lại tới.
dao: "Lại"?
ly.smile: Ta nói "hai vị tới". Tai cô nương dính nước mưa rồi.
han.angry: Dạ Ly.
ly.joy: Biết rồi, biết rồi. Hồ ly giữ lời.
ly: Dây tơ trúc phải không? Giá là bốn búp măng ngọc, và một câu nói thật.
dao: Thật về chuyện gì?
ly.sly: Măng trước, thật sau. Cẩn thận mấy cái đèn lồng biết bay. Chúng bắn lửa từ xa.
`;
SC.c3_ly2 = `
@cast dao ly han
ly.joy: Măng giòn thật. Giờ tới câu nói thật. Lâm cô nương, cô sợ điều gì nhất?
?
+ Sợ nhớ lại, rồi phát hiện mình từng là người xấu. [2]
ly.smile: Người xấu không sợ chuyện đó đâu.
+ Sợ có ai đó đang đợi mình mà mình không biết. [6]
@close han
han.cry: ...
ly.calm: Câu trả lời lần này hay hơn.
dao: Lần này?
+ Sợ hồ ly tăng giá. [3]
ly.laugh: Ha! Cho nợ câu này. Lần nào cô cũng đùa đúng chỗ ta định thu lãi.
dao: Lần nào?
?.
ly.sly: Ta buôn bán bốn trăm năm. Khách nào chẳng có lần này lần khác. Dây đàn đây.
# Lúc Tịch Dao quay đi, Dạ Ly kéo tay áo Thanh Hàn.
@cast ly han
ly.sad: Lần thứ tư rồi, Cố Thanh Hàn. Nàng chịu được mấy lần nữa?
han.calm: Bao nhiêu cũng được.
@give daydan 1
`;
SC.c3_dan = `
@cast dao han
# Khúc nhạc dừng ở chỗ nó vẫn luôn dừng.
# Nhưng Tịch Dao vẫn ngân tiếp. Năm nốt, rồi bảy nốt, như người ta bước xuống bậc thềm nhà mình trong bóng tối.
han.shock: Đoạn đó... cô nghe ở đâu?
dao.shock: Ta không biết. Không phải nó vốn vậy sao?
@close han
han.cry: Ba trăm năm nay không ai biết đoạn đó.
dao.sad: Lúc ngân, ta thấy lạnh. Như đang ở dưới nước rất sâu. Và có ai đang khóc.
?
+ Sao cô lại khóc? [4]
han.tender: Dây mới. Chưa quen tay.
dao: Cô dùng dây đàn làm cớ hai lần rồi đấy.
+ (Lau nước mắt cho nàng.) [7]
@pose dao reach
han.shy: ...
# Thanh Hàn nghiêng mặt vào lòng bàn tay ấy, chỉ một thoáng, như một thói quen cũ. Rồi giật mình lùi lại.
@pose dao idle
?.
han.calm: Mấy hôm nữa trấn có hội hoa đăng. Cô... có muốn đi xem không?
dao.joy: Cô đang rủ ta?
han.shy: Ta đang báo lịch của trấn.
`;
SC.c4_ao = `
@cast dao tu
tu.laugh: Cuối cùng cũng có người mặc được bộ này! Đứng yên, đứng yên.
dao: Cô còn chưa đo.
tu.smile: Số đo của cô ta có sẵn từ hai năm... từ hai mắt. Ta nhìn là ra. Nghề mà.
dao.shock: Vừa khít.
tu.sly: Bộ kia đưa Cố cô nương. Đồ đôi đó.
dao.shy: Đ... đồ đôi gì chứ.
tu.joy: Màu trời đêm với màu đèn lồng. Thiếu một bên là bên kia hết sáng. Đi đi, còn đèn chưa treo kìa!
@outfit dang
@tip Y phục mới: mở bảng Y phục (phím C) để thay áo cho cả hai người.
`;
SC.c4_ky = `
@cast dao ky
ky.sad: Ta rèn được kiếm chém sắt. Mà không đưa nổi cây trâm cho một người.
dao.sly: Cẩm Tú?
ky.shock: Ai nói?!
dao.smile: Cả trấn.
ky.shy: Cô đưa giúp ta đi.
?
+ Không. Tự đưa. [0]
ky.angry: Cô ác lắm.
dao.smile: Kiếm của ta mẻ ba chỗ vì đỡ đòn thay người khác. Chỗ này ta không đỡ thay được.
+ Cô sợ gì? [0]
ky.sad: Sợ nàng ấy cười.
dao: Nàng ấy cười suốt ngày mà.
ky.shy: ...Ừ. Nên mới thích.
?.
ky.calm: Thôi được. Tối nay. Còn cô? Người ta chờ dưới cây ước nguyện từ chiều rồi kìa.
`;
SC.c4_hen = `
@time 20
@festival 1
@wear dang
@cast dao han
@shot hoi
# Đêm hoa đăng. Đèn thắp kín từ cổng trấn ra tới mép hồ.
@cast dao han
dao.shy: Cô mặc màu này...
han: Không hợp?
dao.shy: Hợp. Hợp tới mức ta quên mất định nói gì.
han.shy: ...
dao: Cẩm Tú bảo đây là đồ đôi.
han.calm: Ta biết. Ta trả tiền mà.
dao.shock: Cô...
@pose han offer
han.tender: Đi thôi. Đông người lắm, coi chừng lạc.
?
+ (Nắm lấy tay nàng.) [7]
@pair hold
han.shock: ...
dao.smile: Cô bảo coi chừng lạc mà.
han.tender: Ừ. Đừng buông.
+ (Nắm lấy tay áo nàng.) [5]
@pair hold
han.smile: Tay áo cũng được.
dao.shy: Tay áo trước đã.
?.
`;
SC.c4_dang = `
@time 20.8
@festival 1
@cast dao han
@shot hoadang
# Hàng trăm ngọn đèn trôi ra giữa hồ, chậm như thể không muốn đi.
@cast dao han
@pair hold
han: Viết điều ước lên đèn. Đừng nói ra.
dao: Cô ước gì?
han.smile: Nói ra thì mất linh.
dao: Vậy ta chịu mất linh. Ta ước nhớ lại được.
han.sad: Đừng ước vậy.
dao: Vì sao?
han.sad: Nếu nhớ lại rồi cô sẽ đau thì sao?
?
+ Đau thì cũng là của ta. [4]
han.cry: Câu này... cô vẫn nói y như vậy.
+ Vậy lúc đó cô ở cạnh ta là được. [6]
@close han
han.cry: Ta vẫn luôn ở cạnh.
+ Trong những gì ta quên, có cô không? [8]
@close han
han.cry: ...
# Nàng không trả lời. Nhưng tay nàng siết chặt tay ta tới phát đau.
?.
@pair none
@dist .55
dao.tender: Thanh Hàn. Nhìn ta này.
han.shy: ...
# Hai người gần tới mức nghe được hơi thở của nhau. Rồi tất cả đèn trên hồ cùng tắt.
@festival 0
@sfx boom
han.shock: A Dao, sau lưng nàng!
`;
SC.c4_thuong = `
@cast dao han
@pose han fallen
@pose dao sit
@dist .8
dao.cry: Thanh Hàn! Ai bảo nàng đỡ! Ai bảo nàng đỡ thay ta!
han.sad: A Dao... đừng xuống hồ... lần nữa...
dao.shock: Lần nữa?
# Thanh Hàn ngất đi. Từ tay áo nàng rơi ra ba dải lụa đỏ, cũ mới khác nhau.
# Trên cả ba dải là cùng một câu, cùng một nét chữ. Nét chữ của ta.
@close dao
dao.cry: "Về Vọng Nguyệt." "Về Vọng Nguyệt." "Về Vọng Nguyệt."
dao.cry: Nàng giữ ba dải. Ta đang giữ dải thứ tư.
@follow 0
`;
SC.c5_manh = `
@cast dao manh
manh: Con bé ngủ rồi. Vết thương không sâu. Nó gọi tên cô suốt đêm.
dao.sad: Tam Nương. Người giữ hồ đời trước là ai?
manh.calm: Nghe nói là ta.
dao.shock: Nghe nói?
manh.sad: Mười năm trước ta dâng ký ức cho hồ. Sáng ra người ta chỉ cho ta cái quán này, bảo là của ta. Ta pha thử một ấm, thấy tay mình biết làm. Thế là ở lại.
manh.sad: Người ta còn bảo ta từng nuôi một đứa học trò từ nhỏ. Ta hỏi học trò ta đâu. Ai cũng nhìn đi chỗ khác.
# Tịch Dao nhìn vào phòng trong. Thanh Hàn nằm quay mặt vào tường. Vai nàng khẽ run.
dao.cry: ...Tam Nương. Mỗi ngày có một cô nương tóc trắng tới uống trà...
manh.shock: Ừ. Con bé ấy ngoan lắm. Sao cô lại khóc?
manh.calm: Muốn biết chuyện của cô thì lên Thủ Nguyệt Điện trên Tuyết Phong. Sổ của người giữ hồ ghi đủ tên những ai từng xuống nước.
@give canhtuyet 1
`;
SC.c5_tran = `
@cast dao tran
dao: Lão bá. Đêm đó lão nói "lão chở cô" rồi ngừng. Lão định nói gì?
tran.sad: ...
tran.sad: Hai năm trước có người trả lão năm mươi lượng, bảo chở cô đi thật xa. Dặn thêm: nếu cô đòi quay lại thì đừng chở.
dao: Ai trả?
tran: Cô biết mà.
dao.cry: Vậy sao lão chở ta về?
@close tran
tran.smile: Lão già rồi. Hay quên. Quên mất là đã nhận tiền.
tran: Người ta trả lão năm mươi lượng mà khóc ướt cả mạn thuyền. Tiền ấy lão đâu dám tiêu.
@give calua 1
`;
SC.c5_thu1 = `
@read
# Phong thư thứ nhất. Giấy đã ngả vàng, chữ viết vội.
# "Gửi ta của lần sau. Nếu ngươi đọc được thư này thì ta đã làm xong rồi."
# "Ở đây có một người tên Cố Thanh Hàn. Nàng định dâng ký ức của mình cho hồ. Ta thử tưởng tượng cảnh nàng nhìn ta như người lạ. Ta không chịu được. Nên ta đi trước."
# "Đừng khen. Ta ích kỷ vậy đó."
`;
SC.c5_thu2 = `
@read
# Phong thư thứ hai. Có vết nước ở góc.
# "Gửi ta của lần sau. Nàng sẽ nói 'chúng ta mới gặp lần đầu'. Đừng tin. Nhìn tay nàng lúc nàng nói câu ấy: nàng bấm móng tay vào lòng bàn tay."
# "Còn một chuyện. Dưới đáy hồ có người khóc. Ta nghe rõ. Người ấy cứ hỏi mãi một câu: ta tên gì?"
# "Hồ không đói. Hồ đang tìm."
`;
SC.c5_thu3 = `
@read
# Phong thư thứ ba. Chữ rất ngay ngắn, như thể người viết đã chuẩn bị từ lâu.
# "Gửi ta của lần sau. Vậy là ngươi lại yêu nàng rồi. Hết thuốc chữa. Ta biết, vì ta cũng vậy."
# "Lần này ta học được khúc nhạc của người dưới đáy hồ. Ta sẽ cố mang đoạn cuối về, giấu ở chỗ nước không lấy được: trong tay, trong chân, trong cổ họng."
# "Tóc nàng bạc là vì lần đầu tiên. Đừng để có lần thứ tư. Đi cùng nhau, hoặc đừng đi."
@sfx shard
`;
SC.c5_su_that = `
@time 17.9
@cast dao han
@shot dien
# Tuyết ngừng rơi. Có người đứng cuối sân, áo khoác vội, chưa kịp búi tóc.
@cast dao han
@dist 1.9
han.sad: Nàng đọc hết rồi.
dao.cry: Ba lần.
han.sad: Ba lần.
dao.cry: Đêm đầu tiên ta hỏi chúng ta từng gặp nhau chưa. Nàng nói chưa.
han.calm: Câu ấy ta tập trước gương. Một trăm lẻ tám lần. Lần nào cũng hỏng ở chữ "đầu".
@dist 1.3
dao.angry: Sao không nói thật với ta?
han.sad: Lần thứ hai ta có nói. Nàng nhớ lại được một nửa, vừa đủ để nhớ vì sao lần trước nàng xuống hồ. Rồi nàng lại xuống.
han.sad: Lần thứ ba ta không nói. Ta lạnh nhạt, ta đuổi nàng, ta bắt nàng ngủ ở chuồng ngựa.
han.tender: Nàng dọn chuồng ngựa sạch bong, rồi sáng nào cũng đem trà lên cho ta.
dao.cry: Nghe đúng là ta.
han.cry: Lần này, ta trả tiền cho lão Trần chở nàng đi thật xa.
dao: Lão quên mất rồi.
han.tender: Ừ. Lão quên mất rồi.
@close dao
dao.cry: Còn tóc nàng.
@close han
han.calm: Một đêm thôi. Sáng ra soi gương, ta nghĩ cũng tốt, nàng sẽ không nhận ra ta. Vậy mà câu đầu tiên nàng nói với ta là "tóc cô nương đẹp quá".
?
+ Ta không nhớ ba lần ấy. Nhưng lần này, ta yêu nàng từ đầu, tự ta. [12]
han.cry: ...
+ Xin lỗi. Vì đã bỏ nàng lại ba lần. [9]
han.cry: Đừng xin lỗi. Ba lần nàng quên ta, ba lần nàng lại yêu ta từ đầu. Trên đời mấy ai được cùng một người yêu tới bốn lần?
+ (Không nói gì. Bước tới ôm nàng.) [12]
# Tuyết trên vai nàng tan ra, ướt cả tay áo ta.
?.
@pair hug
@cam near
# Nàng ôm ta rất chặt, như người ta giữ một thứ đã rơi khỏi tay ba lần.
han.cry: A Dao.
dao.tender: Ta đây.
han.cry: A Dao.
dao.tender: Ừ. Ta đây.
@pair kiss
@petals
# Giữa hai người không còn khoảng nào cho gió lọt qua.
@sfx heart
@pair hold
dao.calm: Thư nói hồ không đói. Hồ đang tìm một cái tên.
han.shock: Người giữ hồ mười sáu đời chưa ai từng hỏi hồ muốn gì.
dao.smile: Vậy lần này mình hỏi. Cùng nhau.
@follow 1
`;
SC.c6_ly = `
@cast dao ly han
ly.calm: Cuối cùng cũng hỏi đúng câu.
dao: Cô biết người dưới đáy hồ?
ly.sad: Biết. Nàng ấy múa đẹp lắm. Còn nợ ta ba vò rượu. Cười thì cả đồi nghe thấy.
dao: Tên nàng ấy là gì?
@close ly
ly.cry: Ta không nhớ. Ta sống bốn trăm năm, nhớ từng người nợ tiền ta. Chỉ mất đúng một cái tên. Có kẻ đã xoá nó, xoá tới tận trong đầu hồ ly.
ly.sad: Ra Phế Tích phía đông bắc đi. Bia ở đó bị đục, nhưng đá không giỏi quên bằng người.
`;
SC.c6_bia1 = `
@read
# "Năm thứ nhất, Nguyệt Cơ dựng đình giữa hồ. Đêm đêm một người đàn, một người múa."
# "Người múa tên là █ █."
# Chỗ cái tên bị đục rất sâu. Không phải đục một nhát. Đục nhiều đêm.
`;
SC.c6_bia2 = `
@read
# "Năm thứ bảy, nước hồ hoá độc, trong trấn người chết không kịp chôn. █ █ vốn là thầy thuốc, đem thân mình làm thuốc dẫn, xuống hồ giải độc."
# "Trước khi xuống, nàng dặn Nguyệt Cơ: thắp đèn, đợi ta."
`;
SC.c6_bia3 = `
@read
# "Nguyệt Cơ đợi ba năm thì không đợi nổi nữa. Nàng đục tên người ấy khỏi mọi tấm bia, xoá khỏi mọi bài ca, rồi xuống hồ, dâng ký ức của chính mình."
# "Từ đó nàng không còn đau. Từ đó dưới đáy hồ có một ngọn đèn đi quanh, không biết mình là ai, chỉ biết mình đang được đợi."
@sfx shard
`;
SC.c6_mo = `
@cast dao han
@shot tuong
# Đá vỡ, để lộ bức tượng một người cầm đèn. Khuôn mặt đã bị đục phẳng.
@cast dao han
han.shock: Vầng trăng thứ hai không phải trăng.
dao.sad: Là đèn của nàng ấy.
han.cry: Ba trăm năm. Mười sáu đời chúng ta đem ký ức ném xuống cho một người chỉ muốn hỏi tên mình.
dao: Nàng ấy lục ký ức của từng người, tìm xem có ai còn nhớ mình không. Tìm không thấy thì đi, hai năm sau lại lên.
?
+ Nguyệt Cơ thật tàn nhẫn. [2]
han.sad: Ta hiểu nàng ấy. Đêm đầu tiên mất nàng, ta cũng từng đứng ở mép hồ, nghĩ: hay là quên đi cho xong.
dao: Sao nàng không quên?
han.tender: Vì nếu ta quên, lần sau nàng về, ai pha trà gừng cho nàng?
+ Nàng có từng muốn quên ta không? [5]
@close han
han.tender: Có. Đúng một đêm. Rồi ta nghĩ, nếu nàng về mà không ai đợi thì sao.
?.
dao: Xoá khỏi bia, xoá khỏi bài ca, xoá cả trong đầu hồ ly. Có chỗ nào Nguyệt Cơ quên xoá không?
# Đâu đó trong đầu nàng, một giọng trẻ con líu lo hát.
dao.shock: ...Bài hát của trẻ con.
`;
SC.c6_dau = `
@cast dao dau han
dao: Đậu này, bài đồng dao của con, hát lại cho ta nghe với.
dau.joy: ♪ Trăng một, trăng hai. Ai chờ, ai đợi. Hồng rơi đáy nước. Dược nở trên đồi ♪
dao: Chậm thôi. Hai câu cuối.
dau: Hồng rơi đáy nước... Dược nở trên đồi...
han.shock: Người lớn ngại ngùng thì xoá được. Trẻ con thì không ai để ý.
# Cái tên nằm trong bài hát suốt ba trăm năm. Là gì?
?!
+ Thuỷ Đồi
dau: Hả? Tên gì kỳ vậy chị? Con thấy chữ đầu câu mới quan trọng chứ.
!retry
+ Hồng Dược
@sfx shard
@close dao
dao.cry: Hồng Dược. Nàng ấy tên Hồng Dược.
!ok
+ Nguyệt Đợi
dau: Đó là trăng với đợi mà. Chị nghe hai câu cuối cơ.
!retry
?.
han.cry: Hồng Dược.
# Ngoài hồ, lặng gió, mà nước bỗng gợn một vòng rất lớn.
dau.shock: Con hát sai hả?
dao.tender: Không. Con hát đúng. Cả trấn này chỉ có trẻ con là hát đúng.
`;
SC.c7_nha = `
@time 21
@cast dao han
@shot nha
# Đêm cuối trước khi trăng tròn.
@cast dao han
@pair lean
dao: Nếu mai không gọi được nàng ấy thì sao?
han.calm: Thì ta quên nàng, hoặc nàng quên ta. Hoặc cả hai cùng quên.
dao.smile: Cả hai cùng quên cũng hay. Ta sẽ lại thấy cô nương tóc trắng giữa hồ, hỏi: chúng ta từng gặp nhau chưa?
han.tender: Còn ta sẽ nói: chưa. Nhưng ta muốn.
?
+ (Hôn lên trán nàng.) [8]
@pair kiss
@sfx heart
# Ngoài hiên, cây đào rụng hoa xuống sáu luống đất nàng đã trồng.
@pair lean
han.shy: Lần nào nàng cũng hôn chỗ này trước.
dao.smile: Vậy là ta có gu ổn định.
+ Kể ta nghe một chuyện ta đã quên đi. [6]
han.smile: Lần thứ nhất, nàng nấu cháo cháy đen, rồi bảo đó là cháo mè.
dao.joy: Nàng có ăn không?
han.tender: Ăn hết. Ba bát.
?.
han: A Dao. Mai cùng xuống. Không ai đi trước, không ai ở lại.
dao.tender: Cùng xuống. Cùng lên.
@pair none
`;
SC.c7_manh = `
@cast dao manh
manh.smile: Trà gừng, không đường. Uống cho ấm bụng rồi hãy đi.
manh.sad: Này, nói với con bé tóc trắng... ta không nhớ nó là ai. Nhưng hôm nào nó không tới, ta pha thừa một chén.
`;
SC.c7_ky = `
@cast dao ky tu
ky.calm: Kiếm ta mài lại rồi. Không mẻ nữa đâu.
tu.joy: Kỳ Kỳ nói lúc nàng ấy mài kiếm có khóc!
ky.angry: Khói lò!
dao.smile: Trâm đẹp đấy, Cẩm Tú.
tu.shy: Đẹp ha? Có người đưa mà tay run như bắt gà.
@give quang 4
`;
SC.c7_tu = `
@cast dao tu
tu.sad: Ta may xong hai bộ áo đỏ rồi. Không nói cho ai đâu.
dao.shock: Áo đỏ gì?
tu.smile: Áo đỏ thì chỉ dùng cho một việc thôi. Nên hai người phải về đó.
@give canhtuyet 2
`;
SC.c7_tran = `
@cast dao tran
tran: Lão chèo thuyền chờ ở mép đình. Không lấy tiền.
dao.smile: Lệ của trấn?
tran.smile: Lệ của lão.
`;
SC.c7_trang = `
@time 23
@twin 1
@cast dao han
@shot haitrang
# Mặt hồ phẳng như gương. Một vầng trăng trên trời.
# Và dưới đáy nước, một vầng nữa, đang chậm rãi đi tìm.
@cast dao han
@pair hold
han.calm: Nàng ấy tới rồi.
?!
+ Cùng xuống. [10]
dao.tender: Một, hai, ba.
han.tender: Lần này để ta đếm.
!ok
+ (Buông tay nàng. Xuống một mình.) [0]
han.shock: A Dao?
# Thanh Hàn đang nhìn nàng. Nàng thật sự muốn đi một mình lần nữa sao?
!alone
?.
@pair none
@sfx boom
la: ...Ai...
la: ...Ai còn nhớ ta...
`;
SC.c7_alone = `
@cast dao han
dao.cry: Xin lỗi. Ta tập trước rồi. Một trăm lẻ tám lần.
@pose dao reach
han.cry: Lâm Tịch Dao! Nàng dám!
@fade 1
# Nước lạnh. Rồi hết lạnh.
# Nàng gọi hai tiếng "Hồng Dược". Ngọn đèn dưới đáy hồ dừng lại, lần đầu tiên sau ba trăm năm.
# Người cầm đèn cúi đầu cảm tạ. Rồi sương tan, và cái giá cuối cùng khép lại trên một người.
@twin 0
@time 6.4
@fade 0
@cast dao han
@pair lean
dao.calm: ...Cô nương. Chúng ta từng gặp nhau chưa?
@close han
# Thanh Hàn nhìn nàng thật lâu. Một trăm lẻ tám lần tập, lần này nàng không dùng tới.
han.cry: Rồi. Bốn lần.
han.tender: Để ta kể nàng nghe, từ đầu.
@ending khuyet
`;
SC.c7_ten = `
@cast dao han hongd
@pose hongd rage
hongd.cry: Ta lục ba trăm năm. Mười sáu người. Không ai nhớ ta.
hongd.angry: Các ngươi cũng vậy thôi. Đưa đây. Đưa hết đây.
# Nàng đưa tay về phía hai người. Trong mắt nàng không có ác ý, chỉ có một câu hỏi.
?!
+ Ngươi là Tịch Yểm!
@sfx hurt
hongd.cry: Không phải... đó không phải tên ta...
!retry
+ Hồng Dược!
@sfx shard
!ok
+ Nguyệt Cơ!
hongd.sad: ...Đó là tên người ta đợi. Còn ta?
!retry
?.
@swap hongd hongt
@pose hongt idle
@close hongt
hongt.shock: ...
hongt.cry: Hồng... Dược.
hongt.cry: Phải rồi. Hồng của hoa, dược của thuốc. Nàng ấy đặt cho ta.
hongt.sad: Nàng ấy đâu? Nàng ấy bảo sẽ thắp đèn đợi ta. Ta sợ nàng ấy không thấy đường, nên ta cũng thắp đèn.
han.cry: ...Khúc nhạc. Người giữ hồ truyền nhau cây đàn của nàng ấy. Nếu nàng ấy còn ở đâu, thì là ở trong đó.
dao: Mười sáu đời đàn thiếu đoạn cuối, nên nàng ấy chưa từng nghe thấy ai gọi. Lần này mình gảy cho hết.
`;
SC.c7_ket = `
@flag fullTune
@cast hongt nguyet dao han
@place hongt -1.2 4.2 1.57
@place nguyet 1.1 4.2 -1.57
@pose nguyet idle
@shot dinh2
# Nốt cuối cùng rơi xuống. Trên dây đàn, trăng đọng lại thành hình một người.
@cast hongt nguyet
nguyet.cry: Ta đã quên nàng. Ta đục tên nàng khỏi đá, vì đêm nào ta cũng sờ thấy nó.
hongt.cry: Nàng đợi ta ba năm.
nguyet.cry: Ta chỉ đợi được ba năm.
@close hongt
hongt.tender: Vậy là hơn ta tưởng. Ta tưởng nàng sẽ chạy theo ta ngay hôm đó.
@pair2 hug
# Hai ngọn đèn chập lại làm một.
@place hongt 0 1.6 0
@place nguyet .95 1.25 -.45
@cast hongt dao han
hongt.smile: Hai cô nương. Ta cầm ba trăm năm ký ức của người khác, giờ phải trả. Nhưng đèn sắp cạn dầu, ta chỉ kịp soi đường về cho một người.
hongt.sad: Trả cho ai?
?
+ Cho ta. Trả lại ba lần ấy. {co}
+ Cho Mạnh Tam Nương. {tan}
+ Cho tất cả. Phần của ta, ta đã tự nhặt về rồi. {vien}
?.
`;
SC.e_co = `
@cast dao han
# Ba mùa thu cùng ùa về một lúc.
dao.cry: Cháo mè. Chuồng ngựa. Dải lụa đầu tiên, nàng giận không nói với ta hai ngày.
han.cry: Ba ngày.
dao.cry: Nàng đợi ta. Ta nhìn thấy hết rồi. Nàng đợi ta như thế nào, ta thấy hết rồi.
@pair hug
han.tender: Mừng nàng về nhà.
# Ở Vong Ưu Quán, Mạnh Tam Nương pha thừa một chén trà, và không hiểu sao mình lại khóc.
@ending co
`;
SC.e_tan = `
@cast dao han
han.shock: A Dao. Đó là ký ức của nàng...
dao.tender: Ta không cần ba lần trước. Ta có lần này.
dao.smile: Nàng thì chỉ có một người thầy.
@place dao 1.2 3.3 -.3
@place manh 0 5.6 3.14
@cast han manh
# Có tiếng guốc chạy trên cầu. Mạnh Tam Nương chưa bao giờ chạy như thế.
manh.cry: Hàn Nhi. Hàn Nhi của ta. Sao tóc con trắng hết rồi?
@close han
han.cry: ...Sư phụ.
@pair2 hug
manh.cry: Con tới uống trà mỗi ngày. Mười năm. Sao con không nói gì hết vậy con?
han.cry: Trà ngon mà, sư phụ.
@ending tan
`;
SC.e_vien = `
@cast dao han hongt
hongt.shock: Cô nương tự nhặt?
dao.smile: Từng mảnh một. Rơi trong bụi trúc, dưới gốc đào, trên bậc đá. Ta đi nhặt hết mùa này.
hongt.joy: Vậy là đủ dầu rồi.
# Nàng nâng đèn lên, thổi nhẹ. Ánh đèn vỡ ra thành ngàn đốm lửa, bay về phía trấn, đốm nào cũng biết đường.
@festival 1
@place dao 1.2 3.3 -.3
@place manh 0 5.6 3.14
@cast han manh
manh.cry: Hàn Nhi. Hàn Nhi của ta. Sao tóc con trắng hết rồi?
han.cry: Sư phụ!
@pair2 hug
manh.cry: Mười năm con ngồi cái bàn đó. Con bé ngốc.
@place manh 3.5 5 3.6
@free dao
@cast dao han
dao.cry: Lần thứ nhất nàng giận ta ba ngày. Lần thứ hai nàng khóc rồi bảo là khói bếp. Lần thứ ba nàng để sẵn chăn ở chuồng ngựa.
han.cry: Nàng nhớ rồi.
dao.tender: Ta nhớ hết rồi. Bốn lần, lần nào cũng là nàng.
@pair kiss
@petals
@sfx heart
# Trên trời một vầng trăng. Dưới hồ, bóng của nó. Lần đầu tiên sau ba trăm năm, chỉ có vậy thôi.
@ending vien
`;
SC.c8_manh = `
@twin 0
@cast dao han manh
@if tan,vien
manh.angry: Ngồi xuống. Cả hai đứa. Ăn. Gầy như que củi.
han.smile: Sư phụ, con no rồi.
manh.angry: No cái gì. Mười năm ta có cho con ăn bữa nào tử tế đâu, bù từ từ.
manh.smile: Còn cô kia. Bốn lần làm học trò ta khóc. Định tính sao đây?
@else
manh.smile: Trà gừng, không đường. Còn Cố cô nương vẫn bàn cũ.
manh.sad: Lạ ghê. Sáng nay ta dậy, tự nhiên muốn hỏi: cô nương có muốn học pha trà không? Ta thấy... ta từng dạy ai đó rồi, dạy hay lắm.
@close han
han.cry: Muốn. Con muốn học.
manh.smile: Còn cô kia. Nhìn người ta suốt vậy, định tính sao đây?
@end
dao.shy: Ta... định hỏi cưới.
han.shock: ...
han.shy: Nàng còn chưa hỏi ta.
@pair hold
dao.tender: Cố Thanh Hàn. Nàng có muốn gặp ta lần đầu mỗi buổi sáng, cho tới già không?
@close han
han.cry: Có.
`;
SC.c8_tu = `
@cast dao tu
tu.laugh: Áo đỏ! Ta nói rồi mà! Phượng thêu tay, bốn mươi đêm, mù cả mắt.
dao: Cô may từ khi nào?
tu.smile: Từ lần thứ nhất. Lần nào cô đi, ta lại nới thêm một đường chỉ. Lần này khỏi nới nữa.
@outfit hi
`;
SC.c8_ky = `
@cast dao ky
ky.smile: Nhẫn. Rèn từ mảnh kiếm mẻ của cô, ba chỗ mẻ, ba vòng.
dao.cry: ...Vân Kỳ.
ky.shy: Đừng khóc vào lò, hư lửa.
`;
SC.c8_ly = `
@cast dao ly
ly.joy: Ba vò rượu trăm năm. Người ta trả nợ ta đêm qua rồi: có hai người cầm đèn đi ngang, để lại trước cửa.
ly.tender: Nàng ấy vẫn cười to như vậy. Cả đồi nghe thấy.
`;
SC.c8_cuoi = `
@time 18.2
@festival 1
@wear hi
@place manh 0 126.3 0
@place ky -2.6 128 1.2
@place tu -3.4 129.2 1.4
@place ly 2.7 128 -1.2
@place tran 3.4 129.3 -1.4
@place dau 1.9 130.4 -2.2
@place ba 2.9 131 -2.2
@cast dao han
@at 0 128.6
@shot cuoi
# Hoàng hôn. Cả trấn đứng dưới cây ước nguyện. Lụa đỏ trên cành bay về cùng một phía.
@look manh
manh.smile: Nhất bái thiên địa.
@pair bow
manh.smile: Nhị bái... thôi khỏi, hai đứa bái ta là được rồi.
@pair bow
manh.cry: Thê thê giao bái.
@pair bow2
@cast dao han
@pair none
@dist .7
han.tender: Ta có tập một câu. Trước gương. Một trăm lẻ tám lần.
dao.smile: Lần này có hỏng chữ nào không?
@close han
han.cry: Chúng ta mới thành thân lần đầu.
@close dao
dao.tender: Lần đầu. Và lần cuối.
@pair kiss
@petals
@sfx heart
@shot cuoi2
dau.laugh: ♪ Trăng một, trăng hai! Ai chờ, ai đợi! Hồng rơi đáy nước! Dược nở trên đồi! ♪
# Hết đồng dao. Chưa hết chuyện.
# Sáng mai trời vẫn sáng, trà vẫn nóng, và có người sẽ quay sang bảo: "Chào nàng. Ta là Lâm Tịch Dao. Chúng ta gặp nhau rồi."
@pair none
@credits
`;

/* =============== TÂM Ý =============== */
const HEARTS = [
  { lv: 1, t: 'Chén trà thứ hai', min: 6, s: `
@cast dao han
dao: Cô uống trà không cho gì hết à? Đắng vậy?
han.calm: Quen rồi.
dao.smile: Thử của ta. Gừng với quế.
# Thanh Hàn cầm chén, xoay nửa vòng, uống đúng chỗ môi nàng vừa chạm.
dao.shy: ...Đầy chỗ khác mà.
han.calm: Chỗ này ấm hơn.` },
  { lv: 2, t: 'Bài học đàn', min: 12, s: `
@cast dao han
han: Ngón này đặt ở huy thứ bảy. Không. Thứ bảy.
dao.angry: Đây là thứ bảy.
han.smile: Đây là thứ chín.
@pair hold
# Nàng vòng tay ra sau, đặt ngón tay ta vào đúng chỗ. Tay nàng lạnh. Ta giả vờ không hiểu thêm ba lần.
han.sly: Lâm cô nương. Huy thứ bảy, cô bấm đúng từ lần đầu rồi.
dao.shy: ...Thầy nghiêm quá.` },
  { lv: 3, t: 'Cháo mè', min: 12, s: `
@cast dao han
dao.laugh: Cháo xong rồi! Lần đầu ta nấu đó.
# Thứ trong bát màu đen.
han.calm: Cháo mè?
dao.shy: ...Cháo trắng.
# Thanh Hàn ăn hết. Nàng cúi mặt xuống bát thật lâu.
dao.sad: Dở tới mức khóc luôn hả?
han.tender: Ngon. Y như ta nhớ.` },
  { lv: 4, t: 'Cơn sốt', min: 18, s: `
@cast dao han
@pair lean
han.angry: Sốt mà còn đi gác đêm.
dao.shy: Có chút xíu...
han.sad: Lần trước cũng nói vậy.
dao: Lần trước nào?
han.calm: Ngủ đi.
# Nửa đêm tỉnh dậy, nàng vẫn ngồi đó. Khăn trên trán ta mới thay. Trên bàn, bảy chén thuốc đã nguội, chén thứ tám còn bốc khói.` },
  { lv: 5, t: 'Đếm sao', min: 25, s: `
@time 22
@cast dao han
@pair lean
dao: Một trăm lẻ sáu, một trăm lẻ bảy, một trăm lẻ tám. Hết.
han.smile: Trời còn cả vạn ngôi.
dao.sly: Ta đếm số lần nàng nhìn ta tối nay.
han.shy: ...Đếm thiếu.` },
  { lv: 6, t: 'Chải tóc', min: 30, s: `
@cast dao han
@pair lean
dao.sad: Trắng hết thật.
han.calm: Xấu lắm sao?
dao: Ta đang nghĩ cách xin lỗi từng sợi một.
han.smile: Vậy lâu lắm đó.
dao.tender: Ừ. Nàng phải ở với ta rất lâu.
# Nàng nhắm mắt lại. Lược ngọc đi từ chân tóc tới ngọn, không vướng chỗ nào.` },
  { lv: 7, t: 'Thư tình', min: 30, s: `
@cast dao han
dao.shy: Đọc đi. Đừng đọc to.
han.sly: "Gửi nàng của lần này..."
dao.angry: Đã bảo đừng đọc to!
han.tender: "...ta viết ba lá thư cho chính mình rồi, chưa viết lá nào cho nàng. Chữ ta xấu. Nàng chịu khó."
han.cry: "Trà hôm nay ngon. Nàng hôm nay đẹp. Mai cũng vậy. Hết."
@pair hug
han.tender: Văn chương quá.
dao.shy: Ta sửa bảy lần đó.` },
  { lv: 8, t: 'Danh sách một trăm việc', min: 30, s: `
@cast dao han
han.shy: Ta có viết một thứ. Trong sáu năm.
# Một cuốn sổ mỏng. "Những việc sẽ làm khi nàng ở lại."
dao.cry: Việc thứ nhất: ngủ nướng. Việc thứ hai: cãi nhau chuyện vặt. Việc thứ ba: không phải nói câu "mới gặp lần đầu".
dao.cry: Việc thứ một trăm để trống.
@pair kiss
han.tender: Để nàng điền.` },
  { lv: 9, t: 'Bạc đầu', min: 30, s: `
@cast dao han
han.shock: A Dao. Đừng động đậy. Có một sợi tóc trắng.
dao.shock: Đâu? Nhổ đi!
@pair hug
han.tender: Không. Để đó.
han.tender: Ta đợi sợi này lâu lắm rồi. Vậy là nàng cũng bắt đầu già cùng ta.` }
];

/* =============== NHIỆM VỤ PHỤ =============== */
const SIDE = {
  khan: { t: 'Chiếc khăn thêu dở', by: 'tu', min: 6, steps: [Q(0, '', 'Đưa khăn cho Vân Kỳ', 'talk', { who: 'ky', s: `
@cast dao ky
dao: Cẩm Tú gửi cô chiếc khăn.
ky.shock: Thêu... con vịt?
dao: Nàng ấy bảo là uyên ương.
ky.shy: ...Con vịt đẹp nhất ta từng thấy. Nói nàng ấy là... là khăn thấm mồ hôi tốt.` }), Q(0, '', 'Về báo lại cho Cẩm Tú', 'talk', { who: 'tu', s: `
@cast dao tu
tu.joy: Sao? Nàng ấy nói gì?
dao.sly: Nói khăn thấm mồ hôi tốt.
tu.angry: Khăn lụa thượng hạng mà đem thấm mồ hôi!
tu.shy: ...Vậy là ngày nào nàng ấy cũng mang theo à?` })], open: `
@cast dao tu
tu.smile: Tịch Dao, đi ngang lò rèn thì đưa giúp ta cái này. Đừng nói ta thức ba đêm.
dao.sly: Ta sẽ nói là hai đêm.`, xp: 120, gold: 70, items: { banhque: 2 } },
  quang: { t: 'Thép tốt cần lửa tốt', by: 'ky', min: 6, steps: [Q(0, '', 'Nhặt hàn thiết ở chân Tuyết Phong', 'gather', { item: 'quang', n: 5, at: [24, -92], r: 20, verb: 'Đào hàn thiết', c: '#a8d0ff' }), Q(0, '', 'Mang về cho Vân Kỳ', 'talk', { who: 'ky', s: `
@cast dao ky
ky.joy: Hàng tốt! Cô giữ lại một nửa đi, sau này rèn kiếm ta chỉ lấy tiền công.
ky: Rèn kiếm cần hàn thiết với yểm sa. Cứ mang tới là ta làm.` })], open: `
@cast dao ky
ky.calm: Lò nguội ba hôm rồi. Hết hàn thiết. Chân núi phía bắc có, mà ta bận... bận trông lò.
dao: Lò nguội mà.
ky.shy: Bận trông cái lò nguội.`, xp: 140, gold: 60, items: { quang: 3 } },
  ca: { t: 'Con cá của lão Trần', by: 'tran', min: 12, steps: [Q(0, '', 'Câu 3 con cá ở bến thuyền', 'fish', { n: 3 }), Q(0, '', 'Khoe với Lão Trần', 'talk', { who: 'tran', s: `
@cast dao tran
tran.laugh: Khá! Hồi trước cô câu ba ngày được đúng một chiếc giày.
dao.sly: Hồi trước nào, lão bá?
tran: ...Lão nói chiếc giày của lão. Cho cô luôn cái cần đó.` })], open: `
@cast dao tran
tran.smile: Câu cá không? Canh lúc phao vào khúc xanh thì giật. Dễ như quên vậy đó.`, xp: 130, gold: 80, items: { hatsen: 3 } },
  tron: { t: 'Trốn tìm', by: 'dau', min: 7, steps: [Q(0, '', 'Tìm ba đứa bạn của Đậu trong trấn', 'gather', { n: 3, pts: [[-31, 131], [32, 128], [3, 160]], verb: 'Bắt được rồi!', c: '#ffe08a' }), Q(0, '', 'Báo cho Tiểu Đậu', 'talk', { who: 'dau', s: `
@cast dao dau
dau.laugh: Chị tìm giỏi quá! Mọi khi con tìm tới tối.
dao: Mấy đứa nhỏ cũng hát bài "trăng một trăng hai" của con.
dau: Ai cũng hát hết á. Tụi con hát lúc đếm số. Hồng, dược, đi tìm!` })], open: `
@cast dao dau
dau.sad: Chị Dao, tụi nó trốn kỹ quá. Con tìm từ sáng.
dao.smile: Ba đứa hả? Để ta.`, xp: 110, gold: 40, items: { banhbao: 4 } },
  tra: { t: 'Vị trà thứ bảy', by: 'manh', min: 13, steps: [Q(0, '', 'Hái thảo dược quanh hồ', 'gather', { item: 'thao', n: 6, at: [-78, 40], r: 34, verb: 'Hái thảo dược', c: '#b8f08a' }), Q(0, '', 'Đưa cho Mạnh Tam Nương', 'talk', { who: 'manh', s: `
@cast dao manh han
manh.calm: Ngọt trước, đắng sau, rồi ngọt lại. Phải rồi. Vị này ta pha để dỗ một đứa bé hay khóc đêm.
dao: Đứa bé nào?
manh.sad: Ta không nhớ. Chỉ nhớ nó sợ sấm, và hay nắm vạt áo ta.
@close han
han.cry: ...Trà ngon lắm, Tam Nương.` })], open: `
@cast dao manh
manh: Sáu vị trà của quán ta nhớ cả. Còn vị thứ bảy, tay ta cứ với lên kệ, mà kệ trống. Cô hái giúp ta ít cỏ thơm quanh hồ, ta thử lần cho ra.`, xp: 200, gold: 90, items: { tradao: 4 }, heart: 10 },
  kiem: { t: 'Kiếm tên gì', by: 'ky', min: 19, steps: [Q(0, '', 'Thử kiếm: đánh tan 8 yểm bất kỳ', 'killany', { n: 8 }), Q(0, '', 'Quay lại lò rèn', 'talk', { who: 'ky', s: `
@cast dao ky
ky: Kiếm tốt phải có tên. Cô đặt đi.
?
+ Bất Vong. (Không quên)
ky.calm: Hợp với cô. Hợp một cách khó chịu.
+ Quy Lai. (Trở về)
ky.smile: Kiếm nào cũng đưa người ta đi. Thanh này đưa về.
+ Cháo Mè.
ky.angry: Ta rèn bảy ngày đó!
?.` })], open: `
@cast dao ky
ky.calm: Ta sửa lại sống kiếm cho cô rồi. Đem thử đi, tám con là biết.`, xp: 260, gold: 120, items: { quang: 4, yemsa: 4 } },
  doi: { t: 'Ai nói trước', by: 'tu', min: 25, steps: [Q(0, '', 'Hỏi Vân Kỳ xem đã đưa trâm chưa', 'talk', { who: 'ky', s: `
@cast dao ky
ky.shy: Đưa rồi. Ta ném.
dao.shock: Ném?!
ky.sad: Tay ta run. Nàng ấy đỡ được. Rồi ta chạy.` }), Q(0, '', 'Kéo Vân Kỳ... à không, về gặp Cẩm Tú', 'talk', { who: 'tu', s: `
@cast tu ky dao
tu.angry: Hạ Vân Kỳ! Ném trâm vào người ta rồi chạy là ý gì!
ky.shy: Là... ý đó.
tu: Ý nào?
ky.angry: Ý là ngày nào ta cũng đem khăn uyên ương theo mà không dám lau mồ hôi!
tu.shock: ...
tu.cry: Đồ ngốc. Sao không nói sớm. Ta thêu xong cả áo cưới rồi.
@pair2 hug
dao.smile: (Tốt. Trấn này ai cũng chậm, chỉ có áo cưới là nhanh.)` })], open: `
@cast dao tu
tu.sad: Tịch Dao. Có người ném đồ vào mình rồi bỏ chạy thì nghĩa là gì?
dao.sly: Để ta đi hỏi cho chắc.`, xp: 320, gold: 150, items: { luocngoc: 1 } },
  lua: { t: 'Lụa ánh trăng', by: 'tu', min: 19, steps: [Q(0, '', 'Gom tơ ánh trăng ven hồ (chỉ thấy ban đêm)', 'gather', { item: 'to', n: 6, at: [-72, -36], r: 26, verb: 'Gom tơ', c: '#d8e8ff', night: 1 }), Q(0, '', 'Mang tơ cho Cẩm Tú', 'talk', { who: 'tu', s: `
@cast dao tu
tu.joy: Lên màu nước hồ luôn! Bộ này cho Cố cô nương. Đừng nói ta tặng, nói cô tặng.
@outfit thanh han` })], open: `
@cast dao tu
tu.joy: Ta mơ thấy một tấm lụa màu nước hồ dưới trăng. Tơ ấy chỉ hiện ban đêm, bờ tây bắc hồ. Lấy giúp ta nhé!`, xp: 280, gold: 60 },
  thu: { t: 'Bức thư ba trăm năm', by: 'ly', min: 36, steps: [Q(0, '', 'Đặt thư dưới tượng ở Phế Tích', 'go', { at: [150, -133], r: 4.500, s: `
@cast dao han
# Trong phong thư chỉ có một tờ giấy nợ: "Ba vò rượu, lãi ba trăm năm. Khỏi trả. Về uống là được."
han.tender: Hồ ly cũng biết nhớ.
dao.smile: Hồ ly nhớ dai nhất.` }), Q(0, '', 'Báo cho Dạ Ly', 'talk', { who: 'ly', s: `
@cast dao ly
ly.calm: Đặt rồi à. Có ai cười không?
dao: Có gió.
ly.tender: Vậy là cười rồi.` })], open: `
@cast dao ly
ly.sad: Có thứ này ta viết lâu rồi mà không biết đề tên ai. Giờ biết rồi. Đưa giúp ta ra chỗ bức tượng.`, xp: 460, gold: 200, items: { luocngoc: 1, daydan: 2 } }
};

/* =============== 24 MẢNH KÝ ỨC =============== */
const SHARDS = [
  [-6, 14, 'Lần thứ nhất', 'Nàng ngồi giữa hồ, tóc đen nhánh, đàn sai một nốt vì ta trượt chân ngã xuống nước.'], [-29, 108, 'Lần thứ nhất', '"Cô nương tên gì?" "Lâm Tịch Dao." "Ta hỏi để ghi sổ người rơi xuống hồ."'], [-112, 124.500, 'Lần thứ nhất', 'Cháo cháy đen. Nàng ăn ba bát, rồi lặng lẽ uống hết một ấm nước.'], [-133, 34, 'Lần thứ nhất', 'Nàng chưa từng leo cây. Ta đứng dưới dang tay. Nàng nhảy xuống, mắt nhắm tịt.'], [-171, 12, 'Lần thứ nhất', 'Hai cái tên trên một dải lụa. Nàng viết đẹp, ta viết xấu. Nàng bảo để vậy cho dễ nhận.'], [34, -70, 'Lần thứ nhất', '"Đêm hai vầng trăng, ta sẽ xuống hồ." Nàng nói lúc đang gọt lê, không ngẩng lên.'], [7, -178, 'Lần thứ nhất', 'Ta viết thư trong Thủ Nguyệt Điện, mực đông cứng, phải hà hơi từng chữ.'], [4, 3, 'Lần thứ nhất', 'Ta bỏ thuốc ngủ vào trà của nàng. Nàng uống hết. Sau này ta mới biết nàng nếm ra từ ngụm đầu tiên, chỉ là không ngờ ta dám.'],
  [44, 92, 'Lần thứ hai', 'Có cô nương tóc trắng đứng ở bến. Ta khen tóc nàng đẹp. Nàng quay mặt đi rất nhanh.'], [30, 137, 'Lần thứ hai', 'Nàng mua cho ta một đôi hài, đúng cỡ. "Sao nàng biết?" "Dấu chân."'], [122, 32, 'Lần thứ hai', 'Hồ ly nhìn ta rồi nhìn nàng, thở dài: "Bán cho hai người ta toàn lỗ."'], [172, 22, 'Lần thứ hai', 'Mưa. Một chiếc dù. Vai trái nàng ướt.'], [-88, 96, 'Lần thứ hai', 'Nàng nói thật với ta. Ta giận, rồi ta khóc, rồi ta hỏi: "Vậy lần trước ta có dũng cảm không?"'], [-60, -52, 'Lần thứ hai', '"Đừng xuống nữa." "Ừ." Ta nói dối. Nàng biết ta nói dối. Nàng vẫn gật đầu.'], [-148, -140, 'Lần thứ hai', 'Đứng trên đài cao nhìn xuống, hồ tròn như một con mắt đang tìm ai.'], [13, -196, 'Lần thứ hai', 'Dưới đáy hồ có người hỏi tên mình. Ta không biết. Ta xin lỗi.'],
  [-3, 98, 'Lần thứ ba', 'Nàng chặn ta ở cổng trấn: "Ở đây không cần kiếm khách." Tay nàng bấm vào lòng bàn tay tới bật máu.'], [40, 150, 'Lần thứ ba', 'Chuồng ngựa có sẵn chăn mới giặt. Người ghét ta mà gấp chăn cẩn thận ghê.'], [-24, 146, 'Lần thứ ba', 'Ngày thứ mười bảy đem trà lên, nàng nói: "Nhiều gừng quá." Ta mừng tới mất ngủ.'], [-140, 4, 'Lần thứ ba', 'Ta thấy hai dải lụa cũ có nét chữ của mình. Ta không hỏi. Ta treo thêm dải thứ ba.'], [140, 46, 'Lần thứ ba', '"Nàng yêu ta từ khi nào?" ta hỏi. Nàng đáp: "Lần nào?"'], [70, -72, 'Lần thứ ba', 'Ta học thuộc đoạn cuối khúc nhạc, ngân đi ngân lại, để cổ họng nhớ thay cái đầu.'], [156, -122, 'Lần thứ ba', 'Ta tìm tới phế tích một mình. Người trong tượng cầm đèn. Ta nghĩ: hay là nàng ấy cũng đang đợi ai?'], [-9, 77, 'Lần thứ ba', 'Trước lúc xuống nước, ta nhét dải lụa vào tay áo: "Về Vọng Nguyệt." Rồi ta quay lại nhìn. Nàng đứng trên cầu, không khóc. Nàng đang cười, để ta nhớ mặt nàng lúc cười.']
];

/* lời trò chuyện thường ngày */
const CHAT = {
  a: ['han.calm: Hồ hôm nay lặng.|dao.smile: Cô hôm nào cũng nói vậy.|han.smile: Hôm nào cũng đúng.', 'dao: Cô không lạnh à?|han.calm: Quen rồi.|dao: Quen lạnh đâu có nghĩa là hết lạnh.|han.sad: ...Ừ.', 'han: Cô ăn chưa?|dao.laugh: Chưa!|han.calm: Tam Nương có bánh bao. Đi đi, đừng để đói.', 'dao: Sao cô cứ nhìn ta rồi lại nhìn đi chỗ khác?|han.shy: Mỏi mắt.', 'han.calm: Đừng đứng sát mép nước.|dao.smile: Ta biết bơi mà.|han.sad: Ta biết là cô biết.'],
  b: ['han.tender: A Dao. Tóc nàng dính hoa.|dao: Đâu?|han.shy: ...Ta nói vậy để nàng đứng yên một lát.', 'dao.sly: Hôm nay ta đẹp không?|han.calm: Đẹp.|dao.shy: Trả lời nhanh vậy ai mà tin.|han.tender: Ta chuẩn bị câu này sáu năm.', 'han: Tay.|dao: Hả?|han.shy: Đưa tay đây. Đường trơn.|dao.sly: Đường này khô queo.|han.shy: ...Đưa đây.', 'dao: Nàng ghen với Dạ Ly à?|han.calm: Không.|dao: Vậy sao đóng băng chén trà của người ta?|han.calm: Trời trở lạnh.', 'han.tender: Có những ngày ta sợ quay lại là nàng không còn đó.|dao.tender: Vậy đừng quay lại nhìn. Đi cạnh nhau là được.'],
  c: ['han.tender: Chào nàng. Chúng ta gặp nhau rồi.|dao.joy: Rồi. Hôm qua, hôm kia, và ngày mai.', 'dao: Nương tử, tối nay ăn gì?|han.shy: Gọi nhỏ thôi. Tam Nương nghe thấy.|dao.laugh: NƯƠNG TỬ!', 'han.smile: Việc thứ hai trong sổ: cãi nhau chuyện vặt.|dao.angry: Ai lại phơi áo lụa ngoài nắng!|han.tender: Tốt lắm. Gạch được rồi.', 'han.calm: Hồ hôm nay lặng.|dao.tender: Ừ. Hôm nào cũng nói vậy nhé.', 'dao: Nàng có tiếc ba lần kia không?|han.tender: Không. Người ta chỉ có một mối tình đầu. Ta có bốn.']
};
const NPCTALK = {
  manh: ['manh.smile: Trà nóng, bánh nóng, chuyện cũ thì nguội. Ăn gì nào?', 'manh: Quán ta tên Vong Ưu, mà khách tới toàn để nhớ.'], dau: ['dau.joy: ♪ Hồng rơi đáy nước, dược nở trên đồi ♪', 'dau: Chị Dao, lớn lên con cũng cầm kiếm. Kiếm gỗ cũng được.'], ky: ['ky.calm: Đưa hàn thiết với yểm sa đây, ta rèn cho.', 'ky.shy: Cẩm Tú có đi ngang không? Hỏi vậy thôi.'], tu: ['tu.joy: Áo mới không? Người đẹp mà mặc đi mặc lại là có tội.', 'tu.smile: Vân Kỳ hôm nay có mang khăn không? Hỏi vậy thôi.'], tran: ['tran.smile: Cá không quên đâu. Người ta đồn vậy cho đỡ tội.', 'tran: Lên thuyền không? À, cô chạy trên nước được mà.'], ly: ['ly.sly: Mua gì? Hỏi giá thì mất phí hỏi giá.', 'ly.smile: Đuôi thật đó. Không cho sờ. Mười lượng thì được.'], ba: ['ba.smile: Đậu của bà ngoan lắm, cô ha.']
};
const ENDN = { khuyet: ['Nguyệt Khuyết', 'Nàng quên. Nhưng lần này, có người kể lại từ đầu.'], co: ['Cố Nhân', 'Ba mùa thu trở về cùng một lúc.'], tan: ['Tân Nguyệt', 'Có lần này là đủ. Người thầy nhận lại học trò.'], vien: ['Viên Mãn', 'Một vầng trăng, và bóng của nó.'] };
