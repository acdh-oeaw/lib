import { defineConfig } from "tsdown";

export default defineConfig({
	attw: {
		level: "error",
	},
	clean: true,
	dts: true,
	entry: ["./src/*.ts", "!./src/*.test.ts"],
	format: ["esm"],
	minify: false,
	sourcemap: true,
	treeshake: true,
	unbundle: true,
	tsconfig: "./tsconfig.build.json",
});
