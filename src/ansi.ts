const ESC = String.fromCharCode(27);

const ANSI_PATTERN = new RegExp(
	`${ESC}(?:\\[[0-?]*[ -/]*[@-~]|\\][^${ESC}\\u0007]*(?:\\u0007|${ESC}\\\\)|[@-_])`,
	"g"
);

const PARTIAL_CSI = new RegExp(`^${ESC}\\[[0-?]*[ -/]*$`);
const PARTIAL_OSC = new RegExp(`^${ESC}\\][^${ESC}\\u0007]*$`);

function isIncompleteSequence(sequence: string): boolean {
	return sequence === ESC
		|| PARTIAL_CSI.test(sequence)
		|| PARTIAL_OSC.test(sequence);
}

export class AnsiStripper {
	private pending = "";

	push(chunk: string): string {
		let text = this.pending + chunk;
		this.pending = "";

		const escape = text.lastIndexOf(ESC);
		if (escape !== -1 && isIncompleteSequence(text.slice(escape))) {
			this.pending = text.slice(escape);
			text = text.slice(0, escape);
		}

		return text.replace(ANSI_PATTERN, "");
	}
}
