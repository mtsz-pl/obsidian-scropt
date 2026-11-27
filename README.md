# Scropt

Uruchamiaj skrypty w Obsidianie. Działa tylko na komputerze.

<details>
<summary>Jak to wygląda</summary>
<img src="zrzut.png">
</details>

## Zasada działania

Na każdym bloku `bash`, w prawym górnym rogu pojawia się przycisk uruchamiania. Kliknij, aby uruchomić polecenie; kliknij ponownie, aby je zatrzymać. Wynik pojawia się pod blokiem.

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
make lint # formatuje kod
make build # buduje plugin
make deploy VAULT=/ścieżka/do/skarbca # kopiuje zbudowany plugin do `VAULT/.obsidian/plugins/scropt/`
```
