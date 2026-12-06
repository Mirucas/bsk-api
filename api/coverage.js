export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS');
  if (req.method === 'OPTIONS') return res.status(200).end();

  const { AIRTABLE_TOKEN, AIRTABLE_BASE_ID } = process.env;
  if (!AIRTABLE_TOKEN || !AIRTABLE_BASE_ID) {
    return res.status(500).json({ error: 'Missing Airtable environment variables' });
  }

  for (const tableName of ['Coverage Areas', 'Coverage']) {
    try {
      const url = `https://api.airtable.com/v0/${AIRTABLE_BASE_ID}/${encodeURIComponent(tableName)}`;
      const response = await fetch(url, {
        headers: { Authorization: `Bearer ${AIRTABLE_TOKEN}` },
      });

      const rawText = await response.text();
      if (response.ok) {
        const data = JSON.parse(rawText);
        const areas = (data.records || [])
          .map((rec) => {
            const f = rec.fields || {};
            return f.area_name ?? f.Area ?? f.area ?? f.Name ?? f.name ?? '';
          })
          .filter(Boolean);
        return res.status(200).json(areas);
      }

      if (response.status !== 404) {
        return res.status(response.status).json({ error: rawText });
      }
    } catch (err) {
      return res.status(500).json({ error: err.message || 'Failed to fetch coverage areas' });
    }
  }

  return res.status(404).json({ error: 'Coverage table not found in Airtable' });
}