import express from "express";
import { createServer as createViteServer } from "vite";
import { google } from "googleapis";
import path from "path";

const PORT = 3000;

async function startServer() {
  const app = express();
  app.use(express.json());

  // Helper function for Google Sheets Auth
  const getSheetsClient = () => {
    const serviceKey = process.env.GOOGLE_SERVICE_KEY;
    const spreadsheetId = process.env.SPREADSHEET_ID;

    if (!serviceKey || !spreadsheetId) {
      console.error("ERRO: Variáveis de ambiente GOOGLE_SERVICE_KEY ou SPREADSHEET_ID não configuradas.");
      throw new Error("Configuração incompleta: Verifique as variáveis de ambiente.");
    }

    try {
      const credentials = JSON.parse(serviceKey);
      // Corrige quebras de linha na chave privada se necessário
      const privateKey = credentials.private_key.replace(/\\n/g, '\n');
      
      const auth = new google.auth.JWT(
        credentials.client_email,
        undefined,
        privateKey,
        ["https://www.googleapis.com/auth/spreadsheets"]
      );
      return google.sheets({ version: "v4", auth });
    } catch (err: any) {
      console.error("ERRO ao processar GOOGLE_SERVICE_KEY:", err.message);
      throw new Error("Chave de serviço inválida ou malformada.");
    }
  };

  // Netlify Functions Proxy/Emulation
  app.get("/.netlify/functions/obterDados", async (req, res) => {
    try {
      console.log(`[API] ObterDados - Tipo: ${req.query.tipo}`);
      const sheets = getSheetsClient();
      const spreadsheetId = process.env.SPREADSHEET_ID;
      const { tipo } = req.query;
      const range = tipo === "catalog" ? "CONFIG_BASES!A1" : "LOGISTICA!A2:O";

      const response = await sheets.spreadsheets.values.get({
        spreadsheetId,
        range,
      });

      res.json({ values: response.data.values || [] });
    } catch (error: any) {
      console.error("Erro em obterDados:", error.message);
      res.status(500).json({ success: false, error: error.message });
    }
  });

  app.post("/.netlify/functions/salvarCatalogo", async (req, res) => {
    try {
      console.log("[API] SalvarCatalogo iniciado");
      const sheets = getSheetsClient();
      const spreadsheetId = process.env.SPREADSHEET_ID;
      const { catalog } = req.body;

      const response = await sheets.spreadsheets.values.update({
        spreadsheetId,
        range: "CONFIG_BASES!A1",
        valueInputOption: "USER_ENTERED",
        requestBody: {
          values: [[JSON.stringify(catalog)]],
        },
      });

      console.log("[API] SalvarCatalogo sucesso");
      res.json({ success: true, data: response.data });
    } catch (error: any) {
      console.error("Erro em salvarCatalogo:", error.message);
      res.status(500).json({ success: false, error: error.message });
    }
  });

  app.post("/.netlify/functions/salvarKm", async (req, res) => {
    try {
      console.log(`[API] SalvarKm - Enviando ${req.body.values?.length || 0} linhas`);
      const sheets = getSheetsClient();
      const spreadsheetId = process.env.SPREADSHEET_ID;
      const { values } = req.body;

      const response = await sheets.spreadsheets.values.append({
        spreadsheetId,
        range: "LOGISTICA!A:O",
        valueInputOption: "USER_ENTERED",
        requestBody: { values },
      });

      console.log("[API] SalvarKm sucesso");
      res.json({ success: true, data: response.data });
    } catch (error: any) {
      console.error("Erro em salvarKm:", error.message);
      res.status(500).json({ success: false, error: error.message });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(process.cwd(), "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(process.cwd(), "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
