/*
  Certificate list. To add one, copy a { ... } block, paste it anywhere and change the text.
  The gallery shows starred ones first, then by date, newest first, and the issuer buttons update themselves.

  code      short name, shown large
  title     subject of the certificate
  issuer    who issued it
  date      "2026-10-14", "2026-10" or "2024"
  until     optional, valid until, written the same way
  number    optional, certificate number
  verify    optional, page where anyone can check it
  image     optional, file in assets/certificates/ (about 1600 pixels wide, webp or jpg)
  star      optional, true for the ones to show first; the first of them gets the large frame

  Before adding a picture, cover ID numbers, birth dates, home addresses and phone numbers.
*/
window.CERTIFICATES = [
  { code: 'NSE 5', title: 'FortiSwitch 7.6 Administrator', issuer: 'Fortinet', date: '2026-11', star: true },
  { code: 'NSE 3', title: 'Certified in Cybersecurity', issuer: 'Fortinet', date: '2026-11-01', until: '2028-11-01', number: '5319975651SF', verify: 'https://training.fortinet.com/admin/tool/certificate/index.php?code=5319975651SF', image: 'fortinet-nse-3.webp' },
  { code: 'NSE 2', title: 'Certified in Cybersecurity', issuer: 'Fortinet', date: '2026-11-01', until: '2028-11-01', number: '5164540556SF', verify: 'https://training.fortinet.com/admin/tool/certificate/index.php?code=5164540556SF', image: 'fortinet-nse-2.webp' },
  { code: 'NSE 1', title: 'Certified in Cybersecurity', issuer: 'Fortinet', date: '2026-11-01', until: '2028-11-01', number: '0372915530SF', verify: 'https://training.fortinet.com/admin/tool/certificate/index.php?code=0372915530SF', image: 'fortinet-nse-1.webp' },
  { code: 'NSE 4', title: 'Certified in FortiOS', issuer: 'Fortinet', date: '2026-10-14', until: '2028-10-14', number: '1568091478SF', verify: 'https://training.fortinet.com/admin/tool/certificate/index.php?code=1568091478SF', image: 'fortinet-nse-4.webp', star: true },
  { code: 'RSE', title: 'Enterprise Product', issuer: 'Ruijie Networks', date: '2024' },
  { code: 'RCNA', title: 'Routing and Switching', issuer: 'Ruijie Networks', date: '2023' },
  { code: 'RCNA', title: 'WLAN', issuer: 'Ruijie Networks', date: '2023' },
  { code: 'BNSP', title: 'Network Administrator', issuer: 'BNSP', date: '2020' },
  { code: 'BNSP', title: 'Network Technician', issuer: 'BNSP', date: '2019' }
];
