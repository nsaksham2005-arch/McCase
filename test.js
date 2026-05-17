const { JSDOM } = require("jsdom");
const fs = require("fs");

const html = fs.readFileSync("/Users/saksham/Downloads/McCase/resources.html", "utf8");
const dom = new JSDOM(html, { runScripts: "dangerously" });

dom.window.addEventListener("error", (event) => {
  console.error("Script error:", event.error);
});
