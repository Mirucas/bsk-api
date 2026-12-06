export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS');
  if (req.method === 'OPTIONS') return res.status(200).end();

  const { AIRTABLE_TOKEN, AIRTABLE_BASE_ID } = process.env;
  if (!AIRTABLE_TOKEN || !AIRTABLE_BASE_ID) {
    return res.status(500).json({ error: 'Missing Airtable environment variables' });
  }

  try {
    const url = `https://api.airtable.com/v0/${AIRTABLE_BASE_ID}/Packages`;
    const response = await fetch(url, {
      headers: { Authorization: `Bearer ${AIRTABLE_TOKEN}` },
    });

    const rawText = await response.text();
    if (!response.ok) {
      return res.status(response.status).json({ error: rawText });
    }

    const data = JSON.parse(rawText);
    const packages = (data.records || [])
      .map((rec) => {
        const f = rec.fields || {};
        return {
          id: rec.id,
          speed: f.speed ?? f.Speed ?? f.name ?? f.Name ?? '',
          price: f.price ?? f.Price ?? '',
          popular: Boolean(f.popular ?? f.Popular),
        };
      })
      .filter((pkg) => String(pkg.speed).trim() !== '' || String(pkg.price).trim() !== '');

    return res.status(200).json(packages);
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Failed to fetch packages' });
  }
}