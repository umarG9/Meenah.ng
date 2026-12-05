// Dawisu.Ng - Backend - MZ DATA Direct
// FILE: api/buy-data.js
// MUHIMMI: KARKA saka Live Key anan! Saka shi a Vercel > Settings > Environment Variables > MZ_API_KEY

export default async function handler(req, res) {
  // CORS - Bada damar frontend yayi magana da backend
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ success: false, message: 'POST only' });

  const { type, network, phone, plan_id, amount, user } = req.body || {};

  // 1. Duba Env Var
  const API_KEY = process.env.MZ_API_KEY;
  if (!API_KEY) {
    console.log('ERROR: MZ_API_KEY ba a saka ba');
    return res.status(500).json({ success: false, message: 'MZ_API_KEY ba a saka ba a Vercel. Je Settings > Environment Variables' });
  }

  // 2. Duba inputs
  if (!phone || !amount) return res.status(400).json({ success: false, message: 'Phone da Amount dole ne' });
  if (type === 'DATA' && !plan_id) return res.status(400).json({ success: false, message: 'Plan ID dole ne' });

  // 3. MZ DATA URLs - CANZA IDAN NA MZ DATA DOCS YA BAMBANTA
  // Je mzdata.org > Dashboard > API Docs > Copy URL din Data da Airtime
  const MZ_DATA_URL = "https://mzdata.org/api/data/purchase";
  const MZ_AIRTIME_URL = "https://mzdata.org/api/airtime/purchase";

  // 4. Unique Reference don kowane transaction - Don kada a tura kudi sau 2
  const reference = 'DAWISU-' + Date.now() + '-' + Math.floor(Math.random() * 9999);

  try {
    const isAirtime = type === 'AIRTIME';
    const url = isAirtime ? MZ_AIRTIME_URL : MZ_DATA_URL;

    // Body da MZ DATA ke so
    const body = isAirtime
      ? { network: network, phone: phone, amount: amount, reference: reference }
      : { network: network, phone: phone, plan_id: plan_id, amount: amount, reference: reference };

    console.log('DAWISU REQUEST:', type, network, phone, amount, 'Ref:', reference);

    const r = await fetch(url, {
      method: 'POST',
      headers: {
        'Authorization': 'Bearer ' + API_KEY,
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify(body)
    });

    const text = await r.text();
    let j = {};
    try { j = JSON.parse(text); } catch (e) { j = { raw: text }; }

    console.log('MZ RESPONSE:', JSON.stringify(j));

    // MZ DATA tana dawo da status daban-daban, duba duka
    const ok =
      j.status === 'success' ||
      j.success === true ||
      j.Status === 'successful' ||
      j.status === 'successful' ||
      j.message === 'success' ||
      (r.status === 200 && (j.reference || j.ref || j.transaction_id));

    if (ok) {
      return res.status(200).json({
        success: true,
        reference: j.reference || j.ref || j.transaction_id || reference,
        message: j.message || 'Success',
        raw: j
      });
    }

    // Idan MZ ta ki
    return res.status(200).json({
      success: false,
      message: j.message || j.msg || j.error || 'MZ DATA ta ki - Duba balance na MZ DATA dinka',
      raw: j
    });

  } catch (e) {
    console.log('MZ ERROR:', e.message);
    return res.status(500).json({ success: false, message: 'Server Error: ' + e.message });
  }
      }
