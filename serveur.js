// =============================
// 📦 server.js
// =============================

import express from "express";
import fileUpload from "express-fileupload";
import { google } from "googleapis";
import fs from "fs";

const app = express();
const PORT = 3000;

// Active l'upload de fichiers
app.use(fileUpload());
app.use(express.static("public"));

// =============================
// 🔐 Configuration du compte de service
// =============================
const auth = new google.auth.GoogleAuth({
  credentials: {
    type: "service_account",
    project_id: "adama-7501a",
    private_key_id: "06fa3408a6943b5c638376b4c9c0c64d66dcdcdc",
    private_key: `-----BEGIN PRIVATE KEY-----
MIIEvQIBADANBgkqhkiG9w0BAQEFAASCBKcwggSjAgEAAoIBAQCvu72PTRZe27PN
eUUzMcQuQ1twCWpnPf1agI1MzHhEHrXy4WygT05XC9MG8pNU1kiR4IuDX2mpiKDd
3IgRu+RP9NrQ43gv8pvIFmdeyseeJpHQGVTbmVib4UttPAvxJ096iaoDigmkWHrq
5fmzYx+kyYyGQ1ZvPNZlN5TReErf3EHWYN8WBo+cszv7pjwKXsuH0UQJVj9fTAGY
AIQ+TXPc8gsgK1/gZUcly7LvEwiECOLGgEDLSyB33z8RXRcLTpjsxt2k1vAYbcE0
BighRwxUgU2zQ2HQbhNFzGVuL3y7fXSvke2wda2j6eY9dZedaiRaC5dzTtBat00A
06WPGcMxAgMBAAECggEABSYm1ntPf72HvepC+w5G/YUHOZfpCHfiQ8PXAAxQrMxK
kACHZoYUWUwVJZO3eemibDXMWK/TwH4qmn2S9hQPi0E1JSA5HgyJgHoZksc1xJ5E
MPkBCcMrO7wE8gErp2f7te8xLlPd1vUputa8s4MgwvsN1URFVNKPRJ11jJKt/POi
d7dPGX7O3SJ9RtKNe3kry6FVljVZvH7HcTi2JA1NclJq7M/9G1y/dSF1X+b8TWq8
B2Wj0MFRW1YjZI0xrloH1kMA1tV4ECw+25R3ja4OVs7LcP8bKHu8Xye/BdYk43Ef
sWSnJqivuWrqH0XfPVvuS+iCq6nkHg/JRv+kvBiqEQKBgQDm8mUVz/35cFTYSL1L
BpNHbp/bFD/W7lx6fGF5xKo1wpClNcdXmsk1rgTzT6v+f7XBfdgyp3+3wKnXPfb8
YW2TxIkZCprFrTn2trrwQV4ljt7epcLaB2vvaLaKZITEn3SliuCQSlSjzKSPdJqD
0yL/ZtNARQIxQd/f24Lfb487+QKBgQDCzAQ1r3+wnF+q8rDoeqi30XOjnFc9gCo6
fAWDOWuVV32YR0G/XjFF2AqsHEWEJbcoVP+/soZeqb6OoPXjQ8OZTIZHRhrZtdn3
G1z/h3Cl3YN4pWA/UOehKW0nYiqbGhD9d+cNTRZa+65R7Uj+oPXmnOx5JzmvvAh5
ihzqjZte+QKBgEpzI8EnXuF1o/RhZpx0DzB86g2O9pGMH8XgqO+/RXu1MDoCHzQP
kwO6CKCDM5gEhYxNzE9wDc0nz9iygheUNOXo+qVW9NP65u+wsozXFcmXyCMQXsM4
l0QDhq0QgHh+SvU+0uvQ+n4fb4FLfrA2dVbOSBW06WMFsG0S75ql9Q/JAoGASsA5
eVSAXoiTWalJ49x19BwHESjEfZA6JDlFcEbPlv587ruhaks+AzxVVBiBQKWsdGix
v6FFWPwwaNExqmVtoN0xxhYL5bGYE/BHLrONscigU+K6XXGxgTHBdlSAXwaQsIOb
gYosYvujuEKjOTsRQc7EG/XGeD5izikG0adHkRkCgYEAzjWzuTGRmNSTBOm/FIIv
HUV7cRbynHc0/sr62n7k7i2EkfJEcXt2aVa7QJOL3be8L9SJLNQ7gyOlGHKv1WhX
5K4GXKF8uGCD8w2QxkgNxt2kLECFcRr6yJJSam+6FsWM6L2f6UyZPWdNWMo4Ca/1
lBKVZHIlvJQUvvw4oDevVjY=
-----END PRIVATE KEY-----`,
    client_email: "televerse-doc@adama-7501a.iam.gserviceaccount.com",
    client_id: "113050098489688264375",
    auth_uri: "https://accounts.google.com/o/oauth2/auth",
    token_uri: "https://oauth2.googleapis.com/token",
    auth_provider_x509_cert_url: "https://www.googleapis.com/oauth2/v1/certs",
    client_x509_cert_url:
      "https://www.googleapis.com/robot/v1/metadata/x509/televerse-doc%40adama-7501a.iam.gserviceaccount.com",
    universe_domain: "googleapis.com",
  },
  scopes: ["https://www.googleapis.com/auth/drive.file"],
});

const drive = google.drive({ version: "v3", auth });

// =============================
// 📤 Route d’upload
// =============================
app.post("/upload", async (req, res) => {
  if (!req.files || !req.files.file) {
    return res.status(400).send("Aucun fichier envoyé");
  }

  const file = req.files.file;
  const filePath = `./uploads/${file.name}`;

  // Sauvegarde temporaire du fichier localement
  await file.mv(filePath);

  try {
    const fileMetadata = {
      name: file.name,
      parents: ["1F9fH6XMPBB_-aiRfuOrWi17hWJA2xfCY"], // <-- ID de ton dossier Google Drive
    };

    const media = {
      mimeType: file.mimetype,
      body: fs.createReadStream(filePath),
    };

    const response = await drive.files.create({
      resource: fileMetadata,
      media: media,
      fields: "id, name, webViewLink",
    });

    // Supprime le fichier local après upload
    fs.unlinkSync(filePath);

    res.json({
      message: "✅ Fichier téléversé avec succès sur Google Drive",
      file: response.data,
    });
  } catch (error) {
    console.error("Erreur d’upload:", error);
    res.status(500).send("Erreur pendant le téléversement");
  }
});

// =============================
// 🚀 Lancement du serveur
// =============================
app.listen(PORT, () => {
  console.log(`✅ Serveur démarré sur http://localhost:${PORT}`);
});