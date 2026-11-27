import { getLanguage } from "obsidian";

export interface Translations {
	runCommand: string;
	closeOutput: string;
	stopProcess: string;
	exitCode: string;
}

const en: Translations = {
	runCommand: "Run command",
	closeOutput: "Close output",
	stopProcess: "Stop process",
	exitCode: "Exit code:",
};
const pl: Translations = {
	runCommand: "Uruchom polecenie",
	closeOutput: "Zamknij wyjście",
	stopProcess: "Zatrzymaj proces",
	exitCode: "Kod wyjścia:",
};
const translations: Record<string, Translations> = { en, pl };

export function getTranslations(): Translations {
	const language = getLanguage().split("-")[0];

	return translations[language] ?? en;
}
