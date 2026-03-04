const { google } = require('googleapis');

exports.handler = async (event, context) => {
  try {
    if (!process.env.GOOGLE_SERVICE_KEY || !process.env.SPREADSHEET_ID) {
      return {
        statusCode: 500,
        body: JSON.stringify({ error: 'Faltando GOOGLE_SERVICE_KEY ou SPREADSHEET_ID nas variáveis de ambiente do Netlify.' }),
      };
    }

    let credentials;
    try {
      // Tenta parsear a chave JSON. Se falhar, é erro de formatação na variável do Netlify.
      credentials = JSON.parse(process.env.GOOGLE_SERVICE_KEY);
    } catch (e) {
      return {
        statusCode: 500,
        body: JSON.stringify({ error: 'Erro ao processar GOOGLE_SERVICE_KEY. Certifique-se de que é um JSON válido.' }),
      };
    }

    const spreadsheetId = process.env.SPREADSHEET_ID;
    const { tipo } = event.queryStringParameters || {};

    const auth = new google.auth.JWT(
      credentials.client_email,
      null,
      credentials.private_key,
      ['https://www.googleapis.com/auth/spreadsheets']
    );

    const sheets = google.sheets({ version: 'v4', auth });
    
    // Define a aba correta baseada no tipo de requisição
    const range = tipo === 'catalog' ? 'CONFIG_BASES!A1' : 'LOGISTICA!A2:O';

    try {
      const response = await sheets.spreadsheets.values.get({
        spreadsheetId,
        range,
      });

      return {
        statusCode: 200,
        body: JSON.stringify({ values: response.data.values || [] }),
        headers: { 
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*' 
        }
      };
    } catch (googleError) {
      console.error('Erro na API do Google Sheets:', googleError);
      return {
        statusCode: googleError.code || 500,
        body: JSON.stringify({ 
          success: false, 
          error: `Google API Error: ${googleError.message}`,
          details: googleError.code === 403 ? "Certifique-se de que o e-mail da Service Account tem permissão de EDITOR na planilha." : null
        }),
      };
    }
  } catch (error) {
    console.error('Erro inesperado na função obterDados:', error);
    return {
      statusCode: 500,
      body: JSON.stringify({ success: false, error: error.message }),
    };
  }
};