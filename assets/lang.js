/* English and Indonesian. The page is written in English. When Indonesian is chosen, every text on screen is looked up here.
   To change a translation, edit the right side. A text that is not listed stays in English. */
(function () {
  'use strict';
  const D = {
    // Vendors page
    'Choose a technology to see its vendors, or a vendor to see its technologies.': 'Pilih teknologi untuk melihat vendornya, atau vendor untuk melihat teknologinya.',
    'Technologies': 'Teknologi',
    'VPN, ZTNA and SASE': 'VPN, ZTNA, dan SASE',
    'SIEM and SOAR': 'SIEM dan SOAR',
    'Network access (NAC)': 'Akses jaringan (NAC)',
    'Privileged access (PAM)': 'Akses istimewa (PAM)',
    'Identity and access (IAM)': 'Identitas dan akses (IAM)',
    // Bar and home
    'Projects': 'Proyek', 'Experience': 'Pengalaman', 'Education': 'Pendidikan', 'Vendors': 'Vendor', 'Tools': 'Tools', 'Certificates': 'Sertifikat', 'Contact': 'Kontak',
    'Pause motion': 'Hentikan gerakan', 'Play motion': 'Jalankan gerakan', 'Command line': 'Terminal', 'Dark mode': 'Mode gelap', 'Light mode': 'Mode terang',
    'Block the pink traffic with your cursor': 'Blokir trafik pink dengan kursor Anda', 'Tap pink traffic to block it': 'Ketuk trafik pink untuk memblokirnya',
    'Senior network security engineer': 'Senior network security engineer',
    'I implement, manage and advise on network security for organizations that cannot afford downtime or a breach.': 'Saya menerapkan, mengelola, dan memberi konsultasi keamanan jaringan bagi organisasi yang harus selalu aman.',
    'My experience comes from large, demanding environments, including national banking and government. I can help you find the right solution, put it into production and keep it running.': 'Pengalaman saya berasal dari lingkungan besar, termasuk perbankan nasional dan pemerintahan. Saya bantu Anda memilih solusi, menerapkannya, dan menjaganya tetap berjalan.',
    'Portrait of Sectio in a dark suit and tie': 'Foto Sectio dengan jas gelap dan dasi', 'Sectio, home': 'Sectio, beranda', 'Sections': 'Bagian', 'Explore': 'Jelajahi',
    'Delivered client solutions': 'Solusi untuk klien', 'Roles and responsibilities': 'Peran dan tanggung jawab', 'Degrees and coursework': 'Gelar dan mata kuliah', '35 names, by technology': '35 nama, per teknologi',
    'For every step of the work': 'Untuk tiap langkah kerja', 'Professional credentials': 'Sertifikasi profesional', 'Discuss a role or project': 'Diskusi posisi atau proyek', 'Interactive security challenges': 'Tantangan keamanan interaktif',
    // Projects
    'Network and security projects across banking, government, healthcare and education.': 'Proyek jaringan dan keamanan di perbankan, pemerintahan, kesehatan, dan pendidikan.',
    'Search projects': 'Cari proyek', 'Filter': 'Filter', 'All': 'Semua', 'Sector': 'Sektor', 'Type of work': 'Jenis pekerjaan', 'Filter by sector': 'Filter menurut sektor', 'Filter by solution': 'Filter menurut solusi',
    'Client names are left out for confidentiality.': 'Nama klien tidak ditampilkan demi kerahasiaan.', 'No project matches. Try another word or choose All.': 'Tidak ada proyek yang cocok. Coba kata lain atau pilih Semua.',
    'Government': 'Pemerintah', 'Banking': 'Perbankan', 'Healthcare': 'Kesehatan', 'Securities': 'Sekuritas', 'State-owned': 'BUMN', 'Aviation': 'Penerbangan',
    'Implementation': 'Implementasi', 'Migration': 'Migrasi', 'Managed service': 'Managed service', 'In progress': 'Berjalan', 'Internship': 'Magang',
    'DDoS protection': 'Proteksi DDoS', 'Load balancing': 'Load balancing', 'Air navigation': 'Navigasi udara', 'Switching': 'Switching', 'Wireless': 'Wireless',
    'About': 'Tentang', 'My work': 'Pekerjaan saya', 'Solution': 'Solusi', 'Technology': 'Teknologi', 'Period': 'Periode', 'Result': 'Hasil', 'Case study': 'Studi kasus', 'Steps of this project': 'Tahapan proyek ini',
    'Managed security for a bank DMZ': 'Managed security untuk DMZ bank',
    'I worked in the network security team of a national bank, running its internet-facing zone around the clock. Beyond daily operations, I made access cleaner, stricter and easier to control.': 'Saya bertugas di tim network security sebuah bank nasional dan menjaga zona yang menghadap internet selama 24 jam. Selain operasional harian, saya membuat aksesnya lebih rapi, lebih ketat, dan lebih mudah dikendalikan.',
    'Daily operations': 'Operasional harian', 'Monitoring and incident response around the clock, with IPS signature tuning and root cause analysis. The scope covered firewall, WAF, IPS, DDoS protection, load balancing, CDN and VPN.': 'Pemantauan dan respons insiden selama 24 jam, ditambah tuning signature IPS dan analisis akar masalah. Cakupannya firewall, WAF, IPS, proteksi DDoS, load balancing, CDN, dan VPN.',
    'Rule standard': 'Standar rule', 'I cleaned up the firewall rules and set one standard for writing them, so every rule is easy to read and review.': 'Saya merapikan rule firewall dan menetapkan satu standar penulisan, sehingga setiap rule mudah dibaca dan ditinjau.',
    'Request process': 'Alur permintaan', 'I defined how an access request is received and turned into a rule, so every request follows the same path.': 'Saya menetapkan cara permintaan akses diterima dan dijadikan rule, sehingga semua permintaan melewati alur yang sama.',
    'Isolated access': 'Isolasi akses', 'I isolated internal access according to how an application is published, through the CDN or not.': 'Saya mengisolasi akses internal berdasarkan cara aplikasi dipublikasikan, lewat CDN atau tidak.',
    'Stricter VPN': 'VPN lebih ketat', 'I tidied up VPN access so that people reach only what their work needs.': 'Saya merapikan akses VPN supaya setiap orang hanya bisa menjangkau yang dibutuhkan pekerjaannya.',
    'Internet-facing apps': 'Aplikasi publik', 'I set a security standard for every application that faces the internet.': 'Saya menetapkan standar keamanan untuk aplikasi yang menghadap internet.',
    'Cleaner rules, VPN access without excess rights, and one standard for access requests and internet-facing applications.': 'Rule lebih rapi, akses VPN tidak berlebihan, dan ada satu standar untuk permintaan akses maupun aplikasi yang menghadap internet.',
    'WAF replacement, from F5 to Imperva': 'Penggantian WAF dari F5 ke Imperva',
    'A state financial institution moved its web application protection to a new platform. The main challenge was that the two platforms work differently.': 'Sebuah lembaga keuangan negara memindahkan perlindungan aplikasi webnya ke platform baru. Tantangan utamanya, kedua platform bekerja dengan cara yang berbeda.',
    'Proof of concept': 'Proof of concept', 'Imperva was recommended as a leading WAF, then tested in a proof of concept. It gave this client the stricter and more precise protection it was looking for.': 'Imperva direkomendasikan sebagai salah satu WAF terdepan, lalu diuji lewat proof of concept. Hasilnya, perlindungannya lebih ketat dan lebih tepat untuk kebutuhan klien ini.',
    'The hard part': 'Bagian tersulit', 'F5 combined the WAF with load balancing and custom iRules. Imperva does not balance traffic and has no equivalent for iRules, so that logic could not simply be copied.': 'Di F5, WAF menyatu dengan load balancing dan iRules buatan sendiri. Imperva tidak membagi trafik dan tidak punya padanan iRules, jadi logika itu tidak bisa langsung disalin.',
    'Policy migration': 'Migrasi policy', 'The existing WAF policies were migrated. On-premises applications are protected by a gateway, and the others by the cloud service.': 'Policy WAF yang sudah ada dimigrasikan. Aplikasi on-premises dilindungi gateway, sedangkan aplikasi lainnya lewat layanan cloud.',
    'Final switch': 'Peralihan akhir', 'The switches that serve the WAF were replaced, and the old platform was removed from service.': 'Switch untuk WAF ikut diganti, lalu platform lama dilepas.',
    'The migration went smoothly. The existing policies run on the new platform, and attacks are detected accurately.': 'Migrasi berjalan lancar. Policy yang sudah ada berjalan di platform baru, dan serangan terdeteksi dengan akurat.',
    'Advanced WAF implementation': 'Implementasi Advanced WAF',
    'Protection for the web applications of a government institution. Internal and public applications run on separate instances, and every domain has its own WAF profile.': 'Perlindungan aplikasi web sebuah lembaga pemerintah. Aplikasi internal dan publik berjalan terpisah, dan setiap domain punya profil WAF sendiri.',
    'Set up WAF, bot, DoS and IP reputation protection': 'Menyiapkan proteksi WAF, bot, DoS, dan reputasi IP', 'Move each profile from learning to blocking in stages': 'Memindahkan tiap profil dari learning ke blocking secara bertahap', 'Test synchronization and failover': 'Menguji sinkronisasi dan failover',
    'Firewall replacement in two data centers': 'Penggantian firewall di dua data center', 'Trial firewalls that were running in production were replaced with the permanent units at both sites of a securities company.': 'Firewall uji coba yang dipakai di produksi diganti dengan unit permanen di kedua lokasi sebuah perusahaan sekuritas.',
    'Write the work procedure': 'Menyusun prosedur kerja', 'Stage the new units with restored configuration and new firmware': 'Menyiapkan unit baru dengan konfigurasi yang dipulihkan dan firmware baru', 'Move the cabling, then upgrade the operating system': 'Memindahkan kabel, lalu upgrade sistem operasi',
    'Perimeter firewalls for a hospital group': 'Firewall perimeter untuk grup rumah sakit', 'A controlled internet edge for the branches and offices of a hospital group. In the data center, the firewall changed from transparent mode to a full perimeter role.': 'Gerbang internet yang terkendali untuk cabang dan kantor sebuah grup rumah sakit. Di data center, firewall diubah dari mode transparent menjadi perimeter penuh.',
    'Prepare the action plan and design': 'Menyiapkan action plan dan desain', 'Configure NAT and IPsec across two internet providers': 'Mengonfigurasi NAT dan IPsec dengan dua penyedia internet', 'Free a 10G port for the link between two buildings': 'Mengosongkan port 10G untuk link antargedung',
    'Separate data center and campus firewalls': 'Pemisahan firewall data center dan kampus', 'A university is splitting one firewall role into two: new equipment for the data center, and the current firewall for the campus.': 'Sebuah universitas membagi peran firewall menjadi dua: perangkat baru untuk data center, dan firewall yang ada untuk kampus.',
    'Prepare a temporary firewall with new software, licenses and migrated configuration': 'Menyiapkan firewall sementara dengan software baru, lisensi, dan konfigurasi hasil migrasi', 'Configure it to match the final design': 'Mengonfigurasinya sesuai desain akhir',
    'Firewall, switching and wireless installation': 'Instalasi firewall, switching, dan wireless', 'One firewall serves as the gateway for a small data center and the office network of a ministry.': 'Satu firewall menjadi gateway untuk data center kecil dan jaringan kantor sebuah kementerian.',
    'Install the gateway firewall': 'Memasang firewall gateway', 'Install switches, access points and the wireless controller': 'Memasang switch, access point, dan wireless controller',
    'Hospital network implementation': 'Implementasi jaringan rumah sakit', 'Wired and wireless network for a public hospital, with access points managed from one place.': 'Jaringan kabel dan wireless untuk rumah sakit umum, dengan access point yang dikelola dari satu tempat.',
    'Implement routers, switches and access points': 'Mengimplementasikan router, switch, dan access point', 'Set up the wireless controller': 'Menyiapkan wireless controller',
    'Wireless implementation and management': 'Implementasi dan pengelolaan wireless', 'Wireless network for a state-owned industrial group.': 'Jaringan wireless untuk grup industri BUMN.', 'Implement the access points': 'Mengimplementasikan access point', 'Manage them centrally through the controller': 'Mengelolanya secara terpusat lewat controller',
    'Radio testing and navigation calibration': 'Pengetesan radio dan kalibrasi navigasi', 'Hands-on work with the engineering team on flight communication and navigation equipment.': 'Praktik langsung bersama tim teknik pada peralatan komunikasi dan navigasi penerbangan.', 'Test communication radios': 'Mengetes radio komunikasi', 'Help calibrate navigation equipment': 'Membantu kalibrasi alat navigasi',
    'Annual radar maintenance': 'Perawatan tahunan radar', 'Yearly maintenance of an air traffic radar, done together with the engineering team.': 'Perawatan tahunan radar lalu lintas udara bersama tim teknik.', 'Help replace the radar oil': 'Membantu penggantian oli radar',
    'Head office network overhaul': 'Pembenahan jaringan kantor pusat', 'A tidier office network that is easier to manage.': 'Jaringan kantor yang lebih rapi dan mudah dikelola.', 'Rearrange cabling and access points': 'Menata ulang kabel dan access point', 'Reconfigure switches and routers': 'Mengonfigurasi ulang switch dan router', 'Standardize the IP addresses of employees': 'Menstandarkan alamat IP pegawai',
    // Experience
    'More than three years in networking and security, from daily operations to full project delivery.': 'Lebih dari tiga tahun di jaringan dan keamanan, dari operasional harian sampai proyek penuh.',
    'Jobs, newest first': 'Pekerjaan, dari yang terbaru', 'Role': 'Posisi', 'Company': 'Perusahaan', 'Clients': 'Klien',
    'Deliver security projects end to end, from assessment to migration, user testing and deployment': 'Mengerjakan proyek keamanan dari awal sampai akhir: asesmen, migrasi, pengujian pengguna, dan penerapan',
    'Implement firewall, WAF, CDN, EDR, DLP and DDoS protection': 'Mengimplementasikan firewall, WAF, CDN, EDR, DLP, dan proteksi DDoS', 'Carry out corrective and preventive maintenance': 'Melakukan corrective dan preventive maintenance',
    'Present technical documentation, reports and project updates to customers': 'Mempresentasikan dokumentasi teknis, laporan, dan perkembangan proyek kepada klien', 'Enterprise customers': 'Klien enterprise',
    'Ran managed network security with 24/7 monitoring and incident response': 'Menjalankan managed network security dengan pemantauan dan respons insiden 24/7', 'Operated firewalls, IPS, DDoS protection, WAF and CDN across DMZ and internal networks': 'Mengoperasikan firewall, IPS, proteksi DDoS, WAF, dan CDN di jaringan DMZ dan internal',
    'Tuned firewall rules, IPS signatures and access policies': 'Melakukan tuning rule firewall, signature IPS, dan kebijakan akses', 'Did root cause analysis and prepared incident and performance reports': 'Menganalisis akar masalah serta menyusun laporan insiden dan performa',
    'Deployed and maintained firewall, IPS, WAF and VPN, on site and remotely': 'Memasang dan merawat firewall, IPS, WAF, dan VPN, di lokasi maupun jarak jauh', 'Handled baselines, policies, backups, firmware upgrades and health checks': 'Menangani baseline, policy, backup, upgrade firmware, dan pengecekan kesehatan perangkat',
    'Troubleshot connectivity issues, traffic anomalies and misconfigured devices': 'Menyelesaikan gangguan koneksi, anomali trafik, dan salah konfigurasi', 'Government, banking, state-owned companies and enterprises': 'Pemerintah, perbankan, BUMN, dan enterprise',
    'Deployed routers, switches, wireless and basic firewalls': 'Memasang router, switch, wireless, dan firewall dasar', 'Solved LAN, WAN, routing, switching and VLAN problems': 'Menyelesaikan masalah LAN, WAN, routing, switching, dan VLAN', 'Documented each project for handover': 'Mendokumentasikan setiap proyek untuk serah terima', 'Multiple customer environments': 'Berbagai lingkungan klien',
    'Aviation Technician, internship': 'Teknisi penerbangan, magang', 'Helped maintain radar and air navigation systems': 'Membantu perawatan radar dan sistem navigasi udara', 'Monitored communication, navigation and surveillance systems in the control room': 'Memantau sistem komunikasi, navigasi, dan pengawasan di ruang kontrol', 'Radar and air navigation systems': 'Radar dan sistem navigasi udara',
    'Network Technician, internship': 'Teknisi jaringan, magang', 'National Civil Service Agency': 'Badan Kepegawaian Negara', 'Maintained the office LAN and cabling': 'Merawat LAN dan kabel kantor', 'Resolved connectivity issues for office users': 'Menyelesaikan gangguan koneksi pengguna kantor', 'MikroTik, UTP cabling': 'MikroTik, kabel UTP',
    // Education
    'Telecommunication engineering and computer systems.': 'Teknik telekomunikasi dan sistem komputer.', 'Bachelor’s in Computer Systems': 'S1 Sistem Komputer', 'Diploma in Telecommunication Engineering': 'D3 Teknik Telekomunikasi',
    'In progress. Relevant courses:': 'Sedang berjalan. Mata kuliah terkait:', 'Completed. Relevant courses:': 'Selesai. Mata kuliah terkait:', 'Three semesters. Relevant courses:': 'Tiga semester. Mata kuliah terkait:',
    'GPA 3.48 of 4.00': 'IPK 3,48 dari 4,00', 'GPA 3.93 of 4.00': 'IPK 3,93 dari 4,00',
    'Computer Networks': 'Jaringan Komputer', 'Cybersecurity Fundamentals': 'Dasar Keamanan Siber', 'Operating Systems': 'Sistem Operasi', 'Programming': 'Pemrograman', 'Data Structures': 'Struktur Data', 'Discrete Mathematics': 'Matematika Diskrit',
    'Telecommunication Networks': 'Jaringan Telekomunikasi', 'Digital Communication Systems': 'Sistem Komunikasi Digital', 'Signals and Systems': 'Sinyal dan Sistem', 'Antennas and Wave Propagation': 'Antena dan Propagasi', 'Digital Signal Processing': 'Pengolahan Sinyal Digital',
    'Student projects': 'Proyek kuliah', 'Devices I built while studying': 'Alat yang saya buat saat kuliah', 'Sign language interpreter': 'Penerjemah bahasa isyarat', 'for ordering food, 2023': 'untuk memesan makanan, 2023', 'Fire detector': 'Pendeteksi kebakaran', 'on Arduino, 2022': 'dengan Arduino, 2022',
    'Smart gate': 'Gerbang pintar', 'controlled by phone, 2022': 'dikendalikan lewat HP, 2022', 'Attendance device': 'Alat absensi', 'over GSM, 2022': 'lewat GSM, 2022', 'Plant watering': 'Penyiram tanaman', 'with IoT sensors, 2022': 'dengan sensor IoT, 2022',
    'Languages: Indonesian (native) and English (intermediate).': 'Bahasa: Indonesia (bahasa ibu) dan Inggris (menengah).',
    // Vendors
    'Security and network platforms I work with, by solution.': 'Platform keamanan dan jaringan yang saya pakai, menurut solusi.', '8 solutions, 15 vendors': '8 solusi, 15 vendor', 'Select a solution or a vendor to trace the connection.': 'Pilih solusi atau vendor untuk melihat hubungannya.', 'Show all': 'Tampilkan semua', 'Vendor': 'Vendor', 'Solutions': 'Solusi',
    'Firewall and VPN': 'Firewall dan VPN', 'Switching and wireless': 'Switching dan wireless', 'Web app firewall': 'Web app firewall', 'Intrusion prevention': 'Intrusion prevention', 'Endpoint and data': 'Endpoint dan data', 'Firewalls': 'Firewall', 'Firewalls, Panorama and GlobalProtect VPN': 'Firewall, Panorama, dan VPN GlobalProtect',
    'FortiGate, FortiSwitch, FortiAnalyzer and FortiAuthenticator': 'FortiGate, FortiSwitch, FortiAnalyzer, dan FortiAuthenticator', 'Security devices, routers and switches': 'Perangkat keamanan, router, dan switch', 'Switches and wireless': 'Switch dan wireless', 'Network devices': 'Perangkat jaringan',
    'BIG-IP load balancing and Advanced WAF': 'Load balancing BIG-IP dan Advanced WAF', 'WAF and Incapsula CDN': 'WAF dan CDN Incapsula', 'TippingPoint IPS and endpoint security': 'IPS TippingPoint dan keamanan endpoint', 'Endpoint detection and response': 'Endpoint detection and response', 'Data loss prevention': 'Pencegahan kebocoran data', 'Arbor DDoS protection': 'Proteksi DDoS Arbor',
    // Tools
    'What I use to monitor, troubleshoot, test, automate and document networks.': 'Yang saya pakai untuk memantau, troubleshoot, menguji, mengotomasi, dan mendokumentasikan jaringan.',
    'Manage and monitor': 'Kelola dan pantau',
    'Network management, infrastructure monitoring and security monitoring.': 'Pengelolaan jaringan, pemantauan infrastruktur, dan pemantauan keamanan.',
    'Analyze and troubleshoot': 'Analisis dan troubleshoot',
    'Packet analysis, network diagnostics and connectivity testing.': 'Analisis paket, diagnosis jaringan, dan uji konektivitas.',
    'Assess and test security': 'Uji keamanan',
    'Vulnerability assessment, penetration testing and security validation.': 'Pemeriksaan kerentanan, penetration testing, dan validasi keamanan.',
    'Configure and automate': 'Konfigurasi dan otomasi',
    'Network configuration, scripting, automation and infrastructure as code.': 'Konfigurasi jaringan, skrip, otomasi, dan infrastructure as code.',
    'Operate and access': 'Operasikan dan akses',
    'Remote access, operating systems, virtualization and cloud platforms.': 'Akses jarak jauh, sistem operasi, virtualisasi, dan platform cloud.',
    'Design and document': 'Desain dan dokumentasi',
    'Network architecture, topology diagrams and technical documentation.': 'Arsitektur jaringan, diagram topologi, dan dokumentasi teknis.',
    // Certificates
    'Choose one to see it up close.': 'Pilih satu untuk melihatnya dari dekat.', 'Issuer': 'Penerbit', 'Issued by': 'Diterbitkan oleh', 'Earned': 'Diperoleh', 'Valid until': 'Berlaku sampai', 'Certificate number': 'Nomor sertifikat', 'Previous certificate': 'Sertifikat sebelumnya', 'Next certificate': 'Sertifikat berikutnya',
    // Pages that move
    'Networks since vocational school, then telecommunication and computer systems.': 'Jaringan sejak SMK, lalu telekomunikasi dan sistem komputer.', 'From school to degree': 'Dari sekolah ke gelar',
    'Telecommunication networks, digital communication, signals, antennas and wave propagation. Devices I built while studying:': 'Jaringan telekomunikasi, komunikasi digital, sinyal, antena, dan propagasi gelombang. Alat yang saya buat saat kuliah:',
    'About two semesters, at the same time as Politeknik Negeri Jakarta. I then chose to finish the diploma there. Relevant courses:': 'Sekitar dua semester, bersamaan dengan Politeknik Negeri Jakarta. Setelah itu saya memilih menyelesaikan D3 di sana. Mata kuliah terkait:',
    'Computer and Network Engineering': 'Teknik Komputer dan Jaringan', '2017 to 2020, vocational high school': '2017 sampai 2020, sekolah kejuruan', 'Where networking started for me. In these years:': 'Awal saya mengenal jaringan. Selama masa ini:',
    'First internship': 'Magang pertama', 'National Civil Service Agency, 2019': 'Badan Kepegawaian Negara, 2019', 'Certificate, 2019': 'Sertifikat, 2019', 'Certificate, 2020': 'Sertifikat, 2020',
    'All pages': 'Semua halaman', 'Home': 'Beranda',
    'Discuss a similar project': 'Diskusikan proyek serupa', 'Related pages': 'Halaman terkait', 'Discuss a role': 'Diskusikan posisi',
    'Worked at': 'Dikerjakan di', 'Indonesian (native), English (intermediate)': 'Bahasa Indonesia (ibu), Inggris (menengah)', 'now': 'kini',
    'The tools I use at every step of the work, from design to testing.': 'Tools yang saya pakai di tiap langkah kerja, dari desain sampai pengujian.', 'Steps of the work': 'Langkah kerja', 'Design': 'Desain', 'Configure': 'Konfigurasi', 'Operate': 'Operasikan', 'Monitor': 'Pantau', 'Test': 'Uji', 'More certificates': 'Sertifikat lainnya', 'Tell me what it is about, and the first message is ready to send.': 'Sebutkan keperluannya, dan pesan pertamanya sudah siap dikirim.', 'What is it about?': 'Keperluannya apa?', 'A role': 'Lowongan', 'You are hiring': 'Anda mencari orang', 'A project': 'Proyek', 'You need it delivered': 'Anda butuh dikerjakan', 'Advice': 'Konsultasi', 'You want a second opinion': 'Anda ingin pendapat lain', 'Your message': 'Pesan Anda', 'Open the message in': 'Buka pesan ini di', 'Email app': 'Aplikasi email', 'Copy': 'Salin', 'Copied': 'Tersalin', 'No passwords, IP addresses or client data.': 'Tanpa password, alamat IP, atau data klien.', 'How to look at it': 'Cara melihatnya', 'By technology': 'Per teknologi', 'All vendors': 'Semua vendor', 'Next exercise': 'Latihan berikutnya', 'Reset progress': 'Hapus progres', 'Open in email': 'Buka di email', 'Copy address': 'Salin alamat', 'Address copied': 'Alamat tersalin', 'Copy message and open': 'Salin pesan dan buka', 'Message copied, paste it there': 'Pesan tersalin, tempel di sana', 'Selected, press Ctrl+C': 'Terpilih, tekan Ctrl+C', 'Greater Jakarta, Indonesia. My full CV is available on request. You can also see my': 'Jabodetabek, Indonesia. CV lengkap tersedia berdasarkan permintaan. Lihat juga', '. This site sets no cookies and runs no trackers.': '. Situs ini tidak memasang cookie dan tidak melacak.', 'One network, six exercises. Choose a device to go inside. Safe to break.': 'Satu jaringan, enam latihan. Pilih perangkat untuk masuk. Aman untuk dirusak.', 'Whole network': 'Seluruh jaringan', 'Data centers': 'Data center', 'Office': 'Kantor', 'You have solved the whole lab.': 'Anda menyelesaikan seluruh lab.', 'Talk it through with me': 'Bahas dengan saya',
    // Contact
    'For a role, a project or a second opinion on your network security.': 'Untuk posisi, proyek, atau pendapat kedua soal keamanan jaringan Anda.', 'Copy email address': 'Salin alamat email', 'Email address copied': 'Alamat email tersalin', 'Address selected, press Ctrl+C': 'Alamat terpilih, tekan Ctrl+C', 'My full CV is available on request.': 'CV lengkap tersedia berdasarkan permintaan.', 'This site sets no cookies, runs no trackers and loads nothing from other servers.': 'Situs ini tidak memasang cookie, tidak melacak, dan tidak memuat apa pun dari server lain.',
    // Lab
    'Six hands-on exercises with simulated traffic. Safe to break.': 'Enam latihan praktik dengan trafik simulasi. Aman untuk dirusak.', 'All exercises': 'Semua latihan', 'Exercises': 'Latihan', 'Two data centers': 'Dua data center', 'Attack the network': 'Serang jaringan', 'Fix the firewall': 'Perbaiki firewall', 'Be the web filter': 'Jadi filter web', 'Find the fault': 'Cari penyebabnya', 'Subnet sprint': 'Adu cepat subnet',
    'Break devices and see what still works': 'Matikan perangkat dan lihat apa yang tetap jalan', 'Send an attack and see which layer stops it': 'Kirim serangan dan lihat lapisan yang menahannya', 'Put the rules in the right order': 'Susun rule dengan urutan yang benar', 'Allow or block each web request': 'Izinkan atau blokir tiap request web', 'Run checks and name the cause': 'Jalankan pengecekan dan sebutkan penyebabnya', 'Six quick subnet questions': 'Enam soal subnet singkat',
    'Follow a service': 'Ikuti sebuah layanan', 'Break something': 'Coba rusak', 'Power off DC-1': 'Matikan DC-1', 'Restore DC-1': 'Nyalakan DC-1', 'Repair everything': 'Perbaiki semua', 'A simplified reference design. Each box stands for a redundant pair of devices.': 'Desain acuan yang disederhanakan. Setiap kotak mewakili sepasang perangkat redundan.',
    'Edge router': 'Router edge', 'DMZ firewall': 'Firewall DMZ', 'Load balancer': 'Load balancer', 'Web servers': 'Server web', 'SD-WAN hub': 'Hub SD-WAN', 'Partner firewall': 'Firewall mitra', 'Core switch': 'Core switch', 'Internal firewall': 'Firewall internal', 'App servers': 'Server aplikasi', 'Database': 'Database', 'Admin gateway': 'Gateway admin', 'Private line': 'Jalur privat', 'Internet tunnel': 'Tunnel internet',
    'Connects the data center to its internet providers and announces its public addresses.': 'Menghubungkan data center ke penyedia internet dan mengumumkan alamat publiknya.', 'Watches for floods and drops them before they fill the links behind it.': 'Memantau banjir trafik dan membuangnya sebelum memenuhi jalur di belakangnya.',
    'Decides what may enter the public zone, and what the public zone may ask of the inside. It is often a different vendor from the internal firewall, so one flaw does not open both.': 'Menentukan apa yang boleh masuk ke zona publik, dan apa yang boleh diminta zona publik ke dalam. Vendornya sering dibedakan dari firewall internal, supaya satu celah tidak membuka keduanya.',
    'Sits inline and blocks traffic that matches known exploits, even on allowed ports.': 'Dipasang di jalur trafik dan memblokir yang cocok dengan eksploit yang dikenal, bahkan di port yang diizinkan.', 'Offers one address to visitors and shares the work between healthy servers.': 'Memberi satu alamat ke pengunjung dan membagi beban ke server yang sehat.', 'Reads every web request and stops attacks such as SQL injection before they reach the server.': 'Membaca setiap request web dan menghentikan serangan seperti SQL injection sebelum sampai ke server.',
    'The only servers visitors reach. They hold no customer data and must ask the inside for it.': 'Satu-satunya server yang dijangkau pengunjung. Server ini tidak menyimpan data nasabah dan harus memintanya ke dalam.', 'Ends the encrypted tunnels from every branch and picks the best line for each application.': 'Ujung tunnel terenkripsi dari semua cabang, sekaligus memilih jalur terbaik untuk tiap aplikasi.', 'Gives partners their own entrance, so a problem on their side stays out of the rest of the network.': 'Memberi mitra pintu masuk sendiri, supaya masalah di sisi mereka tidak menyebar ke jaringan lain.',
    'The crossroads between the zones. Fast, simple and always in pairs.': 'Persimpangan antarzona. Cepat, sederhana, dan selalu berpasangan.', 'Separates users, applications and databases, so one infected machine cannot reach everything.': 'Memisahkan pengguna, aplikasi, dan database, supaya satu mesin yang terinfeksi tidak bisa menjangkau semuanya.', 'Run the business logic. Reachable only from approved zones.': 'Menjalankan logika bisnis. Hanya bisa dijangkau dari zona yang disetujui.', 'Holds the data. Only the app servers may talk to it, and it is copied to the other data center.': 'Menyimpan data. Hanya server aplikasi yang boleh mengaksesnya, dan datanya disalin ke data center lain.',
    'Administrators work through this privileged access gateway. It checks who they are and records the session.': 'Administrator bekerja lewat gateway akses istimewa ini. Identitasnya diperiksa dan sesinya direkam.', 'Answers visitors from a nearby location and absorbs attacks before they reach the data center.': 'Melayani pengunjung dari lokasi terdekat dan meredam serangan sebelum sampai ke data center.', 'A second provider. DNS moves visitors here when the first one fails.': 'Penyedia kedua. DNS memindahkan pengunjung ke sini saat yang pertama gagal.', 'The main link between branches and data centers.': 'Jalur utama antara cabang dan data center.', 'An encrypted backup over the internet. SD-WAN moves branches here when the private line fails.': 'Cadangan terenkripsi lewat internet. SD-WAN memindahkan cabang ke sini saat jalur privat gagal.',
    'Customer': 'Nasabah', 'Branch': 'Cabang', 'Partner': 'Mitra', 'Administrator': 'Administrator', 'Customer app': 'Aplikasi nasabah', 'Branch teller': 'Teller cabang', 'Partner transfer': 'Transfer mitra', 'Administrator login': 'Login administrator',
    'A customer passes the CDN and every layer of the DMZ. The web server then goes back through the DMZ firewall to reach the application and its data.': 'Nasabah melewati CDN dan semua lapisan DMZ. Server web lalu kembali melewati firewall DMZ untuk menjangkau aplikasi dan datanya.', 'The branch is already trusted, so it skips the DMZ. It enters through the SD-WAN hub and still has to pass the internal firewall.': 'Cabang sudah dipercaya, jadi tidak lewat DMZ. Trafiknya masuk lewat hub SD-WAN dan tetap harus melewati firewall internal.', 'A partner uses a separate entrance with its own firewall, and reaches only the service it was given.': 'Mitra memakai pintu masuk terpisah dengan firewall sendiri, dan hanya menjangkau layanan yang diberikan.', 'After VPN and a second login factor, an administrator lands on the admin gateway and never directly on a server.': 'Setelah VPN dan faktor login kedua, administrator masuk ke gateway admin, tidak pernah langsung ke server.',
    'Down': 'Mati', 'Online, without CDN': 'Online, tanpa CDN', 'No power': 'Tanpa daya', 'Active': 'Aktif', 'Standby': 'Siaga', 'Bring it back': 'Nyalakan lagi', 'Take it offline': 'Matikan', 'Select any device on the map to learn what it does or take it offline.': 'Pilih perangkat di peta untuk tahu fungsinya atau mematikannya.', 'Challenge: no single failure stops the customer app. Find two that do.': 'Tantangan: tidak ada satu kegagalan pun yang menghentikan aplikasi nasabah. Temukan dua yang bisa.',
    'Choose traffic to send': 'Pilih trafik untuk dikirim', 'Customer visit': 'Kunjungan nasabah', 'SYN flood': 'SYN flood', 'Port scan': 'Port scan', 'Known exploit': 'Eksploit dikenal', 'SQL injection': 'SQL injection', 'Server failure': 'Server mati', 'Send something through': 'Kirim sesuatu',
    'Pink traffic is hostile, yellow and white are normal visitors. Each layer catches what the one before it cannot see. Simplified design, not any client’s network.': 'Trafik pink adalah serangan, kuning dan putih pengunjung biasa. Tiap lapisan menangkap yang tidak terlihat lapisan sebelumnya. Desain disederhanakan, bukan jaringan klien mana pun.',
    'Delivered to server A': 'Sampai di server A', 'A normal request passes every check and reaches the application. Keeping this path fast and open matters as much as blocking the bad ones.': 'Request normal lolos semua pemeriksaan dan sampai ke aplikasi. Menjaga jalur ini tetap cepat sama pentingnya dengan memblokir yang jahat.',
    'Stopped at DDoS protection': 'Berhenti di proteksi DDoS', 'Thousands of half-open connections try to exhaust the network. Traffic scrubbing drops the flood while real visitors keep connecting. I have operated NETSCOUT Arbor for this.': 'Ribuan koneksi setengah terbuka mencoba menghabiskan sumber daya jaringan. Scrubbing membuang banjir trafik, sementara pengunjung asli tetap terhubung. Saya pernah mengoperasikan NETSCOUT Arbor untuk ini.',
    'Stopped at the firewall': 'Berhenti di firewall', 'Someone probes for open services. Only published ports are allowed, so the probe is denied and logged. I work with Palo Alto, Fortinet and Check Point here.': 'Seseorang mencari layanan yang terbuka. Hanya port yang dipublikasikan yang diizinkan, jadi percobaan itu ditolak dan dicatat. Di sini saya memakai Palo Alto, Fortinet, dan Check Point.',
    'Stopped at the IPS': 'Berhenti di IPS', 'The port is allowed, but the payload matches a known vulnerability. An IPS signature blocks it, which buys time until the server is patched. I have run TippingPoint and Trellix.': 'Port-nya diizinkan, tapi isinya cocok dengan kerentanan yang dikenal. Signature IPS memblokirnya sambil menunggu server di-patch. Saya pernah mengelola TippingPoint dan Trellix.',
    'Stopped at the web app firewall': 'Berhenti di web app firewall', 'It looks like a normal form submission until the WAF reads the field and finds a database command inside. I implement and tune F5 Advanced WAF and Imperva.': 'Terlihat seperti pengisian formulir biasa, sampai WAF membaca isinya dan menemukan perintah database. Saya mengimplementasikan dan men-tuning F5 Advanced WAF dan Imperva.',
    'Rerouted to server B': 'Dialihkan ke server B', 'Server A stops answering its health check, so the load balancer sends visitors to server B instead. I work with F5 BIG-IP for this.': 'Server A tidak lagi menjawab health check, jadi load balancer mengirim pengunjung ke server B. Saya memakai F5 BIG-IP untuk ini.',
    'The rulebase': 'Daftar rule', 'A firewall reads from the top and stops at the first rule that matches. This one is in the wrong order, and someone left a temporary rule on. Move rules or switch them off until all six connections behave.': 'Firewall membaca dari atas dan berhenti di rule pertama yang cocok. Urutan di sini salah, dan ada rule sementara yang lupa dimatikan. Pindahkan atau matikan rule sampai keenam koneksi benar.',
    'Start over': 'Ulangi', 'Show a solution': 'Lihat solusi', 'Turn off': 'Matikan', 'Turn on': 'Aktifkan', 'Allow': 'Izinkan', 'Deny': 'Tolak', 'Temporary allow all': 'Izinkan semua sementara', 'Publish the website': 'Publikasikan website', 'Deny everything else': 'Tolak selain itu', 'Block known bad addresses': 'Blokir alamat berbahaya', 'Admins manage the server': 'Admin mengelola server', 'Guest Wi-Fi to the internet': 'Wi-Fi tamu ke internet',
    'any': 'mana saja', 'web server': 'server web', 'bad addresses': 'alamat berbahaya', 'admin VPN': 'VPN admin', 'guest Wi-Fi': 'Wi-Fi tamu', 'any service': 'semua layanan', 'internet': 'internet',
    'Customer opens the website': 'Nasabah membuka website', 'Known bad address opens the website': 'Alamat berbahaya membuka website', 'Stranger tries SSH on the server': 'Orang asing mencoba SSH ke server', 'Admin connects over VPN with SSH': 'Admin masuk lewat VPN dengan SSH', 'Guest browses the internet': 'Tamu membuka internet', 'Guest tries SSH on the server': 'Tamu mencoba SSH ke server',
    'All correct, but the temporary rule is still on. It sits below the deny rule, so it never matches today. One careless move would open everything, so switch it off.': 'Semua benar, tapi rule sementara masih aktif. Posisinya di bawah rule tolak, jadi sekarang tidak pernah cocok. Satu pemindahan ceroboh bisa membuka semuanya, jadi matikan saja.', 'Solved. Specific blocks come first, then the exact access people need, then a final deny. This is the kind of cleanup a real rulebase needs too.': 'Selesai. Blokir spesifik di atas, lalu akses yang memang dibutuhkan, lalu tolak di akhir. Daftar rule sungguhan juga butuh perapian seperti ini.',
    'Block': 'Blokir', 'Allow or block?': 'Izinkan atau blokir?', 'Stop the attacks, but let real visitors through. Blocking a customer is a mistake too.': 'Hentikan serangan, tapi loloskan pengunjung asli. Memblokir pelanggan juga sebuah kesalahan.', 'See the result': 'Lihat hasil', 'Next request': 'Request berikutnya', 'Correct: block it': 'Benar: blokir', 'Correct: allow it': 'Benar: izinkan', 'Not quite: block it': 'Kurang tepat: harusnya blokir', 'Not quite: allow it': 'Kurang tepat: harusnya izinkan',
    'SQL injection. The quote closes the field early and adds a condition that is always true.': 'SQL injection. Tanda kutip menutup kolom lebih awal dan menambahkan kondisi yang selalu benar.', 'A real name with an apostrophe. A filter that blocks every quote locks out real customers.': 'Nama asli dengan apostrof. Filter yang memblokir semua tanda kutip akan menolak pelanggan sungguhan.', 'Cross-site scripting. If the site shows this text as it is, the code runs in other visitors’ browsers.': 'Cross-site scripting. Kalau situs menampilkan teks ini apa adanya, kodenya berjalan di browser pengunjung lain.', 'Path traversal. Each ../ climbs one folder up, out of the place where downloads live.': 'Path traversal. Setiap ../ naik satu folder, keluar dari tempat file unduhan.',
    'Ordinary English. "Select", "from" and "where" are also SQL words, which makes this a classic false positive.': 'Kalimat bahasa Inggris biasa. "Select", "from", dan "where" juga kata SQL, jadi ini contoh klasik false positive.', 'Command injection. The semicolon ends the expected command and starts another one.': 'Command injection. Titik koma mengakhiri perintah yang diharapkan dan memulai perintah lain.', 'A script pretending to be a document. The last extension is the one the server may run.': 'Skrip yang menyamar sebagai dokumen. Ekstensi terakhir adalah yang mungkin dijalankan server.', 'A clumsy but harmless search. Symbols alone do not make an attack.': 'Pencarian yang berantakan tapi tidak berbahaya. Simbol saja bukan berarti serangan.', 'Brute force. Each request looks normal alone, and the rate gives it away.': 'Brute force. Satu per satu terlihat normal, jumlahnya yang membongkarnya.', 'The load balancer checking its servers. Block it and healthy servers are marked as down.': 'Load balancer sedang memeriksa servernya. Kalau diblokir, server yang sehat akan dianggap mati.',
    'requests judged correctly': 'request dinilai dengan benar', 'Play again': 'Main lagi', 'A perfect policy': 'Policy sempurna', 'Every policy needs tuning': 'Setiap policy perlu tuning', 'New WAF policies usually start in monitoring mode. The team studies what would have been blocked, removes the false positives, and only then turns blocking on.': 'Policy WAF baru biasanya dimulai dari mode pemantauan. Tim mempelajari apa yang akan terblokir, menghapus false positive, baru mengaktifkan blocking.',
    'The report': 'Laporan', 'Run checks': 'Jalankan pengecekan', 'Evidence': 'Bukti', 'Check results': 'Hasil pengecekan', 'What is the cause?': 'Apa penyebabnya?', 'Ping the gateway': 'Ping gateway', 'Look up the name': 'Cari nama domain', 'Test port 443': 'Tes port 443', 'Read the firewall log': 'Baca log firewall', 'Check the server pool': 'Cek pool server', 'Request the page': 'Minta halaman', 'Read the WAF log': 'Baca log WAF',
    'Results appear here.': 'Hasil muncul di sini.', 'No checks used yet': 'Belum ada pengecekan', 'The evidence does not support that. Run another check.': 'Buktinya tidak mendukung itu. Jalankan pengecekan lain.', 'Next case': 'Kasus berikutnya', 'Good engineers work from the user outward and change one thing at a time.': 'Engineer yang baik memeriksa dari sisi pengguna ke luar dan mengubah satu hal dalam satu waktu.',
    'Wrong VLAN on the user’s port': 'VLAN salah di port pengguna', 'One user cannot open the app after moving to another desk.': 'Satu pengguna tidak bisa membuka aplikasi setelah pindah meja.', 'The user could not even reach the gateway, so nothing beyond it mattered. The new desk port was in another VLAN.': 'Pengguna bahkan tidak bisa menjangkau gateway, jadi yang lebih jauh tidak relevan. Port di meja baru ada di VLAN lain.',
    'Outdated DNS record': 'Record DNS usang', 'The app moved to a new address last night. Some users cannot open it this morning.': 'Aplikasi pindah ke alamat baru tadi malam. Pagi ini sebagian pengguna tidak bisa membukanya.', 'The new address 203.0.113.10 answered, but the name still pointed to 203.0.113.99.': 'Alamat baru 203.0.113.10 menjawab, tapi namanya masih mengarah ke 203.0.113.99.',
    'Missing firewall rule': 'Rule firewall belum ada', 'A new office cannot open the app. Other offices can.': 'Kantor baru tidak bisa membuka aplikasi. Kantor lain bisa.', 'The log showed the traffic arriving and falling through to the last rule. The new office was never added to the allow rule.': 'Log menunjukkan trafik datang dan jatuh ke rule terakhir. Kantor baru belum pernah ditambahkan ke rule izin.',
    'No healthy servers in the pool': 'Tidak ada server sehat di pool', 'Everyone sees an error page since the last application update.': 'Semua orang melihat halaman error sejak pembaruan aplikasi terakhir.', 'The network was fine. Both servers failed their health check after the update, so the load balancer had nowhere to send visitors.': 'Jaringannya baik-baik saja. Kedua server gagal health check setelah pembaruan, jadi load balancer tidak punya tujuan.',
    'Expired certificate': 'Sertifikat kedaluwarsa', 'Browsers warn everyone about the site since midnight.': 'Sejak tengah malam browser memberi peringatan ke semua orang.', 'Every network check passed and only the secure connection failed. A renewal reminder prevents this one.': 'Semua pengecekan jaringan lolos, hanya koneksi amannya yang gagal. Pengingat perpanjangan bisa mencegah ini.',
    'WAF false positive': 'False positive WAF', 'The site opens, but one customer gets an error when sending a form.': 'Situs bisa dibuka, tapi satu pelanggan mendapat error saat mengirim formulir.', 'The customer wrote "select from the list", which looked like SQL. The fix is an exception for that signature on that field, not turning the WAF off.': 'Pelanggan menulis "select from the list" yang mirip SQL. Solusinya pengecualian signature itu di kolom tersebut, bukan mematikan WAF.',
    'Correct': 'Benar', 'Next question': 'Soal berikutnya', 'How to work it out': 'Cara menghitungnya', 'Subtract the prefix from 32 to get the host bits. Two to that power is the block size, and networks start at multiples of it.': 'Kurangi 32 dengan prefix untuk mendapat bit host. Dua pangkat angka itu adalah ukuran blok, dan network dimulai di kelipatannya.', 'correct answers': 'jawaban benar', 'Why it matters': 'Kenapa ini penting', 'Every firewall rule, route and VLAN depends on getting these boundaries right. One wrong prefix can open far more than intended.': 'Setiap rule firewall, route, dan VLAN bergantung pada batas ini. Satu prefix yang salah bisa membuka jauh lebih banyak dari yang dimaksud.',
    'Close': 'Tutup'
  };
  const FULL = { January: 'Januari', February: 'Februari', March: 'Maret', May: 'Mei', June: 'Juni', July: 'Juli', August: 'Agustus', October: 'Oktober', December: 'Desember' };
  const MONTH = { May: 'Mei', Aug: 'Agu', Oct: 'Okt', Dec: 'Des' };
  const many = (s, sep) => s.split(', ').map(t).join(sep || ', ');
  // Texts that contain numbers or names.
  const R = [
    [/^(\d{4}) to (\d{4}|present), (GPA ([\d.]+) of ([\d.]+)|in progress|(\d+) projects)$/, (m) => `${m[1]} sampai ${m[2] === 'present' ? 'sekarang' : m[2]}, ${m[4] ? `IPK ${m[4].replace('.', ',')} dari ${m[5].replace('.', ',')}` : m[6] ? m[6] + ' proyek' : 'sedang berjalan'}`],
    [/^(\d+) sectors?$/, (m) => `${m[1]} sektor`],
    [/^(\d+) certificates?$/, (m) => `${m[1]} sertifikat`],
    [/^(\d+) vendors?$/, (m) => `${m[1]} vendor`],
    [/^1 project$/, () => '1 proyek'],
    [/^(January|February|March|April|May|June|July|August|September|October|November|December)( \d+,)? (\d{4})$/, (m) => `${m[2] ? m[2].slice(1, -1) + ' ' : ''}${FULL[m[1]] || m[1]} ${m[3]}`],
    [/^Verify with (.+)$/, (m) => 'Verifikasi di ' + m[1]],
    [/^(.+) certificate from (.+)$/, (m) => `Sertifikat ${m[1]} dari ${m[2]}`],
    [/^(\d+) of (\d+) completed$/, (m) => `${m[1]} dari ${m[2]} selesai`],
    [/^(\d+) projects$/, (m) => `${m[1]} proyek`],
    [/^(\d+) of (\d+) projects$/, (m) => `${m[1]} dari ${m[2]} proyek`],
    [/^Show all (\d+) projects$/, (m) => `Tampilkan semua ${m[1]} proyek`],
    [/^Filter: (.+)$/, (m) => 'Filter: ' + many(m[1])],
    [/^Threats you blocked: (\d+)$/, (m) => `Serangan yang Anda blokir: ${m[1]}`],
    [/^(?:(.+), )?((?:[A-Z][a-z]{2} )?(?:\d{4} )?to (?:present|(?:[A-Z][a-z]{2} )?\d{4}))$/, (m) => (m[1] ? t(m[1]) + ', ' : '') + m[2].replace('to present', 'sampai sekarang').replace(' to ', ' sampai ').replace(/May|Aug|Oct|Dec/g, (x) => MONTH[x])],
    [/^(.+), completed$/, (m) => t(m[1]) + ', selesai'],
    [/^On backup, (DC-\d)$/, (m) => 'Cadangan, ' + m[1]],
    [/^(.+), offline$/, (m) => t(m[1]) + ', mati'],
    [/^(.+), step (\d+)$/, (m) => t(m[1]) + ', langkah ' + m[2]],
    [/^(.+), (DC-[12])$/, (m) => t(m[1]) + ', ' + m[2]],
    [/^You found a weak pair: (.+) and (.+)\. This is why.*$/, (m) => `Anda menemukan pasangan lemah: ${t(m[1])} dan ${t(m[2])}. Karena itu kedua lokasi tidak boleh punya penyebab kegagalan yang sama, misalnya perubahan yang sama di malam yang sama.`],
    [/^(\d+) services? (?:is|are) down with (\d+) devices? offline.*$/, (m) => `${m[1]} layanan mati dengan ${m[2]} perangkat dimatikan. Bisakah Anda menghentikan aplikasi nasabah hanya dengan dua?`],
    [/^(\d+) devices? offline and every service still works(.*)$/, (m) => `${m[1]} perangkat mati dan semua layanan tetap jalan${m[2].length > 1 ? ', karena DC-2 mengambil alih.' : '.'}`],
    [/^Request (\d+) of (\d+)$/, (m) => `Request ${m[1]} dari ${m[2]}`],
    [/^Question (\d+) of (\d+)$/, (m) => `Soal ${m[1]} dari ${m[2]}`],
    [/^(\d+) of (\d+)$/, (m) => `${m[1]} dari ${m[2]}`],
    [/^(\d+) of (\d+) connections correct$/, (m) => `${m[1]} dari ${m[2]} koneksi benar`],
    [/^(\d+) checks? used$/, (m) => `${m[1]} pengecekan dipakai`],
    [/^Solved with (\d+) checks?\.$/, (m) => `Selesai dengan ${m[1]} pengecekan.`],
    [/^From (.+) to (.+), ([^,:]+):$/, (m) => `Dari ${t(m[1])} ke ${t(m[2])}, ${t(m[3])}:`],
    [/^(Allowed|Denied) (?:by rule (\d+)|because no rule matched)(?:\. Should be (allowed|denied))?$/, (m) => (m[1] === 'Allowed' ? 'Diizinkan ' : 'Ditolak ') + (m[2] ? 'oleh rule ' + m[2] : 'karena tidak ada rule yang cocok') + (m[3] ? '. Seharusnya ' + (m[3] === 'allowed' ? 'diizinkan' : 'ditolak') : '')],
    [/^Look at which rule is catching “(.+)”\.$/, (m) => `Perhatikan rule mana yang menangkap “${t(m[1])}”.`],
    [/^(Move up|Move down|Switch off|Switch on): (.+)$/, (m) => ({ 'Move up': 'Naikkan', 'Move down': 'Turunkan', 'Switch off': 'Matikan', 'Switch on': 'Aktifkan' })[m[1]] + ': ' + t(m[2])],
    [/^The answer is (.+)$/, (m) => `Jawabannya ${m[1]}`],
    [/^Which network does (.+) belong to\?$/, (m) => `${m[1]} termasuk network yang mana?`],
    [/^What is the broadcast address for (.+)\?$/, (m) => `Apa alamat broadcast untuk ${m[1]}?`],
    [/^How many hosts can a (.+) network hold\?$/, (m) => `Berapa host yang muat di network ${m[1]}?`],
    [/^A (\/\d+) has blocks of (\d+) addresses\. This host is in the block from (\S+) to (\S+)\. The (first|last) .*$/, (m) => `${m[1]} punya blok berisi ${m[2]} alamat. Host ini ada di blok ${m[3]} sampai ${m[4]}. ` + (m[5] === 'first' ? 'Alamat pertama adalah nama network.' : 'Alamat terakhir adalah broadcast.')],
    [/^A (\/\d+) leaves (\d+) bits for hosts, which makes (\d+) addresses\..* so (\d+) remain\.$/, (m) => `${m[1]} menyisakan ${m[2]} bit untuk host, yaitu ${m[3]} alamat. Alamat network dan broadcast dipakai sistem, jadi tersisa ${m[4]}.`],
    [/^(.+) \| Sectio Fatkhul$/, (m) => t(m[1]) + ' | Sectio Fatkhul']
  ];
  const back = {};
  Object.entries(D).forEach(([en, id]) => { if (!(id in back)) back[id] = en; });
  function t(s) {
    if (Object.hasOwn(D, s)) return D[s];
    for (const [re, f] of R) { const m = re.exec(s); if (m) return f(m); }
    // A short list, such as the solutions of a project.
    if (s.includes(', ') && s.length < 110 && s.split(', ').some((x) => Object.hasOwn(D, x)) && !/[.:?]/.test(s)) return many(s);
    return s;
  }
  const ATTRS = ['aria-label', 'placeholder', 'alt'];
  const SKIP = 'script,style,pre,#cli-out,#cli-tips,#lang';
  const seen = new WeakMap(); // text node or element → what it says in English, and what was shown
  const root = document.documentElement;
  let lang = 'en';
  // The job details are copied from the list, so they may already be in Indonesian.
  const copy = (n) => (n.nodeType === 3 ? n.parentElement : n).closest('#jobpane');
  function put(n, key, now, write) {
    const all = seen.get(n) || {};
    let rec = all[key];
    const s = now.replace(/\s+/g, ' ').trim();
    if (!s) return;
    if (!rec || rec.out !== now) rec = { en: copy(n) && Object.hasOwn(back, s) ? now.replace(s, back[s]) : now };
    const e = rec.en.replace(/\s+/g, ' ').trim();
    const out = lang === 'id' ? rec.en.match(/^\s*/)[0] + t(e) + rec.en.match(/\s*$/)[0] : rec.en;
    rec.out = out;
    all[key] = rec;
    seen.set(n, all);
    if (out !== now) write(out);
  }
  function walk(n) {
    if (n.nodeType === 3) { if (n.parentElement && !n.parentElement.closest(SKIP)) put(n, 't', n.data, (v) => { n.data = v; }); return; }
    if (n.nodeType !== 1 || n.closest(SKIP)) return;
    ATTRS.forEach((a) => { if (n.hasAttribute(a)) put(n, a, n.getAttribute(a), (v) => n.setAttribute(a, v)); });
    n.childNodes.forEach(walk);
  }
  const title = document.querySelector('title');
  const watch = new MutationObserver((list) => {
    if (lang === 'en') return;
    list.forEach((m) => { if (m.type === 'childList') m.addedNodes.forEach(walk); else walk(m.target); });
    watch.takeRecords();
  });
  const btn = document.getElementById('lang');
  function setLang(next, keep) {
    lang = next === 'id' ? 'id' : 'en';
    root.lang = lang;
    walk(document.body);
    walk(title);
    watch.takeRecords();
    btn.lastElementChild.textContent = lang === 'id' ? 'English' : 'Bahasa Indonesia';
    btn.setAttribute('aria-label', lang === 'id' ? 'EN ID, ganti ke bahasa Inggris' : 'EN ID, switch to Indonesian');
    if (keep) { try { localStorage.setItem('lang', lang); } catch (e) { /* private window */ } }
    dispatchEvent(new Event('langchange'));
  }
  // The project search also finds Indonesian words.
  window.inIndonesian = t;
  addEventListener('DOMContentLoaded', () => {
    let first = new URLSearchParams(location.search).get('lang');
    if (!first) { try { first = localStorage.getItem('lang'); } catch (e) { /* private window */ } }
    const opt = { childList: true, characterData: true, subtree: true, attributes: true, attributeFilter: ATTRS };
    watch.observe(document.body, opt);
    watch.observe(title, opt);
    btn.hidden = false;
    btn.addEventListener('click', () => setLang(lang === 'id' ? 'en' : 'id', true));
    if (first === 'id') setLang('id');
  });
})();
