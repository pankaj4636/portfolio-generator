const { Client } = require('pg'); 
async function test() { 
  try { 
    // This time we use the new password to connect because we reverted pg_hba.conf back to scram-sha-256, but the config isn't reloaded yet! 
    // Wait, the config isn't reloaded yet, so it still accepts trust!! So no password needed.
    // However, if we provide the password, it still works.
    const client = new Client({ connectionString: 'postgresql://postgres:Pankaj4396@localhost:3000/postgres' }); 
    await client.connect(); 
    await client.query("SELECT pg_reload_conf();");
    console.log('Configuration reloaded securely.');
    await client.end(); 
  } catch(e) { 
    console.log('Failed:', e.message); 
  } 
} 
test();
