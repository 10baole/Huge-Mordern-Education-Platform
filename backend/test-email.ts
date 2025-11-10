// file: test-email.js
const nodemailer = require('nodemailer');

// 1. TẠO "PHƯƠNG TIỆN" (y hệt config của bạn)
const transporter = nodemailer.createTransport({
  host: 'smtp.gmail.com',
  port: 465,
  secure: true,
  auth: {
    // --- HÃY DÁN THÔNG TIN CỦA BẠN CỰC KỲ CẨN THẬN VÀO ĐÂY ---
    user: 'trinhtribao@gmail.com', // 👈 Email của bạn
    pass: 'twffqucafcmnrgoe', // 👈 Mã 16 ký tự (KHÔNG DẤU CÁCH)
  },
});

// 2. CHUẨN BỊ EMAIL
const mailOptions = {
  from: '"Test Script" <email-gmail-cua-ban@gmail.com>',
  to: 'tribao5051@gmail.com', // 👈 Gửi đến ai đó (có thể là chính bạn)
  subject: 'Test từ Nodemailer Script',
  html: '<h1>vcccccccccc</h1>',
};

// 3. HÀM GỬI THỬ
async function sendTestEmail() {
  console.log('Đang thử kết nối với Gmail...');
  try {
    const info = await transporter.sendMail(mailOptions);
    console.log('======================================');
    console.log('✅ TUYỆT VỜI! GỬI THÀNH CÔNG!');
    console.log('Message ID:', info.messageId);
    console.log('======================================');
  } catch (error) {
    console.log('======================================');
    console.log('❌ THẤT BẠI. Lỗi 535 Authentication failed.');
    console.error('Lý do:', error);
    console.log('======================================');
  }
}

sendTestEmail();
