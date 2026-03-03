const { execSync } = require("child_process");

const platform = process.platform;

// Get the command type from process.argv, e.g., "dev", "build", "preview"
const command = process.argv[2];

if (!command) {
  console.error("Please provide a command: dev, build, or preview");
  process.exit(1);
}

try {
  if (platform === "win32") {
    console.log(`Running Windows ${command} command...`);
    // Windows commands using concurrently
    if (command === "dev") {
      execSync('concurrently "yarn workspace ai4wms-inbound run dev" "yarn workspace ai4wms-outbound run dev" "yarn workspace ai4wms run dev"', { stdio: "inherit" });
    } else if (command === "build") {
      execSync('concurrently "yarn workspace ai4wms-shared run build" "yarn workspace ai4wms-inbound run build" "yarn workspace ai4wms-outbound run build" "yarn workspace ai4wms run build"', { stdio: "inherit" });
    } else if (command === "preview") {
      execSync('concurrently "yarn workspace ai4wms-inbound run preview" "yarn workspace ai4wms-outbound run preview" "yarn workspace ai4wms run preview"', { stdio: "inherit" });
    }

  } else if (platform === "darwin") {
    console.log(`Running macOS ${command} command...`);
    // Mac commands using & and sleep
    if (command === "dev") {
      execSync('yarn workspace ai4wms-inbound run dev & yarn workspace ai4wms-outbound run dev & sleep 3 && yarn workspace ai4wms run dev', { stdio: "inherit" });
    } else if (command === "build") {
      execSync('yarn workspace ai4wms-shared run build && yarn workspace ai4wms-inbound run build && yarn workspace ai4wms-outbound run build && yarn workspace ai4wms run build', { stdio: "inherit" });
    } else if (command === "preview") {
      execSync('yarn workspace ai4wms-inbound run preview & yarn workspace ai4wms-outbound run preview & yarn workspace ai4wms run preview', { stdio: "inherit" });
    }

  } else {
    console.log("Unsupported OS:", platform);
  }
} catch (err) {
  console.error(`Error running ${command}:`, err);
  process.exit(1);
}
