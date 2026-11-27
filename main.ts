import { FileSystemAdapter, Plugin, Notice, setIcon } from "obsidian";
import { spawn, type ChildProcess } from "child_process";
import { getTranslations } from "./i18n";
import { AnsiStripper } from "./ansi";

function resolveShell(command: string): [shell: string, args: string[]] {
	if (process.platform === "win32") {
		return [process.env.ComSpec || "cmd.exe", ["/c", command]];
	}
	return [process.env.SHELL || "/bin/sh", ["-lc", command]];
}

function makeButton(cls: string, inset: string, label: string, icon: string): HTMLButtonElement {
	const button = createEl("button");
	button.className = cls + " copy-code-button";
	button.style.setProperty("inset-inline-end", inset);
	button.setAttribute("aria-label", label);
	button.setAttribute("data-tooltip", label);
	button.type = "button";
	setIcon(button, icon);
	return button;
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
		for (const process of this.processes.values()) process.kill("SIGTERM");
		this.processes.clear();
	}

	private addRunButtons() {
		activeDocument
			.querySelectorAll<HTMLElement>("pre.language-bash")
			.forEach(this.addRunButton);
	}

	private addRunButton = (pre: HTMLElement) => {
		if (pre.querySelector(".run-button")) return;
		const code = pre.querySelector("code")?.textContent?.trim() ?? "";
		const container = pre.parentElement!;
		const button = makeButton("run-button", "30px", this.t.runCommand, "terminal");
		button.addEventListener("click", () => {
			const child = this.processes.get(container);
			if (child) {
				child.kill("SIGTERM");
			} else {
				this.runCommand(code, container, button);
			}
		});
		pre.appendChild(button);
	};

	private setRunButtonState(button: HTMLButtonElement, running: boolean) {
		const label = running ? this.t.stopProcess : this.t.runCommand;
		button.setAttribute("aria-label", label);
		button.setAttribute("data-tooltip", label);
		button.empty();
		setIcon(button, running ? "square" : "terminal");
	}

	private runCommand(command: string, container: HTMLElement, button: HTMLButtonElement) {
		this.processes.get(container)?.kill("SIGTERM");
		this.processes.delete(container);

		container.querySelector("pre.run-output")?.remove();
		const pre = createEl("pre");
		const output = createEl("code");
		pre.appendChild(output);
		pre.className = "run-output";
		output.textContent = "";
		container.appendChild(pre);

		const closeButton = makeButton("close-button", "0px", this.t.closeOutput, "x");
		closeButton.addEventListener("click", () => pre.remove());
		pre.appendChild(closeButton);

		const adapter = this.app.vault.adapter;
		if (!(adapter instanceof FileSystemAdapter)) {
			new Notice(this.t.desktopOnly);
			return;
		}

		const [shell, args] = resolveShell(command);

		const child = spawn(shell, args, {
			cwd: adapter.getBasePath(),
			stdio: ["ignore", "pipe", "pipe"]
		});
		this.processes.set(container, child);
		this.setRunButtonState(button, true);

		const stdout = new AnsiStripper();
		const stderr = new AnsiStripper();

		child.stdout.on("data", (data: Buffer) => {
			output.textContent += stdout.push(data.toString());
		});

		child.stderr.on("data", (data: Buffer) => {
			output.textContent += stderr.push(data.toString());
		});

		child.on("error", error => {
			output.textContent += error.message;
		});

		child.on("close", code => {
			if (this.processes.get(container) === child) {
				this.processes.delete(container);
				this.setRunButtonState(button, false);
			}
			if (output.textContent && !output.textContent.endsWith("\n")) output.textContent += "\n";
			output.textContent += this.t.exitCode(code);
		});
	}
}
