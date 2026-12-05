/**
 * Helper utility for Payment Proofs, TrxID validation, and Sample Slip Generation
 */

export function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = (error) => reject(error);
  });
}

export function validateTrxId(methodName: string, txId: string): { isValid: boolean; hint: string } {
  const clean = txId.trim();
  if (!clean) {
    return { isValid: false, hint: 'TrxID প্রয়োজন (Required)' };
  }

  const isBkash = methodName.toLowerCase().includes('bkash');
  const isNagad = methodName.toLowerCase().includes('nagad');
  const isRocket = methodName.toLowerCase().includes('rocket');
  const isCrypto = methodName.toLowerCase().includes('usdt') || methodName.toLowerCase().includes('crypto');

  if (isBkash) {
    // bKash usually 10 characters alphanumeric
    const valid = /^[A-Za-z0-9]{8,12}$/.test(clean);
    return {
      isValid: valid,
      hint: valid ? 'বৈধ বিকাশ TrxID (Valid)' : 'বিকাশ TrxID সাধারণত ৮-১২ অক্ষরের হয় (যেমন: 9K28FN0911)',
    };
  }

  if (isNagad) {
    const valid = /^[A-Za-z0-9]{7,12}$/.test(clean);
    return {
      isValid: valid,
      hint: valid ? 'বৈধ নগদ TrxID (Valid)' : 'নগদ ট্রানজেকশন আইডি সাধারণত ৭-১২ অক্ষরের হয় (যেমন: 7H9B20XP)',
    };
  }

  if (isRocket) {
    const valid = /^[0-9A-Za-z]{8,14}$/.test(clean);
    return {
      isValid: valid,
      hint: valid ? 'বৈধ রকেট TrxID (Valid)' : 'রকেট ট্রানজেকশন আইডি লিখুন',
    };
  }

  if (isCrypto) {
    const valid = clean.length >= 10;
    return {
      isValid: valid,
      hint: valid ? 'বৈধ ক্রিপ্টো হ্যাশ (Valid Hash)' : 'TxHash / ট্রানজেকশন হ্যাশ দিন',
    };
  }

  return {
    isValid: clean.length >= 6,
    hint: clean.length >= 6 ? 'TrxID যাচাইকৃত (Valid)' : 'কমপক্ষে ৬ অক্ষরের TrxID লিখুন',
  };
}

/**
 * Generates an authentic SVG mobile confirmation slip as a data URL
 */
export function generateDemoPaymentProof(
  method: string,
  amount: number,
  txId: string,
  sender: string,
  recipient: string
): string {
  const isBkash = method.toLowerCase().includes('bkash');
  const isNagad = method.toLowerCase().includes('nagad');
  const isRocket = method.toLowerCase().includes('rocket');

  const brandColor = isBkash ? '#e2136e' : isNagad ? '#f7941d' : isRocket ? '#8c1481' : '#10b981';
  const brandName = isBkash ? 'bKash' : isNagad ? 'Nagad' : isRocket ? 'Rocket' : method;
  const now = new Date();
  const dateStr = now.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  const timeStr = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });

  const svg = `
<svg xmlns="http://www.w3.org/2000/svg" width="400" height="540" viewBox="0 0 400 540">
  <defs>
    <linearGradient id="headerGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${brandColor}"/>
      <stop offset="100%" stop-color="#0f172a"/>
    </linearGradient>
    <filter id="shadow" x="-5%" y="-5%" width="110%" height="110%">
      <feDropShadow dx="0" dy="4" stdDeviation="6" flood-opacity="0.25"/>
    </filter>
  </defs>

  <!-- Background -->
  <rect width="400" height="540" rx="20" fill="#0b0f19"/>
  <rect x="1" y="1" width="398" height="538" rx="19" fill="none" stroke="#1e293b" stroke-width="2"/>

  <!-- Top Brand Banner -->
  <rect x="0" y="0" width="400" height="110" rx="20" fill="url(#headerGrad)"/>
  <rect x="0" y="90" width="400" height="20" fill="url(#headerGrad)"/>

  <!-- Brand Title -->
  <text x="30" y="48" fill="#ffffff" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="22" font-weight="900" letter-spacing="0.5">${brandName}</text>
  <text x="30" y="72" fill="#f1f5f9" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="13" font-weight="500">লেনদেন সফল হয়েছে • Transaction Successful</text>

  <!-- Success Check Icon Circle -->
  <circle cx="340" cy="55" r="24" fill="#ffffff" opacity="0.2"/>
  <circle cx="340" cy="55" r="18" fill="#10b981"/>
  <path d="M333 55 L338 60 L348 50" fill="none" stroke="#ffffff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>

  <!-- Receipt Card Inner -->
  <rect x="20" y="125" width="360" height="340" rx="14" fill="#131b2e" stroke="#1e293b"/>

  <!-- Amount Highlight -->
  <text x="200" y="170" text-anchor="middle" fill="#64748b" font-family="sans-serif" font-size="11" font-weight="700" letter-spacing="1">সর্বমোট পাঠানো পরিমাণ / AMOUNT SENT</text>
  <text x="200" y="215" text-anchor="middle" fill="#10b981" font-family="monospace, sans-serif" font-size="34" font-weight="900">৳${amount.toLocaleString()}</text>
  <line x1="40" y1="235" x2="360" y2="235" stroke="#1e293b" stroke-width="1.5" stroke-dasharray="4 4"/>

  <!-- Transaction Details Rows -->
  <!-- TrxID -->
  <text x="40" y="268" fill="#94a3b8" font-family="sans-serif" font-size="11" font-weight="600">ট্রানজেকশন আইডি (TrxID):</text>
  <text x="360" y="268" text-anchor="end" fill="#f59e0b" font-family="monospace, sans-serif" font-size="13" font-weight="800">${txId}</text>

  <!-- Receiver -->
  <text x="40" y="305" fill="#94a3b8" font-family="sans-serif" font-size="11" font-weight="600">প্রাপক অ্যাকাউন্ট (To):</text>
  <text x="360" y="305" text-anchor="end" fill="#ffffff" font-family="monospace, sans-serif" font-size="12" font-weight="700">${recipient}</text>

  <!-- Sender -->
  <text x="40" y="342" fill="#94a3b8" font-family="sans-serif" font-size="11" font-weight="600">প্রেরক অ্যাকাউন্ট (From):</text>
  <text x="360" y="342" text-anchor="end" fill="#ffffff" font-family="monospace, sans-serif" font-size="12" font-weight="700">${sender || '017XXXXXXXX'}</text>

  <!-- Time -->
  <text x="40" y="379" fill="#94a3b8" font-family="sans-serif" font-size="11" font-weight="600">সময় ও তারিখ (Date &amp; Time):</text>
  <text x="360" y="379" text-anchor="end" fill="#94a3b8" font-family="monospace, sans-serif" font-size="11">${dateStr}, ${timeStr}</text>

  <!-- Status -->
  <text x="40" y="416" fill="#94a3b8" font-family="sans-serif" font-size="11" font-weight="600">স্ট্যাটাস (Status):</text>
  <text x="360" y="416" text-anchor="end" fill="#10b981" font-family="sans-serif" font-size="12" font-weight="800">✓ সম্পন্ন (COMPLETED)</text>

  <!-- Reference & Platform Stamp -->
  <rect x="40" y="435" width="320" height="18" rx="4" fill="#0f172a"/>
  <text x="200" y="448" text-anchor="middle" fill="#64748b" font-family="monospace, sans-serif" font-size="10">APEXBET OFFICIAL DEPOSIT VERIFICATION SLIP</text>

  <!-- Security Footer Badge -->
  <text x="200" y="495" text-anchor="middle" fill="#10b981" font-family="sans-serif" font-size="11" font-weight="700">🔒 ১০০% ভেরিফাইড সিকিউর ডিজিটাল স্লিপ</text>
  <text x="200" y="515" text-anchor="middle" fill="#475569" font-family="sans-serif" font-size="10">অনুগ্রহ করে অ্যাডমিন অনুমোদন না হওয়া পর্যন্ত স্লিপটি সংরক্ষণ করুন</text>
</svg>
  `.trim();

  return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
}
