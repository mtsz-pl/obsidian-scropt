VAULT ?= ../Obsidian/Mateusz
PLUGIN_DIR := $(VAULT)/.obsidian/plugins/scropt
.DEFAULT_GOAL := all

.PHONY: lint build deploy all

lint:
	npm run lint

build:
	npm run build

deploy:
	mkdir -p "$(PLUGIN_DIR)"
	cp main.js manifest.json "$(PLUGIN_DIR)/"

all: lint build deploy
