import { createServer } from 'vite';
async function test() {
  try {
    const vite = await createServer({ server: { middlewareMode: true }, appType: 'spa' });
    console.log("Vite created successfully");
    process.exit(0);
  } catch (e) {
    console.error("Failed:", e);
    process.exit(1);
  }
}
test();
