import { Plugin, setIcon, setTooltip, type FileSystemAdapter } from "obsidian";
import { spawn, type ChildProcess } from "child_process";
import { getTranslations } from "./i18n";
import ansiRegex from "ansi-regex";
import treeKill from "tree-kill";

const ANSI_PATTERN = ansiRegex();
const MAX_LINES = 100;

function appendOutput(code: HTMLElement, text: string): void {
	const plain = text.replace(ANSI_PATTERN, "").replace(/\r\n/g, "\n");

	if (plain.includes("\r")) {
		const parts = plain.split("\r");
		let rendered = (code.textContent ?? "") + parts[0];

		for (let i = 1; i < parts.length; i++) {
			const start = rendered.lastIndexOf("\n") + 1;
			rendered = rendered.slice(0, start) + parts[i];
		}

		code.setText(rendered);
	} else {
		code.appendText(plain);
	}

	const output = code.textContent ?? "";
	const lines = output.split("\n");
	const limit = output.endsWith("\n") ? MAX_LINES + 1 : MAX_LINES;

	if (lines.length > limit) code.setText(lines.slice(-limit).join("\n"));
}

function killProcess(child: ChildProcess): void {
	const pid = child.pid;

	if (!pid) return;

	treeKill(pid, "SIGTERM", () => { });
	window.setTimeout(() => treeKill(pid, "SIGKILL", () => { }), 2000);
}

function resolveShell(command: string): [shell: string, args: string[]] {
	if (process.platform === "win32") return [process.env.ComSpec || "cmd.exe", ["/c", command]];

	return [process.env.SHELL || "/bin/sh", ["-lc", command]];
}

function createButton(cls: string, inset: string, label: string, icon: string): HTMLButtonElement {
	const button = createEl("button");

	button.className = cls + " copy-code-button";
	button.style.setProperty("inset-inline-end", inset);
	button.type = "button";
	setTooltip(button, label);
	setIcon(button, icon);

	return button;
}

function createOutput(closeLabel: string): { container: HTMLPreElement; code: HTMLElement } {
	const container = createEl("pre", { cls: "run-output" });
	const code = container.createEl("code");
	const closeButton = createButton("close-button", "0px", closeLabel, "x");

	closeButton.addEventListener("click", () => container.remove());
	container.appendChild(closeButton);

	return { container, code };
}

export default class Scropt extends Plugin {
	private processes = new Map<HTMLElement, ChildProcess>();

	private readonly t = getTranslations();

	onload() {
		const observer = new MutationObserver(() => this.addRunButtons());

		observer.observe(activeDocument.body, { childList: true, subtree: true });
		this.register(() => observer.disconnect());
		this.addRunButtons();
	}

	onunload() {
		for (const process of this.processes.values()) killProcess(process);
		this.processes.clear();
	}

	private addRunButtons() {
		activeDocument
			.querySelectorAll<HTMLElement>("pre.language-bash")
			.forEach(this.addRunButton);
	}

	private addRunButton = (pre: HTMLElement) => {
		if (pre.querySelector(".run-button")) return;
		const code = pre.querySelector("code")?.textContent ?? "";
		const button = createButton("run-button", "30px", this.t.runCommand, "terminal");

		button.addEventListener("click", () => {
			const child = this.processes.get(pre);

			if (child) killProcess(child);
			else this.runCommand(code, pre, button);
		});
		pre.appendChild(button);
	};

	private setRunButtonState(button: HTMLButtonElement, running: boolean) {
		const label = running ? this.t.stopProcess : this.t.runCommand;

		setTooltip(button, label);
		button.empty();
		setIcon(button, running ? "square" : "terminal");
	}

	private runCommand(command: string, codeBlock: HTMLElement, button: HTMLButtonElement) {
		const previous = codeBlock.nextElementSibling;

		if (previous?.matches("pre.run-output")) previous.remove();
		const { container, code } = createOutput(this.t.closeOutput);

		codeBlock.insertAdjacentElement("afterend", container);
		const adapter = this.app.vault.adapter as FileSystemAdapter;
		const [shell, args] = resolveShell(command);
		const child = spawn(shell, args, {
			cwd: adapter.getBasePath(),
			stdio: ["ignore", "pipe", "pipe"]
		});

		this.processes.set(codeBlock, child);
		this.setRunButtonState(button, true);
		child.stdout.on("data", (data: Buffer) => {
			appendOutput(code, data.toString());
		});
		child.stderr.on("data", (data: Buffer) => {
			appendOutput(code, data.toString());
		});
		child.on("error", error => {
			appendOutput(code, error.message);
		});
		child.on("close", exitCode => {
			this.processes.delete(codeBlock);
			this.setRunButtonState(button, false);
			if (code.textContent && !code.textContent.endsWith("\n")) appendOutput(code, "\n");
			appendOutput(code, `${this.t.exitCode} ${exitCode}`);
		});
	}
}
