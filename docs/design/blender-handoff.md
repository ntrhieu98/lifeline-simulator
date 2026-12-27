# Bàn giao cho Claude · Nhân vật 3D của Một Đời

> Đã dựng ngày 2026-12-26. [Kết quả](#kết-quả) nằm ở cuối trang. Phần yêu cầu ban đầu được giữ để đối chiếu.

## Việc cần làm

Dựng lại hai nhân vật trưởng thành An và Minh trong Blender, tạo rig dùng chung, kiểm tra chuyển động và xuất GLB. Giữ bản thử nghiệm bằng hình khối để đối chiếu tỷ lệ và dự phòng khi model chưa tải được. Phạm vi lần này chỉ là nhân vật P2. Giữ nguyên gameplay, bản lưu, các giới hạn tuổi và chế độ 2D mặc định.

## Chuẩn bị

- Xem [plugin Blender Lab](https://claude.com/marketplace/plugins/blender) và [hướng dẫn chính thức](https://www.blender.org/lab/mcp-server/). Cần Blender 5.1 trở lên, add-on, máy chủ MCP và ứng dụng khách. Bản dựng hiện tại dùng Blender 5.3.1 chạy nền và không cần MCP.
- Máy chủ có thể thực thi Python trong Blender. Dùng môi trường cô lập, không có dữ liệu nhạy cảm. Kiểm tra kết nối bằng cách đọc phiên bản và liệt kê vật thể trong một cảnh trống trước khi sửa. Tạo tệp mới, không ghi đè bản gốc.
- Đọc AGENTS.md, [thiết kế](3d-apartment.md), [lộ trình](3d-roadmap.md) và [ADR 0007](../adr/0007-preserve-character-appearance-across-generations.md). Chạy `pnpm run dev`, mở `/?apartment=1`, chọn từng người và thử động tác.

## Yêu cầu tạo hình

- Phong cách bán hiện thực Á Đông hiện đại, tỷ lệ tự nhiên. An mặc áo đỏ đất, tóc búi. Minh mặc áo xanh cổ vịt, tóc ngắn. Dùng AI Pose Gallery để tham khảo nếu có quyền truy cập. Tạo model và texture nguyên bản, ghi nguồn và giấy phép của tài nguyên bên thứ ba trong docs/ATTRIBUTION.md.
- Trong Blender dùng mét. Khi xuất glTF, kiểm tra trục Y hướng lên, nhân vật nhìn về +Z như mẫu Three.js, gốc nằm trên sàn giữa hai chân. Bản mẫu cao khoảng 1,8 m tùy tóc. Xuất A-pose, áp dụng tỷ lệ và kiểm tra hướng pháp tuyến, trọng số da, khớp vai, khuỷu, hông và đầu gối.
- Tách tóc, áo, quần, giày, vật liệu da. Cho phép đổi màu da, tóc và áo. Hỗ trợ hai kiểu tóc. Đối chiếu `src/features/apartment/Resident.tsx` và `src/game/appearance.ts` cho các thông số chiều cao, vai, bề ngang mặt và cỡ mắt. Ghi bảng ánh xạ các tham số sang xương và shape key. Liệt kê thông số chưa hỗ trợ trong 34 thông số mặt và 6 thông số cơ thể.
- Đối chiếu `src/features/apartment/rig.ts` cho các khớp gốc Hips, Spine, Head, các cặp Eye, UpperArm, Forearm, Hand, Thigh, Shin, Foot có hậu tố L/R. Nếu thêm xương hoặc đổi tên, cung cấp bảng ánh xạ. Mẫu hiện dùng các khối gắn cứng theo xương, cần tạo lưới biến dạng với trọng số riêng trong Blender.

## Chuyển động và nghiệm thu

Tạo 14 clip có ID khớp danh mục trong game. Giữ bước đi tại chỗ để P3 điều khiển đường đi. Kiểm tra điểm lặp, bàn chân tiếp sàn, không trượt chân, không xuyên áo, chớp mắt, chuyển tiếp mượt và tư thế khi dừng.

```text
idle idle_look_around walk talk listen wave workout
dance shy happy sad angry photo a-pose
```

Bàn giao tệp .blend có thể chỉnh sửa, GLB của An và Minh, bảng ánh xạ, danh sách clip, ảnh trước/nghiêng/sau và số liệu tam giác, texture, dung lượng. Mục tiêu tối đa 50.000 tam giác cho nhân vật chính, 25.000 cho NPC chi tiết trung bình. Dùng texture 1K, tối đa 2K cho chi tiết quan trọng. Tổng tài nguyên căn hộ tải lần đầu tối đa 20 MB.

Kiểm tra lại GLB trong một cảnh sạch và trong chế độ thử nghiệm trên web. Giữ tài nguyên ngoài Git theo AGENTS.md, không commit src/assets, không tạo lại manifest khi có placeholder. Nếu sửa code, kiểm tra cả hai nhân vật, đổi ngoại hình riêng, tạm dừng, chuyển toàn cảnh, ngày đêm, console và chạy typecheck, test, build bằng pnpm. Ghi rõ các kiểm tra chưa thực hiện.

## Kết quả

![An nhìn từ trước, nghiêng và sau](characters/an.png)

![Minh nhìn từ trước, nghiêng và sau](characters/minh.png)

| | An | Minh |
| --- | ---: | ---: |
| Thân | nữ, 1,65 m | nam, 1,75 m |
| Trang phục | áo len cài cúc, áo trong, quần jean ống loe, bốt thấp | áo khoác ve lật, áo trong, quần ống rộng, bốt thấp |
| Tam giác, gồm cả hai kiểu tóc | 24.090 | 24.696 |
| Dung lượng GLB | 3,84 MB | 3,87 MB |
| Xương / shape key / clip | 55 / 83 / 23 | 55 / 83 / 23 |
| Texture | normal map vải len và vải chéo, 256 px | normal map vải chéo, 256 px |

Tệp GLB nằm trong `src/assets/models/`, tệp `.blend` trong `art-source/`. Cả hai thư mục nằm ngoài Git. Lý do chọn thân MakeHuman ở [ADR 0009](../adr/0009-derive-character-bodies-from-makehuman.md), nguồn và giấy phép ở [ATTRIBUTION](../ATTRIBUTION.md).

### Tham khảo từ AI Pose Gallery

Chỉ xem [AI Pose Gallery](https://github.com/anhao/ai-pose-gallery-zh) bằng mắt. Không tải, sao chép hay chuyển ảnh của họ thành texture.

| | Thẻ đã xem | Đã theo | Khác thẻ |
| --- | --- | --- | --- |
| An | nhân vật `char_015` | áo len ngắn cài cúc để mở, quần jean ống loe, bốt sáng màu | áo trong cổ tròn kín hơn, giữ tóc búi |
| Minh | nhân vật `char_885` | áo khoác mở ve lật, áo trong sáng màu, quần ống rộng ly trước, bốt nâu | áo khoác ngắn đến hông, bỏ găng tay, giữ tóc ngắn |
| Dáng đứng | tư thế `full_single_P015` | dồn trọng lượng một chân, vai nghiêng ngược hông | biên độ nhẹ hơn để ghép được với các clip khác |

Hoạ tiết vải do `scripts/blender/outfits.py` tự sinh.

### Dựng lại

Cần Blender 5.3 và add-on MPFB 2.0.18, không cần gói tài nguyên của MPFB. Mỗi lệnh ghi đè `.blend` và GLB của một nhân vật.

```bash
/Applications/Blender.app/Contents/MacOS/Blender --background --python scripts/blender/build_characters.py -- an
/Applications/Blender.app/Contents/MacOS/Blender --background --python scripts/blender/build_characters.py -- minh
```

Xem lại GLB trong một cảnh trống. Đổi `view` thành `clips` hoặc `morphs` để dựng mọi động tác hoặc mọi shape key.

```bash
/Applications/Blender.app/Contents/MacOS/Blender --background --python scripts/blender/preview.py -- /tmp/preview src/assets/models/an.glb view
```

Hình dạng và màu nằm trong `scripts/blender/look.py`, trang phục trong `outfits.py`, chuyển động trong `clips.py`. Chỉnh tay trong `.blend` sẽ mất khi chạy lại script.

### Tham số ngoại hình

Bản lưu dùng thang từ −100 đến 100, model dùng từ 0 đến 1. Mỗi tham số có hai shape key, `tên+` cho giá trị dương và `tên-` cho giá trị âm. `src/features/apartment/characterLook.ts` đổi giữa hai thang.

| Nhóm | Tham số |
| --- | --- |
| Mặt | `faceWidth`, `faceLength`, `headSize`, `forehead`, `temples` |
| Má, hàm, cằm | `cheekbones`, `cheeks`, `jawWidth`, `jawAngle`, `chinLength`, `chinWidth`, `chinForward` |
| Mắt, mày | `eyeSize`, `eyeSpacing`, `eyeHeight`, `eyeSlant`, `eyelid`, `eyeDepth`, `browHeight`, `browArch`, `browSpacing` |
| Mũi | `noseBridge`, `noseWidth`, `noseTip`, `noseLength`, `nostrils` |
| Miệng | `lipFullness`, `lipWidth`, `mouthHeight`, `mouthCorner`, `philtrum` |
| Tai, cổ | `ears`, `neckLength`, `neckWidth` |
| Cơ thể | `shoulders`, `chest`, `waist`, `hips`, `limbs` |

- `height` là tỷ lệ của cả model, từ −9,5% đến +9,5%. Cùng 39 tham số trên, đủ 34 thông số mặt và 6 thông số cơ thể.
- Màn hình thử chỉ có thanh kéo cho `height`, `shoulders`, `faceWidth` và `eyeSize`. Các tham số khác lấy từ ngoại hình trong bản lưu.
- `neckLength`, `chinLength`, `faceLength`, `noseTip`, `noseWidth` và `browArch` được giảm cường độ để mặt không méo ở hai đầu thang.
- Năm shape key biểu cảm là `blink`, `mouthOpen`, `smile`, `sad` và `angry`. Web điều khiển chúng, clip không chứa biểu cảm.
- Vật liệu `Skin`, `Hair` và `Shirt` đổi màu theo ngoại hình. Lông mày dùng `Hair`. `HairShort` và `HairBun` là hai kiểu tóc.
- Nhóm tóc "Tiên hiệp", "Dài", "Buộc & tết" và kiểu `manbun` hiện là tóc búi. Các kiểu còn lại hiện là tóc ngắn. Bản lưu giữ nguyên kiểu gốc.

### Xương

Các khớp của `rig.ts` giữ nguyên tên: `Hips`, `Spine`, `Head`, và `Eye`, `UpperArm`, `Forearm`, `Hand`, `Thigh`, `Shin`, `Foot` có hậu tố `L` hoặc `R`. Thêm `Root`, `Spine1`, `Chest`, `Neck`, cặp `Clavicle`, `Toe`, và ba đốt cho mỗi ngón `Thumb`, `Index`, `Middle`, `Ring`, `Pinky`, ví dụ `Index1L`. Bên trái của nhân vật là +X. Bảng đổi từ tên MakeHuman là `BONES` trong `look.py`.

### Clip

14 clip ban đầu và chín clip cho đồ đạc, đều lặp tại chỗ.

```text
idle idle_look_around walk talk listen wave workout
dance shy happy sad angry photo a-pose
sit type rest cook wash tend reach eat groom
```

### Chưa hỗ trợ

- Mỗi nhân vật có một bộ trang phục. Màu áo ngoài đổi được, kiểu áo và màu quần thì chưa.
- Vải bám theo xương, không mô phỏng độ rủ. Cổ áo khoác của Minh còn dày và cứng khi nhìn từ sau.
- Chưa có kính, trang điểm, phụ kiện và ngoại hình người già.
- Tay chân theo clip và chưa tự bám vào đồ vật. Khi đổi chiều cao, tay có thể lệch khỏi bàn phím hoặc mặt bếp.
- Bản deploy trực tuyến chưa có hai GLB nên hiện hình khối dự phòng. `pnpm run assets:validate` báo hai tệp thừa cho đến khi cập nhật manifest.

Các kiểm tra đã làm và chưa làm nằm trong [kiểm thử web](../qa/apartment-web.md#nhân-vật-blender).
