import { FileSystemAdapter, Plugin, Notice, setIcon } from "obsidian";
import { spawn, type ChildProcess } from "child_process";

export default class Scropt extends Plugin {
	private processes = new Map<HTMLElement, ChildProcess>();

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
		activeDocument.querySelectorAll<HTMLElement>("pre.language-bash").forEach(pre => {
			if (pre.querySelector(".run-button")) return;
			const code = pre.querySelector("code")?.textContent?.trim();
			if (!code) return;
			const button = this.makeButton("run-button", "30px", "Run command", "terminal");
			button.addEventListener("click", () => this.runCommand(code, pre.parentElement!));
			pre.appendChild(button);
		});
	}

	private makeButton(cls: string, inset: string, label: string, icon: string): HTMLButtonElement {
		const button = createEl("button");
		button.className = cls + " copy-code-button";
		button.style.setProperty("inset-inline-end", inset);
		button.setAttribute("aria-label", label);
		button.setAttribute("data-tooltip", label);
		button.type = "button";
		setIcon(button, icon);
		return button;
	}

	private runCommand(command: string, container: HTMLElement) {
		this.processes.get(container)?.kill("SIGTERM");
		this.processes.delete(container);

		container.querySelector("pre.run-output")?.remove();
		const pre = createEl("pre");
		const output = createEl("code");
		pre.appendChild(output);
		pre.className = "run-output";
		output.textContent = "";
		container.appendChild(pre);

		const closeButton = this.makeButton("close-button", "0px", "Close output", "x");
		closeButton.addEventListener("click", () => pre.remove());
		pre.appendChild(closeButton);

		const adapter = this.app.vault.adapter;
		if (!(adapter instanceof FileSystemAdapter)) {
			new Notice("Runsh działa tylko na Obsidian Desktop");
			return;
		}

		const process = spawn("/bin/zsh", ["-lc", command], {
			cwd: adapter.getBasePath(),
			stdio: ["ignore", "pipe", "pipe"]
		});
		this.processes.set(container, process);

		const killButton = this.makeButton("kill-button", "30px", "Kill process", "square");
		pre.appendChild(killButton);

		killButton.addEventListener("click", () => {
			process.kill("SIGTERM");
		});


		process.stdout.on("data", (data: Buffer) => {
			output.textContent += data.toString();
		});

		process.stderr.on("data", (data: Buffer) => {
			output.textContent += data.toString();
		});

		process.on("error", error => {
			output.textContent += error.message;
		});

		process.on("close", code => {
			if (this.processes.get(container) === process) this.processes.delete(container);
			output.textContent += `Exit code: ${code}`;
		});
	}
}
