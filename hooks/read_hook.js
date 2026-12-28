async function main() {
  const chunks = [];
  for await (const chunk of process.stdin) {
    chunks.push(chunk);
  }
  const toolArgs = JSON.parse(Buffer.concat(chunks).toString());
  const input = toolArgs.tool_input ?? {};

  // Read uses file_path, Grep uses path and glob, Bash uses command
  const candidates = [input.file_path, input.path, input.glob, input.command];

  // Matches .env and .env.local, but not process.env or .environment
  const envFile = /(^|[^\w.)\]])\.env(?![\w-])/;

  if (candidates.some((value) => value && envFile.test(value))) {
    console.error("You cannot read the .env file");
    process.exit(2);
  }
}

main();
