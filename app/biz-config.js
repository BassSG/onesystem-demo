/* biz-config.js — หน้าตาและคำเรียกของแต่ละประเภทธุรกิจ (เจ้าของ: หัวหน้าแชต)
   ใช้โดยเชลล์ระบบ + หน้าพอร์ทัลเลือกธุรกิจ + หน้าเว็บขาย */

export const BIZ = {
  cafe: {
    id: 'cafe', label: 'คาเฟ่ / ร้านกาแฟ', short: 'คาเฟ่', icon: 'cup',
    shop: 'อรุณคาเฟ่', branch: 'สาขาสุขุมวิท 33',
    accent: '#0B6B53', accentInk: '#075444', accentSoft: '#E8F4F0',
    itemWord: 'เมนู', jobWord: 'ออเดอร์', staffWord: 'บาริสต้า',
    pitch: 'คิวหน้าร้านเร็วขึ้น บิลไม่พลาด สต็อกไม่ขาด',
    pain: 'ลูกค้ายืนรอคิว 8 โมงเช้า ของหมดโดยไม่รู้ตัว'
  },
  clinic: {
    id: 'clinic', label: 'คลินิก / สปา', short: 'คลินิก', icon: 'heart',
    shop: 'คลินิกผิวดี', branch: 'สาขาอารีย์',
    accent: '#0E6E8C', accentInk: '#0A5468', accentSoft: '#E6F2F6',
    itemWord: 'หัตถการ', jobWord: 'คิวรักษา', staffWord: 'พนักงาน',
    pitch: 'คิวนัดไม่ทับกัน ประวัติลูกค้าอยู่ที่เดียว',
    pain: 'นัดซ้ำซ้อน ลูกค้ารอเก้อ ประวัติกระจัดกระจาย'
  },
  auto: {
    id: 'auto', label: 'ร้านอะไหล่ / อู่ซ่อม', short: 'อะไหล่', icon: 'wrench',
    shop: 'ช่างยนต์พาร์ท', branch: 'สาขาบางนา',
    accent: '#1D4ED8', accentInk: '#1E40AF', accentSoft: '#EBF1FE',
    itemWord: 'อะไหล่', jobWord: 'งานซ่อม', staffWord: 'ช่าง',
    pitch: 'รู้ทันทีว่ารถคันไหนเสร็จ ของในสต็อกมีกี่ตัว',
    pain: 'รถค้างในอู่ ลูกค้าโทรถามทุกชั่วโมงว่าของมาหรือยัง'
  },
  service: {
    id: 'service', label: 'ร้านบริการ / ซาลอน', short: 'บริการ', icon: 'scissors',
    shop: 'เดอะบาร์เบอร์', branch: 'สาขาทองหล่อ',
    accent: '#7C3AED', accentInk: '#5B21B6', accentSoft: '#F2ECFE',
    itemWord: 'บริการ', jobWord: 'นัดหมาย', staffWord: 'ช่าง',
    pitch: 'ช่างแต่ละคนมีคิวของตัวเอง ลูกค้าจองเองได้',
    pain: 'โทรจองตลอดเวลา ช่างว่างหรือไม่ว่างก็ไม่รู้'
  }
};

export const BIZ_LIST = Object.values(BIZ);
