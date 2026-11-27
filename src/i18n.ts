import { getLanguage } from "obsidian";

export interface Translations {
	runCommand: string;
	closeOutput: string;
	stopProcess: string;
	exitCode: (code: number | null) => string;
}

const en: Translations = {
	runCommand: "Run command",
	closeOutput: "Close output",
	stopProcess: "Stop process",
	exitCode: code => `Exit code: ${code}`,
};

const pl: Translations = {
	runCommand: "Uruchom polecenie",
	closeOutput: "Zamknij wyjście",
	stopProcess: "Zatrzymaj proces",
	exitCode: code => `Kod wyjścia: ${code}`,
};

const translations: Record<string, Translations> = { en, pl };

export function getTranslations(): Translations {
	const language = getLanguage().split("-")[0];
	return translations[language] ?? en;
}
