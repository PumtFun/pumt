export async function dev(_args: string[]): Promise<void> {
  console.log("Starting local development server...\n");
  console.log("  Mode:       mock (no on-chain transactions)");
  console.log("  API:        http://localhost:8787");
  console.log("  Dashboard:  http://localhost:5173\n");
  console.log("Press Ctrl+C to stop.\n");

  await new Promise(() => {});
}
