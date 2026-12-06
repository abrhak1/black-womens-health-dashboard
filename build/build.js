// Compiles src/app.jsx (React + JSX) and injects it into build/template.html -> index.html
// Usage: npm install && npm run build
const fs = require("fs");
const path = require("path");
const ts = require("typescript");

const root = path.join(__dirname, "..");
const source = fs.readFileSync(path.join(root, "src", "app.jsx"), "utf8");
const { outputText } = ts.transpileModule(source, {
  compilerOptions: { jsx: ts.JsxEmit.React, target: ts.ScriptTarget.ES2019 },
});
const template = fs.readFileSync(path.join(__dirname, "template.html"), "utf8");
fs.writeFileSync(path.join(root, "index.html"), template.replace("{{SCRIPT}}", () => outputText));
console.log("Built index.html (" + outputText.length + " chars of script)");
