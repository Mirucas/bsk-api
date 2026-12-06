export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS');
  if (req.method === 'OPTIONS') return res.status(200).end();

  const { AIRTABLE_TOKEN, AIRTABLE_BASE_ID } = process.env;
  if (!AIRTABLE_TOKEN || !AIRTABLE_BASE_ID) {
    return res.status(500).json({ error: 'Missing Airtable environment variables' });
  }

  try {
    const url = `https://api.airtable.com/v0/${AIRTABLE_BASE_ID}/Packages?sort%5B0%5D%5Bfield%5D=sort_order&sort%5B0%5D%5Bdirection%5D=asc`;
    const response = await fetch(url, {
      headers: { Authorization: `Bearer ${AIRTABLE_TOKEN}` },
    });

    if (!response.ok) {
      const errText = await response.text();
      return res.status(response.status).json({ error: errText });
    }

    const data = await response.json();
    const packages = (data.records || []).map((rec) => ({
      id: rec.id,
      speed: rec.fields?.speed ?? rec.fields?.name ?? '',
      price: rec.fields?.price ?? '',
      popular: Boolean(rec.fields?.popular),
      sort_order: rec.fields?.sort_order ?? 999,
    }));

    return res.status(200).json(packages);
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Failed to fetch packages' });
  }
}