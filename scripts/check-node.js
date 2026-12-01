// Runs before `npm install` and stops early with a clear message
// if the Node.js version is not supported (instead of a confusing native build error).
const major = Number(process.versions.node.split(".")[0]);
const MIN = 20;
const MAX = 26;

if (major < MIN || major > MAX) {
  console.error(`\n[setup] This project supports Node.js ${MIN}-${MAX}. You have ${process.version}.`);
  console.error("[setup] Please switch Node versions (for example with nvm or fnm) and run npm install again.\n");
  process.exit(1);
}
