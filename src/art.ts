// Hình 2D semi-realistic nguyên bản (image generation theo sheet, cắt từng dáng; không ảnh quảng cáo/logo). Mỗi dáng loại một hình lớn; biến thể màu là bộ lọc hiển thị, không đếm thành mẫu mới.
import ac from "./assets/art/ac.webp";
import apartment from "./assets/art/apartment.webp";
import aquarium from "./assets/art/aquarium.webp";
import bed from "./assets/art/bed.webp";
import camera from "./assets/art/camera.webp";
import cat_grey from "./assets/art/cat-grey.webp";
import cat_orange from "./assets/art/cat-orange.webp";
import coffee from "./assets/art/coffee.webp";
import corgi from "./assets/art/corgi.webp";
import coupe from "./assets/art/coupe.webp";
import dog from "./assets/art/dog.webp";
import dress from "./assets/art/dress.webp";
import drill from "./assets/art/drill.webp";
import dumbbell from "./assets/art/dumbbell.webp";
import e_scooter from "./assets/art/e-scooter.webp";
import ev from "./assets/art/ev.webp";
import factory from "./assets/art/factory.webp";
import farm from "./assets/art/farm.webp";
import fold from "./assets/art/fold.webp";
import fridge from "./assets/art/fridge.webp";
import gaming_laptop from "./assets/art/gaming-laptop.webp";
import gift from "./assets/art/gift.webp";
import guitar from "./assets/art/guitar.webp";
import hamster from "./assets/art/hamster.webp";
import handbag from "./assets/art/handbag.webp";
import hatch from "./assets/art/hatch.webp";
import hospital from "./assets/art/hospital.webp";
import hotel from "./assets/art/hotel.webp";
import jewelry from "./assets/art/jewelry.webp";
import keyboard from "./assets/art/keyboard.webp";
import land from "./assets/art/land.webp";
import laptop from "./assets/art/laptop.webp";
import leather from "./assets/art/leather.webp";
import library from "./assets/art/library.webp";
import minivan from "./assets/art/minivan.webp";
import museum from "./assets/art/museum.webp";
import naked from "./assets/art/naked.webp";
import office from "./assets/art/office.webp";
import parrot from "./assets/art/parrot.webp";
import pc from "./assets/art/pc.webp";
import phone from "./assets/art/phone.webp";
import piano from "./assets/art/piano.webp";
import pickup from "./assets/art/pickup.webp";
import rabbit from "./assets/art/rabbit.webp";
import rack from "./assets/art/rack.webp";
import retail from "./assets/art/retail.webp";
import ring from "./assets/art/ring.webp";
import robot from "./assets/art/robot.webp";
import runner from "./assets/art/runner.webp";
import school from "./assets/art/school.webp";
import sedan from "./assets/art/sedan.webp";
import smartwatch from "./assets/art/smartwatch.webp";
import sneaker from "./assets/art/sneaker.webp";
import sofa from "./assets/art/sofa.webp";
import sport from "./assets/art/sport.webp";
import suit from "./assets/art/suit.webp";
import suitcase from "./assets/art/suitcase.webp";
import suv from "./assets/art/suv.webp";
import table from "./assets/art/table.webp";
import tablet from "./assets/art/tablet.webp";
import toolbox from "./assets/art/toolbox.webp";
import townhouse from "./assets/art/townhouse.webp";
import treadmill from "./assets/art/treadmill.webp";
import turtle from "./assets/art/turtle.webp";
import tv from "./assets/art/tv.webp";
import villa from "./assets/art/villa.webp";
import violin from "./assets/art/violin.webp";
import warehouse from "./assets/art/warehouse.webp";
import washer from "./assets/art/washer.webp";
import watch from "./assets/art/watch.webp";
import xe_ga from "./assets/art/xe-ga.webp";
import xe_so from "./assets/art/xe-so.webp";
import a_golden from "./assets/art/golden.webp";
import a_poodle from "./assets/art/poodle.webp";
import a_husky from "./assets/art/husky.webp";
import a_shiba from "./assets/art/shiba.webp";
import a_bulldog from "./assets/art/bulldog.webp";
import a_siamese from "./assets/art/siamese.webp";
import a_persian from "./assets/art/persian.webp";
import a_calico from "./assets/art/calico.webp";
import a_koi from "./assets/art/koi.webp";
import a_underbone_red from "./assets/art/underbone-red.webp";
import a_retro_scooter from "./assets/art/retro-scooter.webp";
import a_adventure from "./assets/art/adventure.webp";
import a_supersport from "./assets/art/supersport.webp";
import a_city_hatch from "./assets/art/city-hatch.webp";
import a_mpv_silver from "./assets/art/mpv-silver.webp";
import a_pickup_green from "./assets/art/pickup-green.webp";
import a_sedan_black from "./assets/art/sedan-black.webp";
import a_ev_city from "./assets/art/ev-city.webp";
import a_watch_blue from "./assets/art/watch-blue.webp";
import a_necklace from "./assets/art/necklace.webp";
import a_headphones from "./assets/art/headphones.webp";
import a_mirrorless from "./assets/art/mirrorless.webp";
import a_mech_keyboard from "./assets/art/mech-keyboard.webp";
import a_espresso from "./assets/art/espresso.webp";
import a_guitar_acoustic from "./assets/art/guitar-acoustic.webp";
import a_ao_dai from "./assets/art/ao-dai.webp";
import a_handbag_leather from "./assets/art/handbag-leather.webp";
export const ART: Record<string,string> = {"ac":ac,"apartment":apartment,"aquarium":aquarium,"bed":bed,"camera":camera,"cat-grey":cat_grey,"cat-orange":cat_orange,"coffee":coffee,"corgi":corgi,"coupe":coupe,"dog":dog,"dress":dress,"drill":drill,"dumbbell":dumbbell,"e-scooter":e_scooter,"ev":ev,"factory":factory,"farm":farm,"fold":fold,"fridge":fridge,"gaming-laptop":gaming_laptop,"gift":gift,"guitar":guitar,"hamster":hamster,"handbag":handbag,"hatch":hatch,"hospital":hospital,"hotel":hotel,"jewelry":jewelry,"keyboard":keyboard,"land":land,"laptop":laptop,"leather":leather,"library":library,"minivan":minivan,"museum":museum,"naked":naked,"office":office,"parrot":parrot,"pc":pc,"phone":phone,"piano":piano,"pickup":pickup,"rabbit":rabbit,"rack":rack,"retail":retail,"ring":ring,"robot":robot,"runner":runner,"school":school,"sedan":sedan,"smartwatch":smartwatch,"sneaker":sneaker,"sofa":sofa,"sport":sport,"suit":suit,"suitcase":suitcase,"suv":suv,"table":table,"tablet":tablet,"toolbox":toolbox,"townhouse":townhouse,"treadmill":treadmill,"turtle":turtle,"tv":tv,"villa":villa,"violin":violin,"warehouse":warehouse,"washer":washer,"watch":watch,"xe-ga":xe_ga,"xe-so":xe_so,"golden":a_golden,"poodle":a_poodle,"husky":a_husky,"shiba":a_shiba,"bulldog":a_bulldog,"siamese":a_siamese,"persian":a_persian,"calico":a_calico,"koi":a_koi,"underbone-red":a_underbone_red,"retro-scooter":a_retro_scooter,"adventure":a_adventure,"supersport":a_supersport,"city-hatch":a_city_hatch,"mpv-silver":a_mpv_silver,"pickup-green":a_pickup_green,"sedan-black":a_sedan_black,"ev-city":a_ev_city,"watch-blue":a_watch_blue,"necklace":a_necklace,"headphones":a_headphones,"mirrorless":a_mirrorless,"mech-keyboard":a_mech_keyboard,"espresso":a_espresso,"guitar-acoustic":a_guitar_acoustic,"ao-dai":a_ao_dai,"handbag-leather":a_handbag_leather};

const RULES: [RegExp, string][] = [
 [/golden|retriever|labrador/i,"golden"],[/poodle/i,"poodle"],[/husky|alaska/i,"husky"],[/shiba|akita/i,"shiba"],[/bulldog|pug|corgi pháp/i,"bulldog"],
 [/xiêm|siamese/i,"siamese"],[/ba tư|persian|himalaya/i,"persian"],[/tam thể|calico|mướp/i,"calico"],[/koi|cá chép/i,"koi"],
 [/wave|future|sirius|jupiter|blade|xe số/i,"underbone-red"],[/vespa|retro|classic.*scooter|scooter cổ/i,"retro-scooter"],
 [/adventure|touring|gs\b|africa twin/i,"adventure"],[/supersport|sportbike|panigale|zx|s1000/i,"supersport"],
 [/tai nghe|headphone|earbuds|airpods/i,"headphones"],[/dây chuyền|necklace|mặt dây/i,"necklace"],
 [/mirrorless|full.?frame|aps-c/i,"mirrorless"],[/bàn phím cơ|mechanical/i,"mech-keyboard"],[/espresso|cà phê/i,"espresso"],
 [/guitar (acoustic|thùng|cổ điển|classic)/i,"guitar-acoustic"],[/áo dài/i,"ao-dai"],
 [/đồng hồ (cơ|automatic|xa xỉ|luxury)|seiko|rolex|omega|tissot/i,"watch-blue"],
 [/suv|crossover/i,"suv"],[/bán tải|pickup/i,"pickup"],[/hatchback/i,"hatch"],[/coupe|thể thao.*ô tô|siêu xe|roadster/i,"coupe"],
 [/mpv|minivan|7 chỗ/i,"minivan"],[/ô tô điện|xe điện.*ô tô|electric car/i,"ev"],[/sedan/i,"sedan"],
 [/xe số|underbone/i,"xe-so"],[/tay ga|scooter(?! điện)/i,"xe-ga"],[/sport|supersport/i,"sport"],[/adventure|touring|naked|cruiser|phân khối/i,"naked"],[/xe máy điện|e-?scooter/i,"e-scooter"],
 [/gập|fold/i,"fold"],[/điện thoại|smartphone/i,"phone"],[/gaming.*laptop|laptop gaming/i,"gaming-laptop"],[/pc|desktop|máy bộ/i,"pc"],[/laptop/i,"laptop"],
 [/tablet|máy tính bảng/i,"tablet"],[/máy ảnh|camera|ống kính/i,"camera"],
 [/váy|đầm|dress/i,"dress"],[/vest|suit|blazer|âu phục/i,"suit"],[/áo khoác|da |trang phục|áo |quần|hoodie|len/i,"leather"],
 [/chạy bộ|running/i,"runner"],[/giày|sneaker|dép/i,"sneaker"],[/vali/i,"suitcase"],[/túi|balo/i,"handbag"],
 [/nhẫn/i,"ring"],[/trang sức|dây chuyền|bông tai|vòng/i,"jewelry"],[/thông minh.*đồng hồ|smartwatch|đồng hồ thông minh/i,"smartwatch"],[/đồng hồ/i,"watch"],
 [/corgi/i,"corgi"],[/chó|dog|retriever|poodle|husky|shiba/i,"dog"],[/mèo.*(anh|ba tư|xám)|british/i,"cat-grey"],[/mèo|cat/i,"cat-orange"],
 [/thỏ/i,"rabbit"],[/vẹt|chim/i,"parrot"],[/hamster|chuột/i,"hamster"],[/cá|thủy sinh/i,"aquarium"],[/rùa|bò sát/i,"turtle"],[/thú cưng/i,"dog"],
 [/sofa|ghế/i,"sofa"],[/bàn ăn|bàn /i,"table"],[/giường|nệm/i,"bed"],[/tivi|tv\b/i,"tv"],[/tủ lạnh/i,"fridge"],[/máy giặt|sấy/i,"washer"],
 [/robot|hút bụi/i,"robot"],[/cà phê|espresso|bếp|nồi|lò/i,"coffee"],[/điều hòa|máy lạnh|smart home|điện máy|nội thất/i,"ac"],
 [/khoan|máy cắt|dụng cụ điện/i,"drill"],[/công cụ|dụng cụ/i,"toolbox"],
 [/guitar/i,"guitar"],[/piano cơ|piano/i,"piano"],[/keyboard|organ|phím điện/i,"keyboard"],[/violin|vĩ cầm|nhạc cụ/i,"violin"],
 [/chạy bộ.*máy|máy chạy|treadmill|xe đạp tập/i,"treadmill"],[/tạ tay|dumbbell/i,"dumbbell"],[/gym|khung|rack/i,"rack"],
 [/căn hộ/i,"apartment"],[/biệt thự/i,"villa"],[/đất/i,"land"],[/nhà/i,"townhouse"],[/hoa|sô cô la|nước hoa|quà/i,"gift"],
];
export function artFor(cat: string, sub = "", name = "", kind = ""): string {
  const t = `${name} ${sub} ${cat} ${kind}`;
  for (const [re, k] of RULES) if (re.test(t)) return ART[k]!;
  return ART.gift!;
}
