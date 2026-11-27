# Scropt

[English](README.md)

Uruchamiaj skrypty w Obsidianie. Działa tylko na komputerze.

<details>
<summary>Jak to wygląda</summary>
<img src="zrzut.png">
</details>

## Zasada działania

Na każdym bloku `bash`, w prawym górnym rogu pojawia się przycisk uruchamiania. Kliknij, aby uruchomić polecenie; kliknij ponownie, aby je zatrzymać. Zatrzymanie kończy polecenie i jego procesy potomne. Wynik pojawia się pod blokiem.

````md
```bash
words=("to" "kto" "tutaj" "jest" "synem" "kogo?")
i=0
for word in "${words[@]}"; do
	printf "%*s%s\n" "$((i * 2))" "" "$word"
	((i++))
	sleep 0.3
done
```
````

## Budowanie i instalacja

```sh
make build # buduje plugin
make deploy VAULT=/ścieżka/do/skarbca # kopiuje zbudowany plugin do `VAULT/.obsidian/plugins/scropt/`
```

## Bezpieczeństwo

**Scropt wykonuje dowolne polecenia powłoki pochodzące z notatek.** Nie ma okna potwierdzenia ani piaskownicy. Uruchamiaj tylko polecenia, które rozumiesz i którym ufasz. Polecenia działają z uprawnieniami Obsidiana.

## Lustrzane kopie

To repozytorium jest źródłem prawdy i jest kopiowane do [GitHub](https://github.com/mtsz-pl/obsidian-scropt) za pomocą mechanizmu push mirror Codeberg. Wydania na GitHubie służą do dystrybucji w Obsidianie.

## Licencja

MIT. Zobacz [LICENSE](LICENSE).

Wtyczka zawiera [ansi-regex](https://www.npmjs.com/package/ansi-regex), MIT © Sindre Sorhus, oraz [tree-kill](https://www.npmjs.com/package/tree-kill), MIT © Peter Krumins.
