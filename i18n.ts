import { getLanguage } from "obsidian";

export interface Translations {
	runCommand: string;
	closeOutput: string;
	killProcess: string;
	desktopOnly: string;
	exitCode: (code: number | null) => string;
}

const en: Translations = {
	runCommand: "Run command",
	closeOutput: "Close output",
	killProcess: "Kill process",
	desktopOnly: "Scropt works only on Obsidian Desktop.",
	exitCode: code => `Exit code: ${code}`,
};

const pl: Translations = {
	runCommand: "Uruchom polecenie",
	closeOutput: "Zamknij wyjście",
	killProcess: "Zatrzymaj proces",
	desktopOnly: "Scropt działa tylko na Obsidian Desktop.",
	exitCode: code => `Kod wyjścia: ${code}`,
};

const translations: Record<string, Translations> = { en, pl };

export function getTranslations(): Translations {
	const language = getLanguage().split("-")[0];
	return translations[language] ?? en;
}
