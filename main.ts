import { FileSystemAdapter, Plugin, Notice, setIcon } from "obsidian";
import { spawn } from "child_process";

export default class Scropt extends Plugin {
	onload() {
		const observer = new MutationObserver(() => this.addRunButtons());
		observer.observe(document.body, { childList: true, subtree: true });
		this.register(() => observer.disconnect());
		this.addRunButtons();
	}

	private addRunButtons() {
		document.querySelectorAll<HTMLElement>("pre.language-bash").forEach(pre => {
			if (pre.querySelector(".run-button")) return;
			const code = pre.querySelector("code")?.textContent?.trim();
			if (!code) return;
			const button = this.makeButton("run-button", "30px", "Run command", "terminal");
			button.addEventListener("click", () => this.runCommand(code, pre.parentElement!));
			pre.appendChild(button);
		});
	}

	private makeButton(cls: string, inset: string, label: string, icon: string): HTMLButtonElement {
		const button = document.createElement("button");
		button.className = cls + " copy-code-button";
		button.style.setProperty("inset-inline-end", inset);
		button.setAttribute("aria-label", label);
		button.setAttribute("data-tooltip", label);
		button.type = "button";
		setIcon(button, icon);
		return button;
	}

	private runCommand(command: string, container: HTMLElement) {
		container.querySelector("pre.run-output")?.remove();
		const pre = document.createElement("pre");
		const output = document.createElement("code");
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

		const killButton = this.makeButton("kill-button", "30px", "Kill process", "square");
		pre.appendChild(killButton);

		killButton.addEventListener("click", () => {
			process.kill("SIGTERM");
		});


		process.stdout.on("data", data => {
			output.textContent += data.toString();
		});

		process.stderr.on("data", data => {
			output.textContent += data.toString();
		});

		process.on("error", error => {
			output.textContent += error.message;
		});

		process.on("close", code => {
			output.textContent += `Exit code: ${code}`;
		});
	}
}
