import { app } from "./app";
import "./ui/styles.css";
const root = document.querySelector<HTMLDivElement>("#app");
if (!root) throw new Error("Application root element was not found.");
app.render(root);
