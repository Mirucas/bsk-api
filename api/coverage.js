export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS');
  if (req.method === 'OPTIONS') return res.status(200).end();

  const { AIRTABLE_TOKEN, AIRTABLE_BASE_ID } = process.env;
  if (!AIRTABLE_TOKEN || !AIRTABLE_BASE_ID) {
    return res.status(500).json({ error: 'Missing Airtable environment variables' });
  }

  const tableCandidates = ['Coverage Areas', 'Coverage'];

  try {
    for (const tableName of tableCandidates) {
      const url = `https://api.airtable.com/v0/${AIRTABLE_BASE_ID}/${encodeURIComponent(tableName)}`;
      const response = await fetch(url, {
        headers: { Authorization: `Bearer ${AIRTABLE_TOKEN}` },
      });

      if (response.ok) {
        const data = await response.json();
        const areas = (data.records || [])
          .map((rec) => {
            const f = rec.fields || {};
            return f.area_name ?? f.Area ?? f.area ?? f.Name ?? f.name ?? '';
          })
          .filter(Boolean);
        return res.status(200).json(areas);
      }

      if (response.status !== 404) {
        const errText = await response.text();
        return res.status(response.status).json({ error: errText });
      }
    }

    return res.status(404).json({ error: 'No Coverage Areas or Coverage table found in Airtable' });
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Failed to fetch coverage areas' });
  }
}