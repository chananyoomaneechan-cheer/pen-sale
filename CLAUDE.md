# CLAUDE.md — เว็บขายปากกาหรู (pen-sale)

อัปเดตล่าสุด: 2026-12-20

## เกี่ยวกับเจ้าของงาน
- คอส (Cheer) ทำเว็บขายปากกาหรู 4 รุ่นด้วยตัวเอง โดยให้ AI เขียนโค้ดทั้งหมด
- คอสไม่แก้โค้ดเอง ต้องการแค่รู้ว่า "ต้องทำอะไร" และ "ต้องทดสอบอะไร"
- ตอบเป็นภาษาไทย สั้น กระชับ อ่านเข้าใจง่าย เปรียบเทียบให้เห็นภาพ
- งานใหญ่: คุยออกแบบให้จบก่อนแล้วค่อยลงมือ
- SQL สำหรับ Supabase: เขียนเป็นก้อนเดียวพร้อมวาง และบอกตำแหน่งปุ่มให้ชัด

## กติกาการทำงาน
- ทำงานเฉพาะโฟลเดอร์นี้ (`C:\Users\chananyoo\Documents\GitHub\pen-sale`) ห้ามแก้ `D:\AI อ.เอิญ\landing page` (ต้นฉบับเก่า ไม่ใช่ repo)
- ห้ามใส่คีย์ Secret / service_role ในไฟล์ใดๆ มีแค่คีย์ Publishable ใน `assets/app.js` เท่านั้น
- ห้ามเขียนรหัสผ่านหรือ Client secret ในโค้ดหรือไฟล์ใดๆ
- แก้ไฟล์ได้เลย แต่ Commit/Push ให้ถามคอสก่อนทุกครั้ง (คอสใช้ GitHub Desktop)
- เว็บเป็น HTML ล้วน ไม่มี build step

## โครงสร้างเว็บ
- หน้า: `index.html`, `collection.html`, `product.html` (`?id=` หรือ `?sku=`), `order.html`, `admin.html`
- `assets/app.js`: ตั้งค่า Supabase และฟังก์ชันกลาง (`sb()`, `esc()`, `baht()`, `loadData()`)
- `assets/style.css`: สไตล์ทั้งเว็บ
- `images/`: รูปสินค้า
- Deploy: GitHub repo `pen-sale` → Vercel (โดเมน pen-sale.vercel.app)
- README.md ยังเขียนว่าใช้ Google Sheet อยู่ (เก่าแล้ว ควรแก้ให้ตรงกับ Supabase)

## Supabase
- Project URL อยู่ใน `assets/app.js`
- ตาราง:
  - `products`: id, name, type, price, for_whom, scene, description, features(text[]), image_main, image_2, status('active'), sort_order
  - `product_variants`: sku(PK), product_id, color_name, color_hex, image, stock, status, sort_order
  - `settings`: key, value (shop_name, hero_*, line_id, phone, shipping_note, payment_note, engrave_note)
  - `orders`: id(uuid), created_at, sku, quantity, customer_name, phone, address, engraving_name, notes, status ('new','paid','shipped','done','cancelled')
- SKU 9 ตัว: AUR-BLU/BUR/GRN, NOI-BLK/SLT, PAT-TAN/BRN, ECR-BLK/GRN/BLU
- ราคา: AURUM 1,890 / NOIR 1,290 / PATINA 890 / L'ÉCRIN 2,990 บาท
- RLS: ทุกคนอ่านสินค้า/สี/settings ได้; anon เพิ่มออเดอร์ได้อย่างเดียว; เฉพาะอีเมลแอดมิน (เทียบแบบ lower()) อ่าน/แก้/ลบได้ทุกตาราง
- โปรเจกต์ Supabase ใหม่ต้อง `grant` สิทธิ์เองให้ anon/authenticated (เคยเจอ 401 permission denied)

## สถานะปัจจุบัน
- หน้าเว็บลูกค้า + ตัวเลือกสี + ส่งออเดอร์เป็น SKU: ใช้งานได้
- ทุกสีใช้รูปรุ่นเดียวกัน (`product_variants.image` ว่าง ใส่ชื่อไฟล์ใน `images/` ภายหลังได้โดยไม่ต้องแก้โค้ด)
- `admin.html`: เสร็จและขึ้น Vercel แล้ว (ล็อกอิน, ดูออเดอร์, แท็บกรองสถานะ, เปลี่ยนสถานะ, ลบออเดอร์)
  - ล็อกอินด้วยอีเมลลิงก์ใช้งานได้บนมือถือ
  - ล็อกอิน Google ยังใช้ไม่ได้: ยังไม่ได้เปิด Google provider ใน Supabase (error "provider is not enabled") ตัดสินใจว่าไม่เร่งทำ
  - ส่งลิงก์อีเมลบนคอมติดโควตา "email rate limit" ของ Supabase (SMTP ค่าเริ่มต้น) ต้องรอประมาณ 1 ชม. แล้วส่งครั้งเดียว และเปิดลิงก์ในเครื่องเดียวกับที่ขอ
  - ยังไม่ยืนยัน: query ในแอดมินดึง `product_variants(color_name, products(name, price))` ต้องมี foreign key `orders.sku → product_variants.sku` ถ้าขึ้น error "relationship" ให้เขียน SQL สร้าง FK ให้คอสวาง
  - ยังไม่ยืนยัน: ทดสอบสั่งซื้อ → เห็นในแอดมิน → เปลี่ยนสถานะ → ลบ (ให้คอสทดสอบ)

## สิ่งที่ต้องทำต่อ
1. ปิดงานแอดมิน: ให้คอสทดสอบตามข้างบนให้ผ่าน (Google login เป็นทางเลือก ไม่บังคับ)
2. รูปแยกตามสี (คอสต้องสร้างรูปจาก Gemini ก่อน)
3. แจ้งเตือนเมื่อมีออเดอร์ใหม่ (LINE หรืออีเมล) ยังไม่เลือกช่องทาง ต้องคุยออกแบบก่อน
4. ตัดสต็อกอัตโนมัติเมื่อมีออเดอร์ (ตอนนี้ stock ไม่ลดเอง)
5. คอสต้องแก้ค่าจริงในตาราง `settings`: `shop_name`, `line_id`, `phone` (เดิมเป็นค่าตัวอย่าง)
6. แก้ README.md ให้ตรงกับระบบปัจจุบัน

## วิธีทดสอบ
- เปิด `index.html` ด้วยการดับเบิลคลิกได้ ถ้าต่อ Supabase ไม่ได้ จะแสดง error ใต้ข้อความ "โหลดข้อมูลไม่สำเร็จ"
- ใน Claude ที่รันบนคลาวด์ เครือข่ายต่อ Supabase ไม่ได้ ถ้ารันบนเครื่องคอสอาจทดสอบเองได้ (ใช้ anon key เท่านั้น)
