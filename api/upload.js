export const config = {
  api: { bodyParser: { sizeLimit: "4.5mb" } }
};

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: { message: "Method not allowed" } });
  }
  try {
    const { fileData, fileName, uploadPreset, cloudName } = req.body || {};
    if (!fileData || !uploadPreset || !cloudName) {
      return res.status(400).json({ error: { message: "Missing upload fields" } });
    }

    const body = new URLSearchParams();
    body.append("file", fileData);
    body.append("upload_preset", uploadPreset);
    if (fileName) {
      body.append("public_id", fileName.replace(/\.[^/.]+$/, ""));
    }

    const cloudRes = await fetch(
      `https://api.cloudinary.com/v1_1/${cloudName}/auto/upload`,
      {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: body.toString()
      }
    );

    const data = await cloudRes.json();
    return res.status(cloudRes.status).json(data);
  } catch (err) {
    return res.status(500).json({ error: { message: err.message || "Proxy upload error" } });
  }
}
