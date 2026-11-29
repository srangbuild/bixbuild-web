/*! (c) 2026 Srang | BUILD TH - srangbuild.com - All rights reserved. No copying, scraping, redistribution, model training or reuse in another product or data set without written permission. BTH-OWN-2026 */
/* doc-draw.js: line drawings of the check points, one per check sheet. Made by gen_draw_web.ps1 from สินค้า\เช็กชีต\ภาพประกอบ (do not edit here).
   Picture: sheets/draw/<svg> (520 x 320, black lines, orange numbers). p = points: n = number on the picture, i = item number(s) of the professional edition,
   s = stage numbers, f = row number(s) of the free edition ("" = the item is only in the professional edition). Used by doc.js and page/product.js. */
window.DOCDRAW = {
  made:"2026-11-28",
  w:520,
  h:320,
  sheets:{
    "F-01A":{
      svg:"F-01A.svg",
      th:"งานเสาเข็มตอก",
      en:"Driven Piling Works",
      p:[{
        n:1,
        i:"1.5",
        s:[1],
        f:"2",
        th:"สภาพเสาเข็มก่อนใช้งาน: ไม่ร้าว ไม่บิ่น ไม่โก่ง หัวเข็มได้ฉาก",
        en:"Pile condition before use: no cracks, chips or bends, square head"
      },{
        n:2,
        i:"1.7, 3.1",
        s:[1,3],
        f:"3, 6",
        th:"ตำแหน่งเข็มเทียบแนวกริด ก่อนตอกและหลังตอก",
        en:"Pile position against the grid, before and after driving"
      },{
        n:3,
        i:"2.3",
        s:[2],
        f:"",
        th:"รอยเชื่อมรอบหัวต่อเต็มแนว แนวเข็มสองท่อนตรงกัน",
        en:"Splice weld all round; segments in line"
      },{
        n:4,
        i:"2.4",
        s:[2],
        f:"5",
        th:"ระยะจมของการตอก 10 ครั้งสุดท้าย",
        en:"Set of the last 10 blows"
      },{
        n:5,
        i:"3.3",
        s:[3],
        f:"7",
        th:"ทดสอบความสมบูรณ์ของเข็ม",
        en:"Pile integrity test"
      }]
    },
    "F-01B":{
      svg:"F-01B.svg",
      th:"งานเสาเข็มเจาะ",
      en:"Bored Piling Works",
      p:[{
        n:1,
        i:"1.5, 3.1",
        s:[1,3],
        f:"2, 6",
        th:"ตำแหน่งเข็มเทียบแนวกริด",
        en:"Pile position against the grid"
      },{
        n:2,
        i:"2.2",
        s:[2],
        f:"3",
        th:"แนวปลอกเหล็กกันดิน",
        en:"Alignment of the temporary casing"
      },{
        n:3,
        i:"2.2",
        s:[2],
        f:"3",
        th:"ก้นหลุมสะอาดก่อนลงเหล็ก",
        en:"Clean hole bottom before the cage"
      },{
        n:4,
        i:"2.3",
        s:[2],
        f:"4",
        th:"โครงเหล็กเสริม ระยะปลอก ลูกปูนหนุน",
        en:"Cage, tie spacing and spacer blocks"
      },{
        n:5,
        i:"3.3",
        s:[3],
        f:"7",
        th:"ทดสอบความสมบูรณ์ของเข็ม",
        en:"Pile integrity test"
      }]
    },
    "F-02":{
      svg:"F-02.svg",
      th:"งานฐานราก ตอม่อ และคานคอดิน",
      en:"Footings, Stub Columns and Ground Beams",
      p:[{
        n:1,
        i:"1.3",
        s:[1],
        f:"2",
        th:"ระดับก้นหลุมขุดเทียบระดับอ้างอิง",
        en:"Excavation level against the benchmark"
      },{
        n:2,
        i:"1.6",
        s:[1],
        f:"3",
        th:"ระดับตัดหัวเข็ม และระยะฝังในฐาน",
        en:"Pile cut-off level and embedment"
      },{
        n:3,
        i:"2.2",
        s:[2],
        f:"5",
        th:"เหล็กตะแกรงฐาน ขนาด จำนวน ระยะห่าง ทิศทาง",
        en:"Bottom mat: size, number, spacing, direction"
      },{
        n:4,
        i:"2.3",
        s:[2],
        f:"",
        th:"ระยะหุ้มคอนกรีตด้านล่าง (ลูกปูนหนุน)",
        en:"Bottom cover (spacer blocks)"
      },{
        n:5,
        i:"2.4",
        s:[2],
        f:"6",
        th:"เหล็กตอม่อ จำนวน ตำแหน่ง ขางอ ระยะทาบ",
        en:"Starter bars: number, position, bent legs, lap"
      }]
    },
    "F-03":{
      svg:"F-03.svg",
      th:"งานเหล็กเสริมคอนกรีต (เสา คาน พื้น)",
      en:"Reinforcement Works (Columns, Beams, Slabs)",
      p:[{
        n:1,
        i:"2.2",
        s:[2],
        f:"3",
        th:"ขนาดและจำนวนเหล็กหลัก (ภาพตัดเสา)",
        en:"Size and number of main bars (column section)"
      },{
        n:2,
        i:"2.3",
        s:[2],
        f:"4",
        th:"ระยะเหล็กปลอก ช่วงถี่ใกล้จุดรองรับ",
        en:"Stirrup spacing, closer near supports"
      },{
        n:3,
        i:"2.4",
        s:[2],
        f:"5",
        th:"ตำแหน่งและความยาวระยะทาบ",
        en:"Lap position and length"
      },{
        n:4,
        i:"2.6",
        s:[2],
        f:"6",
        th:"เหล็กเสริมพิเศษ เช่น เหล็กบนเหนือจุดรองรับ",
        en:"Extra bars, such as top bars over the support"
      },{
        n:5,
        i:"2.9",
        s:[2],
        f:"7",
        th:"ระยะหุ้มคอนกรีต ลูกปูนและขาตั้ง",
        en:"Cover: spacer blocks and chairs"
      }]
    },
    "F-04":{
      svg:"F-04.svg",
      th:"งานไม้แบบและค้ำยัน",
      en:"Formwork and Falsework",
      p:[{
        n:1,
        i:"1.5",
        s:[1],
        f:"2",
        th:"พื้นรองรับค้ำยัน ดินแน่น มีแผ่นรอง",
        en:"Prop base: firm ground and sole boards"
      },{
        n:2,
        i:"2.1",
        s:[2],
        f:"3",
        th:"แนว ระดับ และขนาดภายในแบบ",
        en:"Line, level and inside size of forms"
      },{
        n:3,
        i:"2.2",
        s:[2],
        f:"4",
        th:"ความดิ่งของแบบเสา",
        en:"Plumb of the column form"
      },{
        n:4,
        i:"2.10",
        s:[2],
        f:"7",
        th:"ความสะอาดภายในแบบ (ช่องทำความสะอาด)",
        en:"Clean inside the forms (clean-out opening)"
      },{
        n:5,
        i:"4.1, 4.2",
        s:[4],
        f:"9, 10",
        th:"อายุคอนกรีตก่อนถอด ลำดับถอดค้ำยันและค้ำกลับ",
        en:"Concrete age before striking; prop removal and back-props"
      }]
    },
    "F-05":{
      svg:"F-05.svg",
      th:"งานเทคอนกรีตและบ่ม",
      en:"Concrete Pouring and Curing",
      p:[{
        n:1,
        i:"1.2",
        s:[1],
        f:"1",
        th:"ใบตรวจผ่านเหล็กเสริม ไม้แบบ และงานระบบก่อนเท",
        en:"Approvals of rebar, forms and services before pouring"
      },{
        n:2,
        i:"2.1, 2.2",
        s:[2],
        f:"3, 4",
        th:"ใบส่งคอนกรีตทุกคัน และค่ายุบตัว",
        en:"Delivery ticket of every truck and slump"
      },{
        n:3,
        i:"2.4",
        s:[2],
        f:"5",
        th:"เก็บก้อนตัวอย่างพร้อมป้าย",
        en:"Test specimens with labels"
      },{
        n:4,
        i:"2.7",
        s:[2],
        f:"7",
        th:"การจี้เขย่าทั่วถึง แนวดิ่ง",
        en:"Vibration: complete, vertical"
      },{
        n:5,
        i:"3.2",
        s:[3],
        f:"8",
        th:"เริ่มบ่มทันทีที่ผิวเริ่มแข็ง",
        en:"Start curing as soon as the surface sets"
      }]
    },
    "F-06":{
      svg:"F-06.svg",
      th:"งานก่ออิฐและฉาบปูน",
      en:"Masonry and Plastering",
      p:[{
        n:1,
        i:"1.3",
        s:[1],
        f:"1",
        th:"แนวผนังและตำแหน่งช่องเปิด ดีดเส้นบนพื้น",
        en:"Wall line and openings marked on the floor"
      },{
        n:2,
        i:"2.3",
        s:[2],
        f:"4",
        th:"เสาเอ็นและคานทับหลัง ตำแหน่ง ขนาด",
        en:"Tie columns and lintels: position, size"
      },{
        n:3,
        i:"1.4",
        s:[1],
        f:"2",
        th:"เหล็กหนวดกุ้งที่เสาและผนังคอนกรีต",
        en:"Wall ties at concrete columns and walls"
      },{
        n:4,
        i:"3.2",
        s:[3],
        f:"7",
        th:"ลวดตาข่ายที่รอยต่อวัสดุต่างชนิด",
        en:"Mesh at joints of different materials"
      },{
        n:5,
        i:"4.2",
        s:[4],
        f:"8",
        th:"ความเรียบและความดิ่งของผิวฉาบ",
        en:"Flatness and plumb of the plaster"
      }]
    },
    "F-07":{
      svg:"F-07.svg",
      th:"งานหลังคา (โครงหลังคาและวัสดุมุง)",
      en:"Roofing Works (Roof Structure and Covering)",
      p:[{
        n:1,
        i:"1.3",
        s:[1],
        f:"1",
        th:"ขนาดหน้าตัดและความหนาเหล็กโครงหลังคา",
        en:"Section size and thickness of roof members"
      },{
        n:2,
        i:"1.4",
        s:[1],
        f:"2",
        th:"ระยะห่างจันทันและแป",
        en:"Spacing of rafters and purlins"
      },{
        n:3,
        i:"1.5",
        s:[1],
        f:"3",
        th:"รอยเชื่อมหรือจุดยึดสกรูทุกจุดต่อ",
        en:"Welds or screws at every joint"
      },{
        n:4,
        i:"1.7",
        s:[1],
        f:"",
        th:"การยึดโครงหลังคากับโครงสร้าง",
        en:"Fixing of the roof frame to the structure"
      },{
        n:5,
        i:"2.5",
        s:[2],
        f:"7",
        th:"ครอบสัน ครอบข้าง และแผ่นปิดรอยต่อ",
        en:"Ridge, side caps and flashings"
      }]
    },
    "F-08":{
      svg:"F-08.svg",
      th:"งานกันซึม (ห้องน้ำ ระเบียง ดาดฟ้า)",
      en:"Waterproofing (Bathroom, Balcony, Roof Deck)",
      p:[{
        n:1,
        i:"1.3",
        s:[1],
        f:"1",
        th:"ผิวพื้นแห้ง สะอาด ไม่มีฝุ่น",
        en:"Substrate dry, clean, no dust"
      },{
        n:2,
        i:"1.4",
        s:[1],
        f:"2",
        th:"ความลาดเอียงพื้นลงท่อระบาย",
        en:"Floor slope to the drain"
      },{
        n:3,
        i:"2.2",
        s:[2],
        f:"5",
        th:"แผ่นเสริมที่มุมและรอยต่อ",
        en:"Reinforcement at corners and joints"
      },{
        n:4,
        i:"2.5",
        s:[2],
        f:"7",
        th:"ความสูงการทาขึ้นผนัง",
        en:"Height of the membrane up the wall"
      },{n:5,i:"3.1",s:[3],f:"8",th:"ทดสอบขังน้ำ",en:"Ponding test"}]
    },
    "F-09":{
      svg:"F-09.svg",
      th:"งานปูกระเบื้องพื้นและผนัง",
      en:"Floor and Wall Tiling",
      p:[{
        n:1,
        i:"1.5",
        s:[1],
        f:"4",
        th:"แนวเริ่มปูและผังการจัดแผ่น",
        en:"Setting-out line and tile layout"
      },{
        n:2,
        i:"2.1",
        s:[2],
        f:"5",
        th:"ปาดปูนกาวด้วยเกรียงหวีเต็มพื้นที่",
        en:"Full adhesive bed with a notched trowel"
      },{
        n:3,
        i:"2.3",
        s:[2],
        f:"6",
        th:"ความกว้างและความตรงของร่องยาแนว",
        en:"Width and straightness of joints"
      },{
        n:4,
        i:"2.4",
        s:[2],
        f:"7",
        th:"ความต่างระดับระหว่างแผ่น",
        en:"Lippage between tiles"
      },{
        n:5,
        i:"3.3",
        s:[3],
        f:"9",
        th:"เคาะฟังเสียงทุกแผ่น",
        en:"Tap test of every tile"
      }]
    },
    "F-10":{
      svg:"F-10.svg",
      th:"งานระบบไฟฟ้าในบ้านพักอาศัย",
      en:"Residential Electrical System",
      p:[{
        n:1,
        i:"2.3",
        s:[2],
        f:"3",
        th:"ขนาดสายไฟแต่ละวงจรเทียบเบรกเกอร์",
        en:"Cable size of each circuit against its breaker"
      },{
        n:2,
        i:"2.4",
        s:[2],
        f:"4",
        th:"รหัสสีสาย เส้นไฟ นิวทรัล สายดิน",
        en:"Colour code: line, neutral, earth"
      },{
        n:3,
        i:"3.1",
        s:[3],
        f:"6",
        th:"เมนเบรกเกอร์และเบรกเกอร์ย่อย",
        en:"Main and branch breakers"
      },{n:4,i:"3.2",s:[3],f:"7",th:"เครื่องตัดไฟรั่ว",en:"RCD"},{
        n:5,
        i:"3.3",
        s:[3],
        f:"8",
        th:"ระบบสายดิน หลักดิน สายต่อหลักดิน",
        en:"Earthing: earth rod and earth conductor"
      }]
    },
    "F-11":{
      svg:"F-11.svg",
      th:"งานระบบประปาและสุขาภิบาล",
      en:"Plumbing and Sanitary System",
      p:[{
        n:1,
        i:"1.6",
        s:[1],
        f:"2",
        th:"ความลาดเอียงท่อระบายน้ำ",
        en:"Slope of the drain pipes"
      },{
        n:2,
        i:"1.7",
        s:[1],
        f:"3",
        th:"ท่ออากาศ ที่ดักกลิ่น ช่องล้างท่อ",
        en:"Vent, trap and clean-out"
      },{
        n:3,
        i:"2.1",
        s:[2],
        f:"4",
        th:"ทดสอบแรงดันท่อน้ำดีก่อนปิดงาน",
        en:"Pressure test of supply pipes before closing"
      },{
        n:4,
        i:"2.2",
        s:[2],
        f:"5",
        th:"ทดสอบท่อระบายด้วยการขังน้ำ",
        en:"Water test of the drains"
      }]
    },
    "F-12":{
      svg:"F-12.svg",
      th:"งานติดตั้งเครื่องปรับอากาศแบบแยกส่วน",
      en:"Split-Type Air Conditioner Installation",
      p:[{
        n:1,
        i:"1.3",
        s:[1],
        f:"2",
        th:"ตำแหน่งชุดในและชุดนอก ระยะเว้น",
        en:"Indoor and outdoor unit positions and clearances"
      },{
        n:2,
        i:"2.6",
        s:[2],
        f:"6",
        th:"ท่อน้ำทิ้งลาดลงตลอดแนว",
        en:"Drain pipe slopes down all the way"
      },{
        n:3,
        i:"3.1",
        s:[3],
        f:"7",
        th:"ทดสอบรั่วด้วยแรงดัน",
        en:"Pressure leak test"
      },{
        n:4,
        i:"3.2",
        s:[3],
        f:"8",
        th:"ทำสุญญากาศก่อนเปิดน้ำยา",
        en:"Vacuum before releasing refrigerant"
      }]
    },
    "F-13":{
      svg:"F-13.svg",
      th:"งานฝ้าเพดานและผนังเบา",
      en:"Ceiling and Drywall Partition",
      p:[{
        n:1,
        i:"2.2",
        s:[2],
        f:"3",
        th:"ระยะและการยึดลวดแขวน",
        en:"Hanger spacing and fixing"
      },{
        n:2,
        i:"3.1",
        s:[3],
        f:"6",
        th:"งานระบบเหนือฝ้าผ่านการตรวจก่อนปิด",
        en:"Services above the ceiling checked before closing"
      },{
        n:3,
        i:"3.2",
        s:[3],
        f:"7",
        th:"ฉนวนกันความร้อนหรือกันเสียง",
        en:"Thermal or sound insulation"
      },{
        n:4,
        i:"5.1",
        s:[5],
        f:"10",
        th:"ความเรียบและระดับของฝ้า",
        en:"Flatness and level of the ceiling"
      }]
    },
    "F-14":{
      svg:"F-14.svg",
      th:"งานทาสีภายในและภายนอก",
      en:"Interior and Exterior Painting",
      p:[{
        n:1,
        i:"2.1",
        s:[2],
        f:"3",
        th:"อายุปูนฉาบและความชื้นของผิว",
        en:"Plaster age and surface moisture"
      },{
        n:2,
        i:"3.1",
        s:[3],
        f:"6",
        th:"สีรองพื้นชนิดที่ถูกกับผิว",
        en:"Correct primer for the surface"
      },{
        n:3,
        i:"3.4",
        s:[3],
        f:"9",
        th:"จำนวนชั้นสีทับหน้า",
        en:"Number of top coats"
      },{
        n:4,
        i:"4.1",
        s:[4],
        f:"10",
        th:"ผิวสำเร็จ สีสม่ำเสมอ ไม่ด่าง",
        en:"Even finish without patches"
      }]
    },
    "F-15":{
      svg:"F-15.svg",
      th:"งานประตู หน้าต่าง อะลูมิเนียมและกระจก",
      en:"Doors, Windows, Aluminium and Glazing",
      p:[{
        n:1,
        i:"2.2",
        s:[2],
        f:"4",
        th:"เสาเอ็นและคานทับหลังรอบช่องเปิด",
        en:"Tie columns and lintel around the opening"
      },{
        n:2,
        i:"2.5",
        s:[2],
        f:"7",
        th:"อุดช่องว่างรอบวงกบและยาแนว",
        en:"Gap filling and sealant around the frame"
      },{
        n:3,
        i:"4.1",
        s:[4],
        f:"11",
        th:"ฉีดน้ำทดสอบรั่วซึม",
        en:"Water spray test"
      }]
    },
    "F-16":{
      svg:"F-16.svg",
      th:"งานติดตั้งโซลาร์รูฟท็อปบ้านพักอาศัย",
      en:"Residential Solar Rooftop Installation",
      p:[{
        n:1,
        i:"2.2",
        s:[2],
        f:"4",
        th:"การยึดโครงรองรับกับโครงหลังคา",
        en:"Fixing of the rails to the roof structure"
      },{
        n:2,
        i:"2.3",
        s:[2],
        f:"5",
        th:"กันรั่วทุกจุดที่เจาะหรือยึดผ่านหลังคา",
        en:"Sealing at every roof penetration"
      },{
        n:3,
        i:"3.3",
        s:[3],
        f:"7",
        th:"อุปกรณ์ตัดตอนและป้องกันฝั่งกระแสตรงและสลับ",
        en:"DC and AC isolators and protection"
      },{
        n:4,
        i:"3.4",
        s:[3],
        f:"8",
        th:"การต่อลงดินของโครงแผงและอินเวอร์เตอร์",
        en:"Earthing of frames and inverter"
      },{
        n:5,
        i:"1.3",
        s:[1],
        f:"2",
        th:"ผลตรวจความแข็งแรงของโครงหลังคา",
        en:"Strength check of the roof structure"
      }]
    },
    "F-17":{
      svg:"F-17.svg",
      th:"งานติดตั้งเครื่องชาร์จรถยนต์ไฟฟ้าที่บ้าน",
      en:"Home EV Charger Installation",
      p:[{
        n:1,
        i:"1.2",
        s:[1],
        f:"1",
        th:"ขนาดมิเตอร์ สายเมน และเมนเบรกเกอร์",
        en:"Meter, main cable and main breaker size"
      },{
        n:2,
        i:"2.1",
        s:[2],
        f:"3",
        th:"วงจรเฉพาะสำหรับเครื่องชาร์จ",
        en:"Dedicated circuit for the charger"
      },{
        n:3,
        i:"2.3",
        s:[2],
        f:"5",
        th:"เครื่องตัดไฟรั่วชนิดที่กำหนด",
        en:"RCD of the required type"
      },{
        n:4,
        i:"2.4",
        s:[2],
        f:"6",
        th:"สายดินของวงจรและหลักดิน",
        en:"Circuit earth conductor and earth rod"
      },{
        n:5,
        i:"4.1",
        s:[4],
        f:"10",
        th:"วัดความต้านทานฉนวนและความต้านทานดิน",
        en:"Insulation and earth resistance tests"
      }]
    },
    "F-18":{
      svg:"F-18.svg",
      th:"ตรวจรับบ้านก่อนโอน",
      en:"Home Handover Inspection Before Transfer",
      p:[{
        n:1,
        i:"2.1",
        s:[2],
        f:"3",
        th:"รอยร้าวที่เสา คาน พื้น ผนังรับน้ำหนัก",
        en:"Cracks in columns, beams, slabs, load-bearing walls"
      },{
        n:2,
        i:"5.1",
        s:[5],
        f:"8",
        th:"ตู้ไฟมีเครื่องตัดไฟรั่ว กดปุ่มทดสอบ",
        en:"Consumer unit RCD and test button"
      },{
        n:3,
        i:"6.1",
        s:[6],
        f:"10",
        th:"ปิดก๊อกทุกจุดแล้วดูมิเตอร์น้ำ",
        en:"All taps closed, check the water meter"
      },{
        n:4,
        i:"2.3",
        s:[2],
        f:"4",
        th:"ใต้หลังคาและฝ้า คราบน้ำรั่ว",
        en:"Roof space and ceiling: leak stains"
      },{
        n:5,
        i:"3.2",
        s:[3],
        f:"6",
        th:"เคาะกระเบื้องพื้นและผนังทุกแผ่น",
        en:"Tap every floor and wall tile"
      }]
    },
    "F-19":{
      svg:"F-19.svg",
      th:"งานโครงสร้างเหล็กรูปพรรณ (ผลิตและติดตั้ง)",
      en:"Structural Steelwork (Fabrication and Erection)",
      p:[{
        n:1,
        i:"2.1",
        s:[2],
        f:"3",
        th:"ตำแหน่งและระดับสลักยึดฐาน",
        en:"Anchor bolt position and level"
      },{
        n:2,
        i:"3.4",
        s:[3],
        f:"8",
        th:"รอยต่อสลักเกลียวและรอยเชื่อมหน้างาน",
        en:"Site bolted and welded connections"
      },{
        n:3,
        i:"4.5",
        s:[4],
        f:"10",
        th:"ตรวจรับรวม แนว ดิ่ง ระดับ",
        en:"Final check: line, plumb, level"
      }]
    },
    "F-20":{
      svg:"F-20.svg",
      th:"งานเชื่อมและสลักเกลียวโครงสร้างเหล็ก",
      en:"Welding and Bolting of Structural Steel",
      p:[{
        n:1,
        i:"2.1",
        s:[2],
        f:"3",
        th:"การเตรียมขอบรอยต่อ ช่องว่าง มุมบาก",
        en:"Edge preparation, gap and bevel"
      },{
        n:2,
        i:"3.1",
        s:[3],
        f:"4",
        th:"ตรวจด้วยตาทุกแนวเชื่อม ขนาดขาเชื่อม",
        en:"Visual check of every weld, leg size"
      },{
        n:3,
        i:"3.2",
        s:[3],
        f:"5",
        th:"ตรวจแบบไม่ทำลายตามที่กำหนด",
        en:"Non-destructive testing as specified"
      },{
        n:4,
        i:"4.1",
        s:[4],
        f:"6",
        th:"จำนวนสลักและตำแหน่งรู",
        en:"Number of bolts and hole positions"
      },{
        n:5,
        i:"4.2",
        s:[4],
        f:"7",
        th:"วิธีขันแน่นตามข้อกำหนด",
        en:"Tightening method as specified"
      }]
    },
    "F-21":{
      svg:"F-21.svg",
      th:"งานฐานรากและติดตั้งเครื่องจักร",
      en:"Machine Foundations and Machine Installation",
      p:[{
        n:1,
        i:"2.1",
        s:[2],
        f:"2",
        th:"ตำแหน่งและระดับสลักยึดหรือช่องเว้น",
        en:"Anchor bolt or pocket position and level"
      },{
        n:2,
        i:"3.2",
        s:[3],
        f:"5",
        th:"การตั้งศูนย์เพลาระหว่างตัวขับกับเครื่อง",
        en:"Shaft alignment between driver and machine"
      },{
        n:3,
        i:"4.1",
        s:[4],
        f:"6",
        th:"งานไฟฟ้า ท่อ และระบบควบคุมต่อครบ",
        en:"Electrical, piping and controls connected"
      }]
    },
    "F-22":{
      svg:"F-22.svg",
      th:"งานนั่งร้านและค้ำยันชั่วคราว",
      en:"Scaffolding and Temporary Shoring",
      p:[{
        n:1,
        i:"1.4",
        s:[1],
        f:"3",
        th:"ฐานรองรับ พื้นแน่น มีแผ่นรอง",
        en:"Base: firm ground and sole boards"
      },{
        n:2,
        i:"1.5",
        s:[1],
        f:"4",
        th:"ระยะห่างเสา คานรับ และค้ำยันทแยง",
        en:"Spacing of standards, ledgers and bracing"
      },{
        n:3,
        i:"3.1",
        s:[3],
        f:"8",
        th:"ค้ำยันใต้แบบพื้นและคานก่อนเท",
        en:"Props under slab and beam forms before pouring"
      },{
        n:4,
        i:"3.3",
        s:[3],
        f:"",
        th:"การถอดค้ำยัน ตามอายุหรือกำลังคอนกรีต",
        en:"Prop removal by concrete age or strength"
      }]
    },
    "F-23":{
      svg:"F-23.svg",
      th:"ตรวจรับแบบและรายการคำนวณโครงสร้าง",
      en:"Review of Structural Drawings and Calculations",
      p:[{
        n:1,
        i:"1.1",
        s:[1],
        f:"1",
        th:"ผู้ออกแบบและผู้คำนวณ ชื่อ เลขใบอนุญาต",
        en:"Designer and checker: name, licence number"
      },{
        n:2,
        i:"1.2",
        s:[1],
        f:"2",
        th:"รายการแบบตรงกับชุดแบบ",
        en:"Drawing list matches the set"
      },{
        n:3,
        i:"1.4",
        s:[1],
        f:"3",
        th:"ข้อกำหนดวัสดุในแบบ",
        en:"Material specification in the drawings"
      },{
        n:4,
        i:"1.6",
        s:[1],
        f:"4",
        th:"ข้อมูลดินหรือรายงานสำรวจดิน",
        en:"Soil data or site investigation report"
      },{
        n:5,
        i:"2.1",
        s:[2],
        f:"5",
        th:"สมมติฐานการออกแบบ น้ำหนักบรรทุก",
        en:"Design assumptions: loads"
      }]
    },
    "F-24":{
      svg:"F-24.svg",
      th:"งานป้ายและโครงสร้างรับป้าย",
      en:"Signs and Sign Structures",
      p:[{
        n:1,
        i:"1.4",
        s:[1],
        f:"3",
        th:"ตำแหน่งป้ายและระยะห่างแนวเขต",
        en:"Sign position and distance to the boundary"
      },{
        n:2,
        i:"2.1",
        s:[2],
        f:"4",
        th:"ฐานราก ตำแหน่งสลักยึด และระดับ",
        en:"Footing, anchor bolt position and level"
      },{
        n:3,
        i:"2.3",
        s:[2],
        f:"5",
        th:"โครงเหล็ก ขนาดหน้าตัด รอยเชื่อม",
        en:"Steel frame: sections and welds"
      },{
        n:4,
        i:"2.6",
        s:[2],
        f:"6",
        th:"การยึดแผ่นป้ายกับโครงทุกจุด",
        en:"Fixing of the panel at every point"
      }]
    },
    "T-01":{
      svg:"T-01.svg",
      th:"ใบรับคอนกรีตผสมเสร็จ ค่ายุบตัว และเก็บก้อนตัวอย่าง",
      en:"Ready-Mixed Concrete Delivery, Slump and Sampling Record",
      p:[{
        n:1,
        i:"2.1",
        s:[2],
        f:"2",
        th:"ใบส่งคอนกรีต กำลังอัด ปริมาณ เวลา",
        en:"Delivery ticket: strength, volume, time"
      },{n:2,i:"2.2",s:[2],f:"3",th:"ค่ายุบตัว",en:"Slump"},{
        n:3,
        i:"3.1",
        s:[3],
        f:"4",
        th:"จำนวนก้อนตัวอย่าง",
        en:"Number of specimens"
      }]
    },
    "T-02":{
      svg:"T-02.svg",
      th:"สรุปผลทดสอบกำลังอัดคอนกรีต",
      en:"Concrete Compressive Strength Results",
      p:[{
        n:1,
        i:"1.1",
        s:[1],
        f:"1",
        th:"รายงานจากห้องทดสอบ",
        en:"Report from the laboratory"
      },{
        n:2,
        i:"2.1",
        s:[2],
        f:"2",
        th:"กำลังอัดเฉลี่ยแต่ละชุดเทียบกำลังที่กำหนด",
        en:"Average strength of each set against the specified strength"
      },{
        n:3,
        i:"2.2",
        s:[2],
        f:"3",
        th:"ค่าของก้อนที่ต่ำที่สุดในชุด",
        en:"Lowest single result in a set"
      },{
        n:4,
        i:"3.1",
        s:[3],
        f:"4",
        th:"ชุดที่ไม่ผ่าน แจ้งผู้ออกแบบ",
        en:"Failed set: notify the designer"
      }]
    },
    "T-03":{
      svg:"T-03.svg",
      th:"เก็บตัวอย่างเหล็กเสริมส่งทดสอบ",
      en:"Reinforcing Steel Sampling for Testing",
      p:[{
        n:1,
        i:"1.1",
        s:[1],
        f:"1",
        th:"ใบรับรองผลิตภัณฑ์และผลทดสอบจากโรงงาน",
        en:"Product and mill test certificates"
      },{
        n:2,
        i:"2.1",
        s:[2],
        f:"2",
        th:"จำนวนตัวอย่างต่อล็อต แยกตามขนาด",
        en:"Number of samples per lot and size"
      },{
        n:3,
        i:"2.3",
        s:[2],
        f:"3",
        th:"ป้ายตัวอย่าง เลข ขนาด ล็อต",
        en:"Sample tag: number, size, lot"
      },{
        n:4,
        i:"3.1",
        s:[3],
        f:"4",
        th:"ผลทดสอบแรงดึง",
        en:"Tensile test results"
      }]
    },
    "T-04":{
      svg:"T-04.svg",
      th:"ทะเบียนตัวอย่างและผลทดสอบ",
      en:"Sample and Test Register",
      p:[{
        n:1,
        i:"1.1",
        s:[1],
        f:"1",
        th:"ห้องทดสอบที่ได้รับความเห็นชอบ",
        en:"Approved laboratory"
      },{
        n:2,
        i:"2.1",
        s:[2],
        f:"2",
        th:"ผู้เก็บและผู้ควบคุมงานลงชื่อ",
        en:"Sampler and supervisor sign"
      },{
        n:3,
        i:"2.3",
        s:[2],
        f:"3",
        th:"ได้ผลทดสอบตามกำหนดและลงทะเบียน",
        en:"Results received on time and logged"
      },{
        n:4,
        i:"3.1",
        s:[3],
        f:"4",
        th:"ผลไม่ผ่านทุกรายการมีหนังสือแจ้ง",
        en:"Every failed result has a letter"
      }]
    }
  }
};
