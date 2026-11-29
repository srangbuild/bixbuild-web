/*! (c) 2026 Srang | BUILD TH - srangbuild.com - All rights reserved. No copying, scraping, redistribution, model training or reuse in another product or data set without written permission. BTH-OWN-2026 */
/* doc-draw.js: pictures of the check points, one picture per point. Made by gen_draw_web.ps1 from สินค้า\เช็กชีต\ภาพประกอบ (do not edit here).
   Picture: sheets/draw/<sheet>-<n>.svg (240 x 170) · svg = all pictures of the sheet together. p = points: n = number of the picture, i = item number(s) of the professional edition,
   s = stage numbers, f = row number(s) of the free edition ("" = the item is only in the professional edition). Used by doc.js and page/product.js. */
window.DOCDRAW = {
  made:"2026-11-29",
  w:240,
  h:170,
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
        th:"ดูเสาเข็มก่อนใช้: ไม่ร้าว ไม่บิ่น ไม่โก่ง หัวเข็มตัดตรง",
        en:"Look at the pile before use: no cracks, no chips, not bent, head cut square"
      },{
        n:2,
        i:"1.7, 3.1",
        s:[1,3],
        f:"3, 6",
        th:"มองจากด้านบน: เข็มต้องตรงจุดตัดเส้น (กรอบเขียว) ถ้าเยื้อง ให้วัดระยะแล้วจด",
        en:"Seen from above: the pile belongs on the crossing lines (green frame). If it is off, measure and write it down"
      },{
        n:3,
        i:"2.3",
        s:[2],
        f:"",
        th:"รอยต่อเข็มสองท่อน: เชื่อมเต็มรอบ และสองท่อนตรงแนวกัน",
        en:"Joint of two pile parts: weld all the way round, both parts in one line"
      },{
        n:4,
        i:"2.4",
        s:[2],
        f:"5",
        th:"ตอก 10 ครั้งสุดท้าย วัดว่าเข็มจมลงเท่าไร แล้วเทียบกับแบบ",
        en:"Last 10 blows: measure how far the pile goes down and compare with the drawing"
      },{
        n:5,
        i:"3.3",
        s:[3],
        f:"7",
        th:"เคาะหัวเข็ม ให้เครื่องอ่านเสียงสะท้อน เพื่อดูว่าเข็มมีรอยแตกข้างในไหม",
        en:"Tap the pile head. The meter reads the echo to show a break inside the pile"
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
        th:"มองจากด้านบน: เข็มต้องตรงจุดตัดเส้น (วงเขียว) ถ้าเยื้อง ให้วัดระยะแล้วจด",
        en:"Seen from above: the pile belongs on the crossing lines (green ring). If it is off, measure and write it down"
      },{
        n:2,
        i:"2.2",
        s:[2],
        f:"3",
        th:"ปลอกเหล็กกันดินต้องตั้งตรง ไม่เอียง",
        en:"The steel casing stands straight, not tilted"
      },{
        n:3,
        i:"2.2",
        s:[2],
        f:"3",
        th:"ก้นหลุมต้องสะอาด ไม่มีดินโคลนค้าง ก่อนลงเหล็ก",
        en:"The bottom of the hole is clean, no mud, before the steel goes in"
      },{
        n:4,
        i:"2.3",
        s:[2],
        f:"4",
        th:"โครงเหล็ก: ระยะห่างเท่ากัน และมีลูกปูนกันเหล็กชิดดิน",
        en:"Steel cage: even spacing, with round spacers that keep the steel away from the soil"
      },{
        n:5,
        i:"3.3",
        s:[3],
        f:"7",
        th:"เคาะหัวเข็ม ให้เครื่องอ่านเสียงสะท้อน เพื่อดูว่าเข็มมีรอยแตกข้างในไหม",
        en:"Tap the pile head. The meter reads the echo to show a break inside the pile"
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
        th:"วัดก้นหลุมว่าลึกตามแบบ โดยเล็งกล้องไปที่ไม้วัด",
        en:"Measure the depth of the pit: aim the level at the measuring staff"
      },{
        n:2,
        i:"1.6",
        s:[1],
        f:"3",
        th:"หัวเข็มตัดเท่ากัน และโผล่เข้าไปในฐานตามแบบ",
        en:"Pile heads are cut level and go into the footing as the drawing shows"
      },{
        n:3,
        i:"2.2",
        s:[2],
        f:"5",
        th:"เหล็กตะแกรง: ขนาด จำนวน และช่องห่างเท่ากัน",
        en:"Steel grid: size, number, and even gaps"
      },{
        n:4,
        i:"2.3",
        s:[2],
        f:"",
        th:"หนุนลูกปูนใต้เหล็ก ให้มีคอนกรีตหุ้มเหล็กด้านล่าง",
        en:"Put concrete blocks under the steel, so concrete covers it from below"
      },{
        n:5,
        i:"2.4",
        s:[2],
        f:"6",
        th:"เหล็กเสาที่ตั้งจากฐาน: นับเส้น ดูตำแหน่ง และขางอ",
        en:"Column bars that start in the footing: count them, check position and bent legs"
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
        th:"นับเหล็กให้ครบ และวัดขนาดทุกเส้น (ภาพตัดเสา)",
        en:"Count all bars and measure their size (cut through a column)"
      },{
        n:2,
        i:"2.3",
        s:[2],
        f:"4",
        th:"เหล็กรัด: ใกล้เสาต้องถี่กว่า (กรอบส้ม)",
        en:"Ties: closer together near the column (orange frame)"
      },{
        n:3,
        i:"2.4",
        s:[2],
        f:"5",
        th:"เหล็กสองเส้นต่อกัน ต้องซ้อนทับยาวพอ วัดด้วยตลับเมตร",
        en:"Two bars that join must overlap enough. Measure with a tape"
      },{
        n:4,
        i:"2.6",
        s:[2],
        f:"6",
        th:"เหล็กเสริมพิเศษด้านบนตรงหัวเสา (เส้นส้ม) ต้องมี",
        en:"The extra top steel over the column (orange bar) must be there"
      },{
        n:5,
        i:"2.9",
        s:[2],
        f:"7",
        th:"เหล็กต้องไม่แตะไม้แบบ: ล่างหนุนลูกปูน บนมีขาตั้ง",
        en:"Steel must not touch the mould: blocks below, stands for the top steel"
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
        th:"ค้ำยันต้องตั้งบนพื้นแน่น มีแผ่นไม้รอง ไม่จมดิน",
        en:"Props stand on firm ground with a board under them, not sinking"
      },{
        n:2,
        i:"2.1",
        s:[2],
        f:"3",
        th:"วัดความกว้างข้างในแบบ และดูระดับน้ำว่าไม่เอียง",
        en:"Measure the inside width of the mould and check that it is level"
      },{
        n:3,
        i:"2.2",
        s:[2],
        f:"4",
        th:"แบบเสาต้องตั้งตรงเท่าลูกดิ่ง ไม่เอียง",
        en:"The column mould stands as straight as the plumb line"
      },{
        n:4,
        i:"2.10",
        s:[2],
        f:"7",
        th:"ล้างเศษไม้ ใบไม้ ตะปู ออกจากก้นแบบก่อนเท",
        en:"Clean wood chips, leaves and nails out of the mould before the pour"
      },{
        n:5,
        i:"4.1, 4.2",
        s:[4],
        f:"9, 10",
        th:"ครบอายุคอนกรีตก่อน แล้วถอดค้ำยันตามลำดับ ไม่ถอดพร้อมกัน",
        en:"Wait for the concrete age, then take out the props in order, not all at once"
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
        th:"ก่อนสั่งปูน เหล็ก ไม้แบบ และท่อ ต้องตรวจผ่านครบ",
        en:"Before you order concrete: steel, mould and pipes have all passed"
      },{
        n:2,
        i:"2.1, 2.2",
        s:[2],
        f:"3, 4",
        th:"ดูใบส่งทุกคันรถ และวัดว่าปูนยุบลงเท่าไร",
        en:"Read the ticket of every truck and measure how far the concrete slumps"
      },{
        n:3,
        i:"2.4",
        s:[2],
        f:"5",
        th:"เก็บก้อนตัวอย่าง ติดป้ายทุกก้อน",
        en:"Make sample cylinders, with a label on each one"
      },{
        n:4,
        i:"2.7",
        s:[2],
        f:"7",
        th:"จี้ปูนตั้งตรง ไม่เอียง ไม่ลากไปมา",
        en:"Hold the vibrator upright, do not drag it"
      },{
        n:5,
        i:"3.2",
        s:[3],
        f:"8",
        th:"ผิวเริ่มแข็ง รีบรดน้ำหรือคลุมให้ชื้น กันแตก",
        en:"When the surface sets, keep it wet or covered at once"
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
        th:"ตีเส้นบนพื้นก่อนก่อ ดูแนวผนังและช่องประตู",
        en:"Draw the wall lines and the door opening on the floor before the bricks"
      },{
        n:2,
        i:"2.3",
        s:[2],
        f:"4",
        th:"รอบช่องหน้าต่างต้องมีเสาและคานปูน (กรอบส้ม)",
        en:"Around the opening there is a concrete post and beam (orange frame)"
      },{
        n:3,
        i:"1.4",
        s:[1],
        f:"2",
        th:"เสามีเหล็กยื่นออกมาเสียบในผนังอิฐ",
        en:"Steel bars from the column reach into the brick wall"
      },{
        n:4,
        i:"3.2",
        s:[3],
        f:"7",
        th:"รอยต่อเสากับอิฐ ติดตาข่ายลวดก่อนฉาบ กันร้าว",
        en:"Wire mesh over the joint of column and brick before plaster, against cracks"
      },{
        n:5,
        i:"4.2",
        s:[4],
        f:"8",
        th:"ผนังฉาบต้องเรียบและตรง ไม้บรรทัดทาบแล้วไม่มีช่อง",
        en:"The plaster is flat and straight: no gap behind a straight edge"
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
        th:"วัดขนาดและความหนาเหล็กให้ตรงแบบ",
        en:"Measure the size and the thickness of the steel"
      },{
        n:2,
        i:"1.4",
        s:[1],
        f:"2",
        th:"วัดช่องห่างของโครงเหล็กและแป",
        en:"Measure the spacing of the roof frame and the battens"
      },{
        n:3,
        i:"1.5",
        s:[1],
        f:"3",
        th:"จุดต่อทุกจุดขันน็อตหรือเชื่อมครบ ไม่ขาดสักตัว",
        en:"Every joint has all its bolts or welds, none missing"
      },{
        n:4,
        i:"1.7",
        s:[1],
        f:"",
        th:"โครงหลังคาต้องยึดกับคานบ้านแน่นทุกจุด",
        en:"The roof frame is fixed to the house beam at every point"
      },{
        n:5,
        i:"2.5",
        s:[2],
        f:"7",
        th:"ครอบสันหลังคาต้องปิดสนิท น้ำไม่ลงในบ้าน",
        en:"The ridge cap closes the gap, no water gets in"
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
        th:"พื้นต้องแห้งและสะอาดก่อนทากันซึม",
        en:"The floor is dry and clean before the coating"
      },{
        n:2,
        i:"1.4",
        s:[1],
        f:"2",
        th:"พื้นต้องลาดลงท่อ น้ำไหลไปเอง ไม่ขัง",
        en:"The floor slopes to the drain, so water runs away"
      },{
        n:3,
        i:"2.2",
        s:[2],
        f:"5",
        th:"เสริมแผ่นที่มุมและรอยต่อพื้นกับผนัง",
        en:"Add a strip in the corners and where floor meets wall"
      },{
        n:4,
        i:"2.5",
        s:[2],
        f:"7",
        th:"ทาขึ้นผนังให้สูงตามแบบ วัดจากพื้น",
        en:"Coat up the wall to the height of the drawing, measured from the floor"
      },{
        n:5,
        i:"3.1",
        s:[3],
        f:"8",
        th:"อุดท่อ ขังน้ำ จับเวลา แล้วดูว่าน้ำลดหรือรั่วไหม",
        en:"Block the drain, fill with water, wait, and see if the water goes down or leaks"
      }]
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
        th:"เริ่มปูจากเส้นที่ตีไว้ วางผังแผ่นก่อน",
        en:"Start from the marked lines and plan the tiles first"
      },{
        n:2,
        i:"2.1",
        s:[2],
        f:"5",
        th:"ปาดปูนกาวให้เต็มแผ่น ไม่แปะเป็นก้อน",
        en:"Spread the glue over the whole tile, not in lumps"
      },{
        n:3,
        i:"2.3",
        s:[2],
        f:"6",
        th:"ร่องกระเบื้องต้องตรงและกว้างเท่ากัน",
        en:"The joints are straight and have the same width"
      },{
        n:4,
        i:"2.4",
        s:[2],
        f:"7",
        th:"แผ่นต่อแผ่นต้องเรียบเสมอ ไม่สะดุด",
        en:"Tile next to tile is level, no step"
      },{
        n:5,
        i:"3.3",
        s:[3],
        f:"9",
        th:"เคาะทุกแผ่น เสียงโปร่งคือข้างใต้กลวง",
        en:"Tap every tile. A hollow sound means a gap below"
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
        th:"สายไฟต้องใหญ่พอกับเบรกเกอร์ สายเล็กไปจะร้อน",
        en:"The wire is thick enough for its breaker. A thin wire gets hot"
      },{
        n:2,
        i:"2.4",
        s:[2],
        f:"4",
        th:"ดูสีสายไฟ: สายไฟ (L) สายกลับ (N) สายดิน",
        en:"Check the wire colours: live (L), return (N) and earth"
      },{
        n:3,
        i:"3.1",
        s:[3],
        f:"6",
        th:"ตู้ไฟมีตัวตัดใหญ่ 1 ตัว (กรอบส้ม) และตัวตัดแยกแต่ละวงจร",
        en:"The panel has 1 main switch (orange frame) and one switch for each circuit"
      },{
        n:4,
        i:"3.2",
        s:[3],
        f:"7",
        th:"กดปุ่ม T บนเครื่องตัดไฟรั่ว ไฟต้องตัดทันที",
        en:"Press the T button of the leak switch: the power must cut off at once"
      },{
        n:5,
        i:"3.3",
        s:[3],
        f:"8",
        th:"มีสายดินต่อลงหลักดินหน้าบ้าน และขันแน่น",
        en:"The earth wire goes to a rod in the ground and is tight"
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
        th:"ท่อน้ำทิ้งต้องลาดลง น้ำไหลไปเอง ไม่แอ่นขังน้ำ",
        en:"The drain pipe slopes down, with no sag that holds water"
      },{
        n:2,
        i:"1.7",
        s:[1],
        f:"3",
        th:"ใต้อ่างมีท่อโค้งกันกลิ่น มีท่อระบายอากาศ และช่องล้างท่อ",
        en:"Under the sink: a bend that stops smell, a vent pipe and a cleaning cap"
      },{
        n:3,
        i:"2.1",
        s:[2],
        f:"4",
        th:"อัดแรงดันน้ำก่อนปิดผนัง เข็มต้องนิ่ง ไม่มีหยดน้ำ",
        en:"Press the water pipe before you close the wall: the needle stays, no drops"
      },{
        n:4,
        i:"2.2",
        s:[2],
        f:"5",
        th:"อุดปลายท่อ เติมน้ำให้เต็ม จับเวลา น้ำต้องไม่ลด",
        en:"Close the pipe end, fill it, wait: the water level must not go down"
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
        th:"เว้นที่รอบเครื่องทั้งตัวในและตัวนอก ให้ลมออกได้",
        en:"Leave space around both units, so the air can move"
      },{
        n:2,
        i:"2.6",
        s:[2],
        f:"6",
        th:"ท่อน้ำทิ้งต้องลาดลงตลอด ไม่ตกท้องช้าง",
        en:"The water pipe slopes down all the way, with no sag"
      },{
        n:3,
        i:"3.1",
        s:[3],
        f:"7",
        th:"อัดแก๊สแล้วทาน้ำสบู่ที่ข้อต่อ มีฟองคือรั่ว",
        en:"Fill with test gas and put soap water on the joint. Bubbles mean a leak"
      },{
        n:4,
        i:"3.2",
        s:[3],
        f:"8",
        th:"ดูดอากาศออกจากท่อให้หมด ก่อนเปิดน้ำยา",
        en:"Pump all air out of the pipe before you open the refrigerant"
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
        th:"ลวดแขวนฝ้ายึดแน่น และห่างเท่ากัน",
        en:"The ceiling wires are tight and have even spacing"
      },{
        n:2,
        i:"3.1",
        s:[3],
        f:"6",
        th:"เหนือฝ้า: สายไฟ ท่อน้ำ ท่อลม ตรวจผ่านก่อนปิดแผ่น",
        en:"Above the ceiling: wires, pipes and ducts have passed before the boards close"
      },{
        n:3,
        i:"3.2",
        s:[3],
        f:"7",
        th:"ฉนวนปูเต็ม ไม่มีช่องให้ร้อนหรือเสียงผ่าน",
        en:"The insulation covers everything, no gap for heat or noise"
      },{
        n:4,
        i:"5.1",
        s:[5],
        f:"10",
        th:"ฝ้าต้องเรียบเสมอแนวเลเซอร์ ไม่แอ่น",
        en:"The ceiling is level with the laser line, no sag"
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
        th:"ผนังต้องแห้งพอและครบวันก่อนทาสี วัดด้วยเครื่องวัดชื้น",
        en:"The wall is dry and old enough before paint. Use a moisture meter"
      },{
        n:2,
        i:"3.1",
        s:[3],
        f:"6",
        th:"ทาสีรองพื้นก่อน และใช้ชนิดที่ถูกกับผนัง",
        en:"Prime first, with the right primer for the wall"
      },{
        n:3,
        i:"3.4",
        s:[3],
        f:"9",
        th:"ทาให้ครบจำนวนชั้นตามที่ตกลง",
        en:"Paint all the coats that were agreed"
      },{
        n:4,
        i:"4.1",
        s:[4],
        f:"10",
        th:"สีต้องเสมอกันทั้งผนัง ไม่ด่าง ไม่เป็นรอย",
        en:"The colour is even, no stains, no marks"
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
        th:"รอบประตูหน้าต่างต้องมีเสาและคานปูน (กรอบส้ม)",
        en:"Around the opening there is a concrete post and beam (orange frame)"
      },{
        n:2,
        i:"2.5",
        s:[2],
        f:"7",
        th:"อุดช่องรอบวงกบ แล้วยิงยาแนวให้เต็ม",
        en:"Fill the gap around the frame and seal it fully"
      },{
        n:3,
        i:"4.1",
        s:[4],
        f:"11",
        th:"ฉีดน้ำจากข้างนอก ข้างในต้องแห้ง",
        en:"Spray water outside. The inside stays dry"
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
        th:"ขายึดแผงต้องขันลงถึงโครงหลังคา ไม่ใช่แค่กระเบื้อง",
        en:"The bracket goes down to the roof frame, not only into the tile"
      },{
        n:2,
        i:"2.3",
        s:[2],
        f:"5",
        th:"รูทุกรูที่เจาะหลังคาต้องปิดกันน้ำ",
        en:"Every hole in the roof is sealed"
      },{
        n:3,
        i:"3.3",
        s:[3],
        f:"7",
        th:"มีตัวตัดไฟทั้งฝั่งแผง (DC) และฝั่งบ้าน (AC)",
        en:"There is a switch on the panel side (DC) and on the house side (AC)"
      },{
        n:4,
        i:"3.4",
        s:[3],
        f:"8",
        th:"แผงและเครื่องแปลงไฟต้องต่อสายดิน",
        en:"Panels and inverter are connected to earth"
      },{
        n:5,
        i:"1.3",
        s:[1],
        f:"2",
        th:"มีใบตรวจว่าหลังคารับน้ำหนักแผงได้ ก่อนติดตั้ง",
        en:"A report shows that the roof can carry the panels, before the work starts"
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
        th:"มิเตอร์ สายไฟ และเบรกเกอร์ใหญ่ ต้องรับไฟได้พอกัน",
        en:"Meter, main cable and main breaker have matching sizes"
      },{
        n:2,
        i:"2.1",
        s:[2],
        f:"3",
        th:"เครื่องชาร์จต้องมีเบรกเกอร์ของตัวเอง ไม่แบ่งกับของอื่น",
        en:"The charger has its own breaker, not shared"
      },{
        n:3,
        i:"2.3",
        s:[2],
        f:"5",
        th:"มีเครื่องตัดไฟรั่วสำหรับเครื่องชาร์จ กดปุ่ม T ทดสอบได้",
        en:"There is a leak switch for the charger, with a T button to test"
      },{
        n:4,
        i:"2.4",
        s:[2],
        f:"6",
        th:"เครื่องชาร์จต่อสายดินลงหลักดิน",
        en:"The charger is connected to the earth rod"
      },{
        n:5,
        i:"4.1",
        s:[4],
        f:"10",
        th:"ให้ช่างวัดสายไฟและสายดินด้วยเครื่องวัด แล้วจดค่า",
        en:"The electrician measures the wires and the earth, and writes the values down"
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
        th:"หารอยร้าวที่เสา คาน และผนัง ถ่ายรูปเก็บไว้",
        en:"Look for cracks in columns, beams and walls, and take photos"
      },{
        n:2,
        i:"5.1",
        s:[5],
        f:"8",
        th:"กดปุ่ม T ที่ตู้ไฟ ไฟต้องดับ",
        en:"Press the T button in the panel: the light must go off"
      },{
        n:3,
        i:"6.1",
        s:[6],
        f:"10",
        th:"ปิดก๊อกทุกตัว แล้วดูมิเตอร์น้ำ ถ้ายังหมุนแปลว่ารั่ว",
        en:"Close every tap and look at the water meter. If it turns, there is a leak"
      },{
        n:4,
        i:"2.3",
        s:[2],
        f:"4",
        th:"ส่องไฟดูฝ้าและใต้หลังคา หาคราบน้ำ",
        en:"Shine a light on the ceiling and under the roof to find water stains"
      },{
        n:5,
        i:"3.2",
        s:[3],
        f:"6",
        th:"เคาะกระเบื้องทุกแผ่น เสียงโปร่งคือข้างใต้กลวง",
        en:"Tap every tile. A hollow sound means a gap below"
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
        th:"น็อตยึดโคนเสาต้องถูกตำแหน่งและได้ระดับ",
        en:"The bolts at the column foot are in the right place and level"
      },{
        n:2,
        i:"3.4",
        s:[3],
        f:"8",
        th:"จุดต่อ: น็อตครบ และแนวเชื่อมเต็ม",
        en:"Joint: all bolts and a full weld"
      },{
        n:3,
        i:"4.5",
        s:[4],
        f:"10",
        th:"เสาตั้งตรง คานได้ระดับ ตรวจด้วยลูกดิ่งและระดับน้ำ",
        en:"Columns straight, beam level: use a plumb line and a level"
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
        th:"ก่อนเชื่อม: บากขอบเหล็กและเว้นช่องตามแบบ",
        en:"Before the weld: cut the edges and leave the gap of the drawing"
      },{
        n:2,
        i:"3.1",
        s:[3],
        f:"4",
        th:"แนวเชื่อมต้องเต็มและเรียบ ไม่มีรูหรือรอยแตก",
        en:"The weld is full and smooth, no holes, no cracks"
      },{
        n:3,
        i:"3.2",
        s:[3],
        f:"5",
        th:"ใช้เครื่องส่งเสียงหาโพรงข้างในแนวเชื่อม",
        en:"A sound meter looks for holes inside the weld"
      },{
        n:4,
        i:"4.1",
        s:[4],
        f:"6",
        th:"รูตรงกัน น็อตครบทุกตัว",
        en:"Holes line up and every bolt is there"
      },{
        n:5,
        i:"4.2",
        s:[4],
        f:"7",
        th:"ขันน็อตด้วยประแจที่มีหน้าปัดวัดแรง",
        en:"Tighten with a wrench that shows the force"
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
        th:"น็อตยึดเครื่องถูกระยะ และฐานได้ระดับ",
        en:"Machine bolts at the right distance, base level"
      },{
        n:2,
        i:"3.2",
        s:[3],
        f:"5",
        th:"แกนของมอเตอร์กับเครื่องต้องอยู่แนวเดียวกัน",
        en:"The shaft of the motor and of the machine are in one line"
      },{
        n:3,
        i:"4.1",
        s:[4],
        f:"6",
        th:"ไฟฟ้า ท่อ และตู้ควบคุม ต่อครบ",
        en:"Power, pipe and control box are all connected"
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
        th:"ขานั่งร้านตั้งบนแผ่นไม้บนดินแน่น ไม่วางบนอิฐ",
        en:"Scaffold legs stand on a board on firm ground, not on bricks"
      },{
        n:2,
        i:"1.5",
        s:[1],
        f:"4",
        th:"มีเหล็กทแยง (สีส้ม) ทุกช่อง และเสาห่างเท่ากัน",
        en:"Diagonal braces (orange) in every bay, posts evenly spaced"
      },{
        n:3,
        i:"3.1",
        s:[3],
        f:"8",
        th:"ก่อนเทปูน ค้ำยันต้องครบ ขาดต้นเดียวพื้นแอ่น",
        en:"Before the pour all props are there. One missing prop makes the floor sag"
      },{
        n:4,
        i:"3.3",
        s:[3],
        f:"",
        th:"ครบวันหรือผลทดสอบปูนผ่าน จึงถอดค้ำยัน",
        en:"Take props out only after the days or the strength test"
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
        th:"แบบมีชื่อและลายเซ็นผู้ออกแบบ ตรงกับบัตรใบอนุญาต",
        en:"The drawing has the name and signature of the designer, the same as on the licence card"
      },{
        n:2,
        i:"1.2",
        s:[1],
        f:"2",
        th:"นับแบบเทียบกับสารบัญ ต้องไม่ขาดแผ่น",
        en:"Count the drawings against the list, no sheet missing"
      },{
        n:3,
        i:"1.4",
        s:[1],
        f:"3",
        th:"แบบบอกชนิดวัสดุ: คอนกรีต เหล็กเส้น เหล็กรูปพรรณ",
        en:"The drawing names the materials: concrete, bars, steel sections"
      },{
        n:4,
        i:"1.6",
        s:[1],
        f:"4",
        th:"มีรายงานเจาะดิน บอกชั้นดินใต้บ้าน",
        en:"There is a soil report that shows the layers under the building"
      },{
        n:5,
        i:"2.1",
        s:[2],
        f:"5",
        th:"แบบบอกน้ำหนักที่คิดไว้: คน ของ และลม",
        en:"The drawing states the loads: people, things and wind"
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
        th:"ป้ายห่างจากแนวเขตและถนน (เส้นแดง) ตามแบบ",
        en:"The sign keeps its distance to the boundary and the road (red line)"
      },{
        n:2,
        i:"2.1",
        s:[2],
        f:"4",
        th:"ฐานป้าย: น็อตถูกตำแหน่งและได้ระดับ",
        en:"Sign base: bolts in place and level"
      },{
        n:3,
        i:"2.3",
        s:[2],
        f:"5",
        th:"วัดขนาดเหล็ก และดูรอยเชื่อมทุกจุด",
        en:"Measure the steel and look at every weld"
      },{
        n:4,
        i:"2.6",
        s:[2],
        f:"6",
        th:"แผ่นป้ายขันสกรูครบทุกตัว ไม่งั้นลมพัดหลุด",
        en:"Every screw of the panel is there, or the wind pulls it off"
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
        th:"ใบส่งปูน: ดูความแข็งแรง ปริมาณ และเวลา ให้ตรงที่สั่ง",
        en:"Concrete ticket: strength, volume and time match the order"
      },{
        n:2,
        i:"2.2",
        s:[2],
        f:"3",
        th:"ยกกรวยขึ้น แล้ววัดว่าปูนยุบลงเท่าไร",
        en:"Lift the cone and measure how far the concrete goes down"
      },{
        n:3,
        i:"3.1",
        s:[3],
        f:"4",
        th:"นับก้อนตัวอย่างให้ครบ และติดป้ายทุกก้อน",
        en:"Count the samples and label each one"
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
        th:"ขอรายงานผลกดก้อนปูนจากห้องทดสอบ",
        en:"Ask for the report of the crushing test from the laboratory"
      },{
        n:2,
        i:"2.1",
        s:[2],
        f:"2",
        th:"ค่าเฉลี่ยของชุด (แท่งเขียว) เทียบกับค่าที่กำหนด (เส้นแดง)",
        en:"Compare the average of the set (green bar) with the required value (red line)"
      },{
        n:3,
        i:"2.2",
        s:[2],
        f:"3",
        th:"ดูก้อนที่ต่ำที่สุดในชุด (แท่งแดง) แล้วเทียบเกณฑ์",
        en:"Look at the lowest sample (red bar) and compare it with the limit"
      },{
        n:4,
        i:"3.1",
        s:[3],
        f:"4",
        th:"ชุดที่ไม่ผ่าน ต้องแจ้งผู้ออกแบบเป็นหนังสือ",
        en:"Tell the designer in writing about every set that fails"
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
        th:"เหล็กทุกมัดมีป้าย และมีใบรับรองจากโรงงาน",
        en:"Every bundle has a tag and a certificate from the factory"
      },{
        n:2,
        i:"2.1",
        s:[2],
        f:"2",
        th:"ตัดตัวอย่างแยกตามขนาดเหล็ก ให้ครบจำนวน",
        en:"Cut samples from each bar size, the full number"
      },{
        n:3,
        i:"2.3",
        s:[2],
        f:"3",
        th:"ป้ายบอกเลข ขนาด และล็อตของเหล็ก",
        en:"The tag shows number, size and lot"
      },{
        n:4,
        i:"3.1",
        s:[3],
        f:"4",
        th:"ดึงเหล็กจนขาด เพื่อดูว่ารับแรงได้เท่าไร",
        en:"Pull the bar until it breaks to see its strength"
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
        th:"ใช้ห้องทดสอบที่ได้รับความเห็นชอบ",
        en:"Use a laboratory that has been approved"
      },{
        n:2,
        i:"2.1",
        s:[2],
        f:"2",
        th:"คนเก็บตัวอย่างและผู้คุมงาน ลงชื่อทั้งสองคน",
        en:"The sample taker and the site supervisor both sign"
      },{
        n:3,
        i:"2.3",
        s:[2],
        f:"3",
        th:"ถึงกำหนด ตามผล แล้วจดลงตารางทุกครั้ง",
        en:"On the due date get the result and write it in the table"
      },{
        n:4,
        i:"3.1",
        s:[3],
        f:"4",
        th:"ผลไม่ผ่านทุกรายการ ต้องมีหนังสือแจ้ง",
        en:"Every failed result has a letter"
      }]
    }
  }
};
