import { StateMergeManager } from "./stateMergeManager.js";

window.addEventListener("DOMContentLoaded", () => {
  const map = document.getElementById("states");
  if (!map) return;
  new StateMergeManager(map);
});