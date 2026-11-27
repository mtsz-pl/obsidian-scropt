VAULT ?= ../Obsidian/Mateusz
PLUGIN_DIR := $(VAULT)/.obsidian/plugins/scropt
.DEFAULT_GOAL := all

.PHONY: build deploy all github

build:
	npm run build

deploy:
	mkdir -p "$(PLUGIN_DIR)"
	cp main.js manifest.json "$(PLUGIN_DIR)/"

all: build deploy

github:
	git fetch github
	git push --force-with-lease github main
	git push github --tags
