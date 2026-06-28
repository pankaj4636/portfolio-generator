require('dotenv').config();
const fs = require('fs');
const { parsePdfAndExtractData } = require('./src/services/openaiService');

async function test() {
  try {
    // Test PDF Parse
    const buffer = fs.readFileSync('test.pdf');
    const data = await parsePdfAndExtractData(buffer);
    console.log('Parsed successfully:', Object.keys(data));
  } catch (e) {
    console.error('Error:', e);
  } finally {
    process.exit(0);
  }
}
test();
