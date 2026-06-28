const { prisma } = require('./src/lib/prisma');
async function test() {
  try {
    const count = await prisma.user.count();
    console.log("Connected successfully. Users:", count);
  } catch (e) {
    console.error("Error:", e);
  } finally {
    process.exit();
  }
}
test();
