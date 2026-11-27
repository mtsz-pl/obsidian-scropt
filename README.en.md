# Scropt

[Polski](README.md)

Run scripts in Obsidian. Desktop only.

<details>
<summary>What it looks like</summary>
<img src="zrzut.png">
</details>

## How it works

A run button appears in the top-right corner of every `bash` block. Click it to run the command; click again to stop it. Output appears below the block.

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

## Build and install

```sh
make lint # formats the code
make build # builds the plugin
make deploy VAULT=/path/to/vault # copies the built plugin to `VAULT/.obsidian/plugins/scropt/`
```

## Security

**Scropt executes arbitrary shell commands taken from your notes.** There is no confirmation dialog and no sandbox. Only run commands you understand and trust. Commands run with Obsidian's permissions.

## License

MIT. See [LICENSE](LICENSE).

Bundles [ansi-regex](https://github.com/chalk/ansi-regex), MIT © Sindre Sorhus.
