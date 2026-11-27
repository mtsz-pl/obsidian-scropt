VAULT ?= ../Obsidian/Mateusz
PLUGIN_DIR := $(VAULT)/.obsidian/plugins/scropt

.PHONY: all

all:
	npm run lint
	npm run build
	mkdir -p "$(PLUGIN_DIR)"
	cp main.js manifest.json "$(PLUGIN_DIR)/"
