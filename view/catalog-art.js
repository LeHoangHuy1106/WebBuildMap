'use strict';

const SECTOR_ART = {
 convenience:'shop', motorbikes:'scooter', autoshop:'car', shoes:'shoe', cosmetics:'makeup',
 furniture:'chair', vegetables:'cabbage', fashion:'shirt', fruits:'mango', grocery:'parcel',
 stationery:'notebook', home:'cooker', electronics:'fridge', phone:'gadget', toys:'toy',
 dessert:'dessert', drinks:'coffee', juice:'juice', noodles:'cup', seafoodfood:'shrimp',
 bbq:'skewer', foods:'rice', vegan:'farm', bakery:'pastry', fastfood:'burger',
 photography:'camera', motor:'wrench', laundry:'washer', hotel:'bed', gym:'weights',
 cinema:'cinema', carwash:'washcar', repairtech:'circuit', beauty:'salon',
 apartment_property:'apartment', house_property:'house', snack_factory:'cookie',
 metal_factory:'metal', textile_factory:'textile', household_factory:'pan', paper_factory:'paper',
 glass_factory:'glass', electronics_factory:'circuit', garment_factory:'shirt', plastic_factory:'plastic',
 bottle_factory:'water', dairy_factory:'milk', construction_factory:'brick', pack_factory:'parcel',
 wood_factory:'wood', livestock:'cow', crops:'stalk', processing_crops:'factory', processing_livestock:'factory'
};

const PRODUCT_ART = [
 ['yogurt',/sữa chua/], ['gummies',/kẹo dẻo/], ['rice-cracker',/bánh gạo/],
 ['sausage',/xúc xích/], ['popsicle',/kem que/], ['battery',/^pin (aa|dự phòng)/],
 ['tissue',/khăn giấy|giấy ăn/], ['mask',/khẩu trang/], ['canned-coffee',/cà phê (lon|hòa tan)/],
 ['rice-bag',/^gạo/], ['oil',/^dầu ăn/], ['fish-sauce',/^nước mắm/], ['eggs',/^trứng gà/],
 ['toilet-paper',/giấy vệ sinh/], ['detergent',/bột giặt|nước rửa chén/],
 ['orange',/^cam( |$)|^quýt/], ['guava',/^ổi/], ['pineapple',/^dứa/], ['jackfruit',/^mít/],
 ['mangosteen',/^măng cụt/], ['dragonfruit',/^thanh long/], ['papaya',/^đu đủ/], ['rambutan',/^chôm chôm/],
 ['apple',/^táo/], ['cucumber',/^dưa leo/], ['potato',/^khoai tây/], ['pumpkin',/^bí đỏ/],
 ['scallion',/^hành lá/], ['chile',/^ớt/], ['onion',/^hành tím|^hành tây/], ['garlic',/^tỏi/],
 ['fish',/^cá /], ['drumstick',/gà (rán|sốt cay|popcorn)|nugget/], ['baguette',/^bánh mì ngọt|^bánh mì đóng gói/],
 ['donut',/^donut/], ['chocolate',/^socola/],
 ['water',/nước (suối|lọc|tinh khiết|khoáng|uống|bình)|bình giữ nhiệt/],
 ['soda',/nước ngọt|nước có ga|cà phê lon/],
 ['juice',/nước (ép|cam|xoài|táo|ổi|dưa|mía|chanh|dừa|vị|bổ sung)|sinh tố/],
 ['tea',/trà (sữa|xanh|đào|vải|sen|chanh|tắc|đóng chai)/],
 ['coffee',/cà phê|bạc xỉu|cappuccino|latte|americano|cacao nóng/],
 ['butter',/^(bơ|phô mai)$/],
 ['milk',/sữa (hộp|tươi|bột|đặc|đậu nành|hạt)|^sữa$/],
 ['dessert',/sữa chua|^chè|^kem (que|dừa|vani|socola|dâu|sữa)|flan|panna cotta|tào phớ|tiramisu/],
 ['sandwich',/sandwich|bánh mì (thịt|trứng|chay|phô mai)/],
 ['cookie',/bánh quy|bánh gạo|bánh xốp|bánh que|snack|kẹo|socola/],
 ['pastry',/bánh mì|bánh su|croissant|donut|cupcake|bánh tart|bánh bông lan|bánh mochi|bánh chuối|bánh cuộn|bánh trung thu/],
 ['burger',/burger|hotdog|pizza|nugget|gà rán|khoai tây chiên/],
 ['cup',/mì ly|^mì gói|^phở|^bún|hủ tiếu|hoành thánh|bánh canh|^miến|^lẩu/],
 ['rice',/^cơm|^cháo|^gạo|^xôi/],
 ['shrimp',/^tôm|^cua|^mực|^ghẹ|^nghêu|^sò|^ốc|^cá |hải sản|bạch tuộc/],
 ['skewer',/nướng|sườn|xúc xích/],
 ['tomato',/cà chua|^ớt/], ['carrot',/cà rốt|khoai |bí đỏ/], ['cabbage',/cải |xà lách|rau |dưa leo|hành |đậu bắp|bí xanh/],
 ['banana',/^chuối/], ['mango',/^xoài|^đu đủ|^lê |^ổi|^dứa/], ['melon',/^dưa hấu/],
 ['grapes',/^nho|^chôm chôm|^mãng cầu/], ['stalk',/^lúa/], ['corn',/^bắp (ngọt|lớn|$)|^ngô/],
 ['chicken',/^(gà|vịt|ngan|chim|bồ câu|trứng)( |$)/], ['pig',/^heo|^lợn/], ['cow',/^bò |^bò$|^trâu|^dê|^cừu/],
 ['shoe',/^giày|^dép|^ủng/], ['shirt',/^áo|^quần|^váy|^đầm|^đồ ngủ|^đồng phục|chân váy/],
 ['chair',/^ghế|^sofa/], ['bed',/^giường|^nệm/], ['wood',/^bàn gỗ|^tủ |^kệ /],
 ['washcar',/^rửa |đánh bóng|phủ bóng/], ['washer',/^giặt|^sấy kg|máy giặt/],
 ['circuit',/adapter|usb|router|bo mạch|wifi|^pin |bộ nguồn|ssd|đèn led/],
 ['gadget',/điện thoại|tai nghe|^loa|^sạc|cáp |^ốp lưng/],
 ['paper',/^giấy|khăn giấy|bìa |hồ sơ/], ['notebook',/^bút|^vở|^sổ |thước |^tẩy/],
 ['makeup',/son |dưỡng|kem (nền|chống nắng)|nước hoa|sữa rửa mặt|tẩy trang/],
 ['pan',/^nồi |^chảo|^ấm |^bếp /], ['fridge',/tủ lạnh|tủ đông|máy lạnh/],
 ['glass',/^kính |^gương |thủy tinh/], ['plastic',/^ống pvc|^chai pet|^can |^hộp nhựa|^rổ nhựa|^túi nhựa/],
 ['parcel',/^hộp |^thùng |^bao |bao bì|^khay /], ['brick',/^gạch|^ngói|xi măng|^vữa/],
 ['metal',/ốc vít|bu lông|đai ốc|bản lề|^khung sắt|bánh răng|inox/]
];

function playProductArt(sector, product) {
 // Services and property types use the business illustration. Physical goods are matched by name first.
 const parent = SECTOR_ART[sector.id] || 'parcel';
 if (sector.kind === 'service' || sector.kind === 'realestate' || !product) return parent;
 const name = String(product.name || '').normalize('NFC').toLocaleLowerCase('vi');
 return PRODUCT_ART.find(([, pattern]) => pattern.test(name))?.[0] || parent;
}
