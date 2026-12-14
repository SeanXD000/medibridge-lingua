import type { TargetLanguage } from '../types/clinical';

export interface PatientLocaleStrings {
  navSteps: string;
  navMeds: string;
  navQuiz: string;
  navCards: string;
  careSettingInpatientLabel: string;
  careSettingHomeLabel: string;
  stepsSectionTitle: string;
  inpatientStepsSectionTitle: string;
  stepsCountLabel: (count: number) => string;
  homeUrgentReturnBannerTitle: string;
  homeUrgentReturnBannerSub: string;
  nurseNoteLabel: string;
  stepPrefix: string;
  stepSpokenPrefix: (stepNumber: number) => string;
  playAudioBtn: string;
  stopAudioBtn: string;
  loadingAudioBtn: string;
  medsKicker: string;
  medsTitle: string;
  inpatientMedsTitle: string;
  medsSubtitle: string;
  inpatientMedsSubtitle: string;
  inpatientMedSafetyTitle: string;
  inpatientMedSafetyBody: string;
  homeClockTitle: string;
  medReminderAllBtn: string;
  medGoogleCalBtn: string;
  medIcsShortBtn: string;
  medDemoAlarmBtn: string;
  medGoogleSlotPrefix: string;
  medIcsHint: string;
  medDurationLabel: (days: number) => string;
  medPlayBtn: string;
  demoAlarmHeader: string;
  demoAlarmTimeNow: string;
  demoAlarmSpokenSentence: (medName: string, mealLabel: string) => string;
  demoAlarmReplayBtn: string;
  demoAlarmConfirmBtn: string;
  medFormLabels: {
    tablet: string;
    drops: string;
    syrup: string;
    ointment: string;
  };
  medColorPrefix: string;
  followUpTitle: string;
  followUpSubtitle: string;
  followUpInpatientTitle: string;
  followUpDateLabel: string;
  followUpTimeLabel: string;
  followUpNoteLabel: string;
  followUpGoogleCalBtn: string;
  followUpIcsBtn: string;
  followUpSetPlaceholder: string;
  followUpDefaultNote: (deptNameZh: string) => string;
  medSlotLabels: {
    morning: string;
    noon: string;
    evening: string;
    bedtime: string;
  };
  quizKicker: string;
  quizTitle: string;
  quizSubtitle: string;
  quizAllPassedBadge: string;
  quizWrongTag: string;
  quizRightTag: string;
  quizWrongHeader: string;
  quizRightHeader: string;
  cardsKicker: string;
  cardsTitle: string;
  cardsSubtitleInpatient: string;
  cardsSubtitleHome: string;
  cardListenNativeSmall: string;
  cardTapForNurseTag: string;
  cardPlayingBtn: string;
  modalTitle: string;
  modalGuideText: string;
  modalNativeCheckLabel: string;
  modalPlayZhBtn: string;
  modalPlayNativeBtn: string;
  modalCloseLabel: string;
  modalConfirmCloseBtn: string;
  cardCategories: {
    urgent: string;
    daily: string;
    symptom: string;
    family: string;
    confirm: string;
  };
}

export const PATIENT_UI_LOCALE: Record<TargetLanguage, PatientLocaleStrings> = {
  vi: {
    navSteps: 'Các bước chăm sóc',
    navMeds: 'Thuốc & Nhắc giờ',
    navQuiz: 'Kiểm tra hiểu bài',
    navCards: 'Thẻ giao tiếp',
    careSettingInpatientLabel: '🏥 Chế độ theo dõi nội trú (Bệnh viện)',
    careSettingHomeLabel: '🏠 Chế độ ngoại trú / Chăm sóc tại nhà',
    stepsSectionTitle: 'Hướng dẫn từng bước & Dấu hiệu cần tái khám ngay',
    inpatientStepsSectionTitle: 'Quy tắc an toàn nội trú & Các bước chăm sóc',
    stepsCountLabel: (count) => `${count} bước`,
    homeUrgentReturnBannerTitle: 'Khi nào cần quay lại bệnh viện ngay lập tức',
    homeUrgentReturnBannerSub: 'Hãy chú ý các cảnh báo viền đỏ dưới đây',
    nurseNoteLabel: 'Lưu ý riêng của điều dưỡng',
    stepPrefix: 'BƯỚC',
    stepSpokenPrefix: (n) => `Bước ${n}`,
    playAudioBtn: 'Nghe hướng dẫn (Tiếng Việt)',
    stopAudioBtn: 'Dừng phát âm',
    loadingAudioBtn: 'Đang chuẩn bị giọng đọc…',
    medsKicker: 'Đơn thuốc lần khám này & Nhắc giờ uống thuốc',
    medsTitle: 'Đồng hồ uống thuốc hôm nay & Thẻ thuốc',
    inpatientMedsTitle: 'Thông tin thuốc đang sử dụng tại bệnh viện',
    medsSubtitle:
      'Xem kỹ thuốc dùng trước hay sau ăn, sau đó nhấn nút để đặt báo thức trên điện thoại.',
    inpatientMedsSubtitle:
      'Đây là thông tin các loại thuốc bạn đang dùng trong thời gian nằm viện.',
    inpatientMedSafetyTitle: 'Lưu ý an toàn dùng thuốc nội trú',
    inpatientMedSafetyBody:
      'Trong thời gian nằm viện, điều dưỡng sẽ phát thuốc đúng giờ cho bạn. Tuyệt đối không tự ý uống thêm thuốc bên ngoài.',
    homeClockTitle: 'Lịch uống thuốc trong ngày',
    medReminderAllBtn: '📲 Tải tất cả lịch thuốc (.ics)',
    medGoogleCalBtn: '📅 Thêm vào Google Lịch',
    medIcsShortBtn: '📲 Tải lịch điện thoại (.ics)',
    medDemoAlarmBtn: '🔔 Thử báo thức đến giờ uống thuốc (Demo)',
    medGoogleSlotPrefix: 'Google Lịch',
    medIcsHint:
      'Tệp .ics dùng cho cả iPhone & Android, tự động nhắc Sáng 08:30 / Trưa 12:30 / Tối 18:30.',
    medDurationLabel: (days) => `Liệu trình ${days} ngày`,
    medPlayBtn: 'Nghe cách dùng thuốc',
    demoAlarmHeader: 'ĐẾN GIỜ UỐNG THUỐC RỒI',
    demoAlarmTimeNow: 'Nhắc nhở uống thuốc tự động',
    demoAlarmSpokenSentence: (medName, mealLabel) =>
      `Bây giờ là giờ uống thuốc. Hãy dùng ${medName}, ${mealLabel}.`,
    demoAlarmReplayBtn: '🔊 Nghe lại bằng tiếng Việt',
    demoAlarmConfirmBtn: 'Tôi đã uống thuốc / Đóng',
    medFormLabels: {
      tablet: 'Thuốc viên uống',
      drops: 'Thuốc nhỏ mắt',
      syrup: 'Siro uống',
      ointment: 'Thuốc mỡ bôi ngoài',
    },
    medColorPrefix: 'Màu sắc',
    followUpTitle: 'Lịch tái khám & Nhắc hẹn trên điện thoại',
    followUpSubtitle:
      'Lưu ngày tái khám vào Google Lịch hoặc điện thoại để được nhắc trước 1 ngày và 2 giờ.',
    followUpInpatientTitle: 'Ngày dự kiến tái khám sau xuất viện',
    followUpDateLabel: 'Ngày tái khám',
    followUpTimeLabel: 'Giờ khám',
    followUpNoteLabel: 'Nội dung dặn dò',
    followUpGoogleCalBtn: '📅 Thêm lịch tái khám Google',
    followUpIcsBtn: '📲 Tải lịch tái khám (.ics)',
    followUpSetPlaceholder: 'Chọn ngày tái khám nếu bạn muốn tự đặt nhắc nhở:',
    followUpDefaultNote: (dept) => `Tái khám chuyên khoa ${dept}`,
    medSlotLabels: {
      morning: 'Sáng',
      noon: 'Trưa',
      evening: 'Tối',
      bedtime: 'Trước ngủ',
    },
    quizKicker: 'Kiểm tra hiểu bài (Teach-Back)',
    quizTitle: 'Xác nhận lại cách chăm sóc để bảo vệ sức khỏe',
    quizSubtitle:
      'Chọn đáp án bên dưới để tự kiểm tra. Nếu chọn sai, khung đỏ và giải thích đúng sẽ hiện ra.',
    quizAllPassedBadge: 'Đã xác nhận đúng tất cả',
    quizWrongTag: 'Cần xem lại',
    quizRightTag: 'Chính xác',
    quizWrongHeader: 'Chưa đúng, vui lòng xem hướng dẫn đúng:',
    quizRightHeader: 'Rất tốt! Bạn đã nắm đúng lưu ý này:',
    cardsKicker: 'Thẻ giao tiếp hai chiều bệnh nhân & điều dưỡng',
    cardsTitle: 'Chạm vào thẻ để phát tiếng Trung cho điều dưỡng nghe',
    cardsSubtitleInpatient:
      'Chạm thẻ khi cần gọi điều dưỡng: màn hình sẽ hiện chữ tiếng Trung cỡ lớn và phát giọng nói cho y tá hiểu ngay.',
    cardsSubtitleHome:
      'Dùng khi đi tái khám, mua thuốc hoặc gọi cấp cứu: chạm thẻ để phóng to tiếng Trung và phát âm.',
    cardListenNativeSmall: '🔊 Nghe thử',
    cardTapForNurseTag: 'Chạm để nói với y tá →',
    cardPlayingBtn: 'Đang phát…',
    modalTitle: 'Màn hình giao tiếp với nhân viên y tế',
    modalGuideText: 'Hãy quay màn hình này cho điều dưỡng / bác sĩ / nhà thuốc xem',
    modalNativeCheckLabel: 'Ý nghĩa bằng tiếng mẹ đẻ của bạn:',
    modalPlayZhBtn: '🔊 Phát lại tiếng Trung cho y tá nghe',
    modalPlayNativeBtn: 'Nghe lại bằng tiếng Việt',
    modalCloseLabel: 'Đóng thẻ lớn',
    modalConfirmCloseBtn: 'Đóng màn hình',
    cardCategories: {
      urgent: 'Khẩn cấp',
      daily: 'Nhu cầu sinh hoạt',
      symptom: 'Báo triệu chứng',
      family: 'Liên hệ gia đình',
      confirm: 'Xác nhận giao tiếp',
    },
  },
  id: {
    navSteps: 'Langkah Perawatan',
    navMeds: 'Obat & Pengingat',
    navQuiz: 'Kuis Pemahaman',
    navCards: 'Kartu Bicara',
    careSettingInpatientLabel: '🏥 Mode Rawat Inap (Observasi RS)',
    careSettingHomeLabel: '🏠 Mode Rawat Jalan / Pulang ke Rumah',
    stepsSectionTitle: 'Panduan Perawatan & Tanda Harus Segera Kontrol',
    inpatientStepsSectionTitle: 'Aturan Keselamatan Rawat Inap & Perawatan',
    stepsCountLabel: (count) => `${count} langkah`,
    homeUrgentReturnBannerTitle: 'Kapan harus segera kembali ke rumah sakit',
    homeUrgentReturnBannerSub: 'Perhatikan kotak peringatan merah di bawah ini',
    nurseNoteLabel: 'Catatan Khusus Perawat',
    stepPrefix: 'LANGKAH',
    stepSpokenPrefix: (n) => `Langkah ${n}`,
    playAudioBtn: 'Dengarkan Suara (Bahasa Indonesia)',
    stopAudioBtn: 'Hentikan Suara',
    loadingAudioBtn: 'Menyiapkan suara…',
    medsKicker: 'Obat Resep Tindakan Ini & Pengingat HP',
    medsTitle: 'Jam Minum Obat Hari Ini & Kartu Obat',
    inpatientMedsTitle: 'Informasi Obat Selama Rawat Inap',
    medsSubtitle:
      'Periksa aturan sebelum/sesudah makan, lalu tekan tombol di bawah untuk mengatur alarm HP.',
    inpatientMedsSubtitle:
      'Berikut daftar obat yang sedang digunakan selama masa perawatan di rumah sakit.',
    inpatientMedSafetyTitle: 'Peringatan Keamanan Obat Rawat Inap',
    inpatientMedSafetyBody:
      'Selama dirawat di rumah sakit, perawat akan memberikan obat tepat waktu. Jangan minum obat sendiri.',
    homeClockTitle: 'Jadwal Minum Obat Harian',
    medReminderAllBtn: '📲 Unduh Semua Jadwal (.ics)',
    medGoogleCalBtn: '📅 Tambah ke Google Calendar',
    medIcsShortBtn: '📲 Unduh Kalender HP (.ics)',
    medDemoAlarmBtn: '🔔 Simulasi Alarm Minum Obat (Demo)',
    medGoogleSlotPrefix: 'Google Calendar',
    medIcsHint:
      'File .ics berfungsi di iPhone & Android dengan pengingat harian Pagi 08:30 / Siang 12:30 / Malam 18:30.',
    medDurationLabel: (days) => `Durasi ${days} hari`,
    medPlayBtn: 'Dengar aturan pakai',
    demoAlarmHeader: 'WAKTUNYA MINUM OBAT',
    demoAlarmTimeNow: 'Pengingat Minum Obat Otomatis',
    demoAlarmSpokenSentence: (medName, mealLabel) =>
      `Sekarang waktunya minum obat. Silakan gunakan ${medName}, ${mealLabel}.`,
    demoAlarmReplayBtn: '🔊 Putar Ulang Bahasa Indonesia',
    demoAlarmConfirmBtn: 'Sudah Diminum / Tutup',
    medFormLabels: {
      tablet: 'Tablet / Kapsul',
      drops: 'Obat Tetes Mata',
      syrup: 'Sirup Cair',
      ointment: 'Salep Oles',
    },
    medColorPrefix: 'Warna / Bentuk',
    followUpTitle: 'Jadwal Kontrol Ulang & Pengingat Kalender',
    followUpSubtitle:
      'Simpan tanggal kontrol ke kalender HP agar diingatkan 1 hari dan 2 jam sebelumnya.',
    followUpInpatientTitle: 'Jadwal Kontrol Lanjutan',
    followUpDateLabel: 'Tanggal Kontrol',
    followUpTimeLabel: 'Jam',
    followUpNoteLabel: 'Catatan',
    followUpGoogleCalBtn: '📅 Tambah Kontrol ke Google Calendar',
    followUpIcsBtn: '📲 Unduh Kalender Kontrol (.ics)',
    followUpSetPlaceholder: 'Atur tanggal kontrol Anda untuk membuat pengingat HP:',
    followUpDefaultNote: (dept) => `Kontrol ulang poli ${dept}`,
    medSlotLabels: {
      morning: 'Pagi',
      noon: 'Siang',
      evening: 'Malam',
      bedtime: 'Sebelum tidur',
    },
    quizKicker: 'Kuis Pemahaman (Teach-Back)',
    quizTitle: 'Pastikan pemahaman Anda demi pemulihan yang aman',
    quizSubtitle:
      'Pilih jawaban di bawah untuk memeriksa pemahaman. Jika salah, kotak merah dan penjelasan benar akan muncul.',
    quizAllPassedBadge: 'Semua jawaban benar',
    quizWrongTag: 'Perlu dicek lagi',
    quizRightTag: 'Benar',
    quizWrongHeader: 'Kurang tepat, silakan baca penjelasan yang benar:',
    quizRightHeader: 'Bagus! Anda sudah memahami poin perawatan ini:',
    cardsKicker: 'Kartu Komunikasi Dua Bahasa Pasien & Perawat',
    cardsTitle: 'Ketuk kartu untuk memutar suara Mandarin & memperbesar layar',
    cardsSubtitleInpatient:
      'Ketuk kartu untuk memanggil perawat: layar akan menampilkan tulisan Mandarin besar dan langsung bersuara.',
    cardsSubtitleHome:
      'Gunakan saat ke klinik, apotek, atau darurat: ketuk kartu untuk menunjukkan tulisan Mandarin besar.',
    cardListenNativeSmall: '🔊 Coba dengar',
    cardTapForNurseTag: 'Ketuk untuk bicara ke perawat →',
    cardPlayingBtn: 'Memutar…',
    modalTitle: 'Kartu Layar Penuh untuk Perawat',
    modalGuideText: 'Arahkan layar ini kepada perawat, dokter, atau apoteker',
    modalNativeCheckLabel: 'Arti dalam bahasa Anda:',
    modalPlayZhBtn: '🔊 Putar Ulang Suara Mandarin',
    modalPlayNativeBtn: 'Dengar dalam Bahasa Indonesia',
    modalCloseLabel: 'Tutup kartu besar',
    modalConfirmCloseBtn: 'Tutup',
    cardCategories: {
      urgent: 'Mendesak',
      daily: 'Kebutuhan Harian',
      symptom: 'Lapor Gejala',
      family: 'Hubungi Keluarga',
      confirm: 'Konfirmasi',
    },
  },
  th: {
    navSteps: 'ขั้นตอนดูแล',
    navMeds: 'ยาและเตือนเวลา',
    navQuiz: 'แบบทดสอบ',
    navCards: 'การ์ดสื่อสาร',
    careSettingInpatientLabel: '🏥 โหมดพักรักษาตัวในโรงพยาบาล',
    careSettingHomeLabel: '🏠 โหมดผู้ป่วยนอก / พักฟื้นที่บ้าน',
    stepsSectionTitle: 'ขั้นตอนดูแล & อาการที่ต้องรีบกลับมาพบแพทย์',
    inpatientStepsSectionTitle: 'ข้อปฏิบัติเพื่อความปลอดภัยในโรงพยาบาล',
    stepsCountLabel: (count) => `${count} ขั้นตอน`,
    homeUrgentReturnBannerTitle: 'อาการฉุกเฉินที่ต้องรีบกลับมาโรงพยาบาลทันที',
    homeUrgentReturnBannerSub: 'โปรดสังเกตกรอบแจ้งเตือนสีแดงด้านล่าง',
    nurseNoteLabel: 'คำแนะนำเพิ่มเติมจากพยาบาล',
    stepPrefix: 'ขั้นตอน',
    stepSpokenPrefix: (n) => `ขั้นตอนที่ ${n}`,
    playAudioBtn: 'ฟังเสียงอ่าน (ภาษาไทย)',
    stopAudioBtn: 'หยุดเสียงอ่าน',
    loadingAudioBtn: 'กำลังเตรียมเสียง…',
    medsKicker: 'รายการยาในการรักษาครั้งนี้และแจ้งเตือน',
    medsTitle: 'นาฬิกากินยาวันนี้ & การ์ดข้อมูลยา',
    inpatientMedsTitle: 'ข้อมูลยาที่ใช้ระหว่างอยู่โรงพยาบาล',
    medsSubtitle:
      'ตรวจสอบเวลากินยาก่อนหรือหลังอาหาร แล้วกดปุ่มเพื่อตั้งแจ้งเตือนบนมือถือ',
    inpatientMedsSubtitle:
      'ข้อมูลยาที่แพทย์สั่งใช้ระหว่างพักรักษาตัวในโรงพยาบาล',
    inpatientMedSafetyTitle: 'คำเตือนความปลอดภัยการใช้ยาในโรงพยาบาล',
    inpatientMedSafetyBody:
      'ระหว่างพักรักษาตัว พยาบาลจะเป็นผู้จัดยาให้ตรงเวลา ห้ามรับประทานยาเองโดยเด็ดขาด',
    homeClockTitle: 'ตารางเวลากินยาประจำวัน',
    medReminderAllBtn: '📲 ดาวน์โหลดตารางยาทั้งหมด (.ics)',
    medGoogleCalBtn: '📅 เพิ่มใน Google Calendar',
    medIcsShortBtn: '📲 ดาวน์โหลดปฏิทินมือถือ (.ics)',
    medDemoAlarmBtn: '🔔 ทดสอบแจ้งเตือนถึงเวลากินยา (Demo)',
    medGoogleSlotPrefix: 'Google ปฏิทิน',
    medIcsHint:
      'ไฟล์ .ics ใช้ได้ทั้ง iPhone และ Android แจ้งเตือนทุกวัน เช้า 08:30 / กลางวัน 12:30 / เย็น 18:30',
    medDurationLabel: (days) => `ต่อเนื่อง ${days} วัน`,
    medPlayBtn: 'ฟังวิธีใช้ยา',
    demoAlarmHeader: 'ถึงเวลากินยาแล้ว',
    demoAlarmTimeNow: 'ระบบแจ้งเตือนเวลากินยาอัตโนมัติ',
    demoAlarmSpokenSentence: (medName, mealLabel) =>
      `ขณะนี้ถึงเวลารับประทานยาแล้ว กรุณาใช้ ${medName} ${mealLabel}`,
    demoAlarmReplayBtn: '🔊 ฟังเสียงภาษาไทยอีกครั้ง',
    demoAlarmConfirmBtn: 'รับทราบ / ปิดหน้าต่าง',
    medFormLabels: {
      tablet: 'ยาเม็ด / แคปซูล',
      drops: 'ยาหยอดตา',
      syrup: 'ยาน้ำ',
      ointment: 'ขี้ผึ้งทาภายนอก',
    },
    medColorPrefix: 'สี/ลักษณะยา',
    followUpTitle: 'วันนัดตรวจติดตามอาการ & แจ้งเตือนปฏิทิน',
    followUpSubtitle:
      'บันทึกวันนัดพบแพทย์ลงใน Google Calendar หรือปฏิทินมือถือเพื่อรับการแจ้งเตือนล่วงหน้า',
    followUpInpatientTitle: 'วันนัดติดตามอาการหลังออกจากโรงพยาบาล',
    followUpDateLabel: 'วันที่นัดพบแพทย์',
    followUpTimeLabel: 'เวลา',
    followUpNoteLabel: 'หมายเหตุ',
    followUpGoogleCalBtn: '📅 เพิ่มวันนัดใน Google Calendar',
    followUpIcsBtn: '📲 ดาวน์โหลดวันนัด (.ics)',
    followUpSetPlaceholder: 'เลือกวันนัดพบแพทย์เพื่อตั้งแจ้งเตือนบนมือถือ:',
    followUpDefaultNote: (dept) => `ตรวจติดตามอาการแผนก ${dept}`,
    medSlotLabels: {
      morning: 'เช้า',
      noon: 'กลางวัน',
      evening: 'เย็น',
      bedtime: 'ก่อนนอน',
    },
    quizKicker: 'แบบทดสอบความเข้าใจ (Teach-Back)',
    quizTitle: 'ตรวจสอบความเข้าใจเพื่อความปลอดภัยในการฟื้นตัว',
    quizSubtitle:
      'เลือกคำตอบด้านล่าง หากตอบผิดจะมีกรอบสีแดงพร้อมคำอธิบายที่ถูกต้องแสดงขึ้นทันที',
    quizAllPassedBadge: 'ผ่านความเข้าใจครบทุกข้อแล้ว',
    quizWrongTag: 'โปรดตรวจสอบอีกครั้ง',
    quizRightTag: 'ถูกต้อง',
    quizWrongHeader: 'ยังไม่ถูกต้อง โปรดอ่านคำแนะนำที่ถูกต้อง:',
    quizRightHeader: 'ยอดเยี่ยม คุณเข้าใจหลักการดูแลนี้แล้ว:',
    cardsKicker: 'การ์ดสื่อสารสองทางระหว่างผู้ป่วยและพยาบาล',
    cardsTitle: 'แตะการ์ดเพื่อพูดภาษาจีนให้พยาบาลฟังและขยายข้อความ',
    cardsSubtitleInpatient:
      'แตะการ์ดเมื่อต้องการความช่วยเหลือ หน้าจอจะแสดงตัวหนังสือภาษาจีนขนาดใหญ่พร้อมเสียงพูดทันที',
    cardsSubtitleHome:
      'ใช้เมื่อไปคลินิก ร้านยา หรือเหตุฉุกเฉิน แตะการ์ดเพื่อแสดงตัวหนังสือภาษาจีนขนาดใหญ่',
    cardListenNativeSmall: '🔊 ลองฟัง',
    cardTapForNurseTag: 'แตะเพื่อบอกพยาบาล →',
    cardPlayingBtn: 'กำลังเล่น…',
    modalTitle: 'หน้าจอสื่อสารกับเจ้าหน้าที่การแพทย์',
    modalGuideText: 'หันหน้าจอนี้ให้พยาบาล แพทย์ หรือเภสัชกรดูได้เลย',
    modalNativeCheckLabel: 'ความหมายในภาษาของคุณ:',
    modalPlayZhBtn: '🔊 เล่นเสียงภาษาจีนซ้ำอีกครั้ง',
    modalPlayNativeBtn: 'ฟังซ้ำเป็นภาษาไทย',
    modalCloseLabel: 'ปิดการ์ดขนาดใหญ่',
    modalConfirmCloseBtn: 'ปิดหน้าต่าง',
    cardCategories: {
      urgent: 'เร่งด่วน',
      daily: 'ความต้องการทั่วไป',
      symptom: 'แจ้งอาการ',
      family: 'ติดต่อครอบครัว',
      confirm: 'ยืนยันความเข้าใจ',
    },
  },
  en: {
    navSteps: 'Care Steps',
    navMeds: 'Medications',
    navQuiz: 'Safety Quiz',
    navCards: 'Talk Cards',
    careSettingInpatientLabel: '🏥 Inpatient Observation Mode',
    careSettingHomeLabel: '🏠 Outpatient / Home Recovery Mode',
    stepsSectionTitle: 'Care Steps & When to Return Immediately',
    inpatientStepsSectionTitle: 'Hospital Safety Rules & Inpatient Care Steps',
    stepsCountLabel: (count) => `${count} steps`,
    homeUrgentReturnBannerTitle: 'When you must return to the clinic/ER immediately',
    homeUrgentReturnBannerSub: 'Pay close attention to red alert boxes below',
    nurseNoteLabel: 'Special Note from Nurse',
    stepPrefix: 'STEP',
    stepSpokenPrefix: (n) => `Step ${n}`,
    playAudioBtn: 'Listen Aloud (English)',
    stopAudioBtn: 'Stop Audio',
    loadingAudioBtn: 'Preparing audio…',
    medsKicker: 'Prescribed Medications & Daily Reminders',
    medsTitle: "Today's Medication Clock & Cards",
    inpatientMedsTitle: 'Current Hospital Medications (Information Only)',
    medsSubtitle:
      'Check before/after meal rules, then tap below to save daily alarms on your phone.',
    inpatientMedsSubtitle:
      'Reference guide for the medications ordered during your hospital stay.',
    inpatientMedSafetyTitle: 'Inpatient Medication Safety Rule',
    inpatientMedSafetyBody:
      'While hospitalized, nurses administer your doses on schedule. Please do not take any medications on your own.',
    homeClockTitle: 'Daily Medication Schedule',
    medReminderAllBtn: '📲 Download All Alarms (.ics)',
    medGoogleCalBtn: '📅 Add to Google Calendar',
    medIcsShortBtn: '📲 Download Phone Calendar (.ics)',
    medDemoAlarmBtn: '🔔 Simulate Medication Alarm (Demo)',
    medGoogleSlotPrefix: 'Google Calendar',
    medIcsHint:
      '.ics works on both iPhone and Android calendars with daily 08:30 / 12:30 / 18:30 alerts.',
    medDurationLabel: (days) => `${days}-day course`,
    medPlayBtn: 'Listen to instructions',
    demoAlarmHeader: 'TIME TO TAKE YOUR MEDICINE',
    demoAlarmTimeNow: 'Scheduled Medication Alarm',
    demoAlarmSpokenSentence: (medName, mealLabel) =>
      `It is time for your medicine. Please take ${medName}, ${mealLabel}.`,
    demoAlarmReplayBtn: '🔊 Replay Voice Alert',
    demoAlarmConfirmBtn: 'Got it / Close',
    medFormLabels: {
      tablet: 'Oral Tablet',
      drops: 'Eye Drops',
      syrup: 'Oral Liquid',
      ointment: 'Topical Ointment',
    },
    medColorPrefix: 'Color / Look',
    followUpTitle: 'Follow-Up Clinic Visit & Calendar Reminder',
    followUpSubtitle:
      'Save your return appointment to Google Calendar or your phone calendar with automatic reminders.',
    followUpInpatientTitle: 'Scheduled Follow-Up Visit',
    followUpDateLabel: 'Return Date',
    followUpTimeLabel: 'Time',
    followUpNoteLabel: 'Visit Note',
    followUpGoogleCalBtn: '📅 Add Visit to Google Calendar',
    followUpIcsBtn: '📲 Download Visit Calendar (.ics)',
    followUpSetPlaceholder: 'Pick a return visit date to create a phone reminder:',
    followUpDefaultNote: (dept) => `Follow-up visit (${dept})`,
    medSlotLabels: {
      morning: 'Morning',
      noon: 'Noon',
      evening: 'Evening',
      bedtime: 'Bedtime',
    },
    quizKicker: 'Teach-Back Comprehension Check',
    quizTitle: 'Confirm key care rules for a safe recovery',
    quizSubtitle:
      'Tap an answer below to check. Wrong answers show a red alert and the right explanation.',
    quizAllPassedBadge: 'All answers verified',
    quizWrongTag: 'Review needed',
    quizRightTag: 'Correct',
    quizWrongHeader: 'Not quite right — here is the safe instruction:',
    quizRightHeader: 'Great job! You confirmed this key care point:',
    cardsKicker: 'Two-Way Bedside & Emergency Talk Cards',
    cardsTitle: 'Tap a card to speak Chinese aloud & show full screen',
    cardsSubtitleInpatient:
      'Tap a card when you need a nurse: it immediately speaks Taiwanese Mandarin aloud and enlarges Chinese text.',
    cardsSubtitleHome:
      'For clinics, pharmacies, or emergencies: tap a card to display giant Chinese text and play voice.',
    cardListenNativeSmall: '🔊 Preview',
    cardTapForNurseTag: 'Tap to tell nurse →',
    cardPlayingBtn: 'Playing…',
    modalTitle: 'Show This Screen to Medical Staff',
    modalGuideText: 'Turn your phone toward the nurse, doctor, or pharmacist',
    modalNativeCheckLabel: 'Your language confirmation:',
    modalPlayZhBtn: '🔊 Replay Mandarin Aloud',
    modalPlayNativeBtn: 'Hear in English',
    modalCloseLabel: 'Close full-screen card',
    modalConfirmCloseBtn: 'Close',
    cardCategories: {
      urgent: 'Urgent',
      daily: 'Daily Need',
      symptom: 'Symptom',
      family: 'Family Contact',
      confirm: 'Confirmation',
    },
  },
};

export function getCardCategoryLocaleKey(
  cardId: string,
): keyof PatientLocaleStrings['cardCategories'] {
  if (
    cardId.includes('pain') ||
    cardId.includes('dizzy') ||
    cardId.includes('fever') ||
    cardId.includes('ambulance')
  ) {
    return 'urgent';
  }
  if (cardId.includes('family')) {
    return 'family';
  }
  if (cardId.includes('surgery')) {
    return 'symptom';
  }
  return 'daily';
}
