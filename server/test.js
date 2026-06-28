const { Client } = require('pg'); 
async function test() { 
  try { 
    const client = new Client({ connectionString: 'postgresql://postgres@localhost:3000/postgres' }); 
    await client.connect(); 
    await client.query("ALTER USER postgres WITH PASSWORD 'Pankaj4396';");
    console.log('Password reset successfully.'); 
    await client.query("SELECT pg_reload_conf();");
    console.log('Configuration reloaded.');
    await client.end(); 
  } catch(e) { 
    console.log('Failed:', e.message); 
  } 
} 
test();
