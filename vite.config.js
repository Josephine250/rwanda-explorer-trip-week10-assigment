import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
// This configuration file sets up Vite for a React project with Tailwind CSS. It includes the necessary plugins for React and Tailwind CSS, and configures the testing environment to use Node.js with global variables enabled.
export default defineConfig({
  plugins: [react(), tailwindcss()],
  test: {
    environment: "node",
    globals: true,
  },
});
