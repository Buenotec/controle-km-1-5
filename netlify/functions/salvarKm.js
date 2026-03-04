
const { google } = require('googleapis');

exports.handler = async (event, context) => {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: 'Method Not Allowed' };
  }

  try {
    const credentials = JSON.parse(process.env.GOOGLE_SERVICE_KEY);
    const spreadsheetId = process.env.SPREADSHEET_ID;
    const body = JSON.parse(event.body);
    const { values } = body;

    const auth = new google.auth.JWT(
      credentials.client_email,
      null,
      credentials.private_key,
      ['https://www.googleapis.com/auth/spreadsheets']
    );

    const sheets = google.sheets({ version: 'v4', auth });

    const response = await sheets.spreadsheets.values.append({
      spreadsheetId,
      range: 'LOGISTICA!A:O',
      valueInputOption: 'USER_ENTERED',
      requestBody: { values },
    });

    return {
      statusCode: 200,
      body: JSON.stringify({ success: true, data: response.data }),
      headers: { 'Content-Type': 'application/json' }
    };
  } catch (error) {
    console.error('Erro na função salvarKm:', error);
    return {
      statusCode: 500,
      body: JSON.stringify({ success: false, error: error.message }),
    };
  }
};
