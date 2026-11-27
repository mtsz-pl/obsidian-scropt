import { Plugin, setIcon, type FileSystemAdapter } from "obsidian";
import { spawn, type ChildProcess } from "child_process";
import { getTranslations } from "./i18n";
import { AnsiStripper } from "./ansi";

function resolveShell(command: string): [shell: string, args: string[]] {
	if (process.platform === "win32") return [process.env.ComSpec || "cmd.exe", ["/c", command]];
	return [process.env.SHELL || "/bin/sh", ["-lc", command]];
}

function createButton(cls: string, inset: string, label: string, icon: string): HTMLButtonElement {
	const button = createEl("button");
	button.className = cls + " copy-code-button";
	button.style.setProperty("inset-inline-end", inset);
	button.setAttribute("aria-label", label);
	button.setAttribute("data-tooltip", label);
	button.type = "button";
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
		const button = createButton("run-button", "30px", this.t.runCommand, "terminal");
		button.addEventListener("click", () => {
			const child = this.processes.get(pre);
			if (child) child.kill("SIGTERM");
			else this.runCommand(code, pre, button);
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

	private runCommand(command: string, codeBlock: HTMLElement, button: HTMLButtonElement) {
		this.processes.get(codeBlock)?.kill("SIGTERM");
		this.processes.delete(codeBlock);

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

		const stdout = new AnsiStripper();
		const stderr = new AnsiStripper();

		child.stdout.on("data", (data: Buffer) => {
			code.appendText(stdout.push(data.toString()));
		});

		child.stderr.on("data", (data: Buffer) => {
			code.appendText(stderr.push(data.toString()));
		});

		child.on("error", error => {
			code.appendText(error.message);
		});

		child.on("close", exitCode => {
			if (this.processes.get(codeBlock) === child) {
				this.processes.delete(codeBlock);
				this.setRunButtonState(button, false);
			}
			if (code.textContent && !code.textContent.endsWith("\n")) code.appendText("\n");
			code.appendText(this.t.exitCode(exitCode));
		});
	}
}
