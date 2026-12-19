// Zero-dependency build: copy src/ to dist/ for Amplify Hosting.
import { cp, rm, mkdir } from "node:fs/promises";

await rm("dist", { recursive: true, force: true });
await mkdir("dist", { recursive: true });
await cp("src", "dist", { recursive: true });
console.log("Built dist/ from src/");
