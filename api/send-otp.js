export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();
  const { phone } = req.body || {};
  if (!phone) return res.status(400).json({ success: false, message: 'Saka lamba' });
  let to = phone.replace(/\D/g, '');
  if (to.startsWith('0')) to = '234' + to.slice(1);
  const otp = Math.floor(100000 + Math.random() * 900000) + '';
  try {
    const r = await fetch('https://api.ng.termii.com/api/sms/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        to: to,
        from: 'DAWISU',
        sms: 'Dawisu.Ng OTP dinka shine: ' + otp + '. Kada ka bawa kowa. G9-GROUP',
        type: 'plain',
        channel: 'generic',
        api_key: process.env.TERMII_API_KEY
      })
    });
    const j = await r.json();
    return res.status(200).json({ success: true, otp_for_test: otp, termii: j });
  } catch (e) {
    return res.status(500).json({ success: false, message: e.message });
  }
}
