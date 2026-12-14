# Makefile do ARA 488 Roleta — Gerador de Senhas em TypeScript.
# Node 22+ com type stripping nativo: sem build, sem dependências.

.PHONY: build test demo grafico serve assets check clean

build:
	./bin/ara488 --version

test:
	node --test tests/*.test.ts

demo:
	./bin/ara488 demo

grafico:
	./bin/ara488 grafico > assets/grafico.svg

serve:
	./bin/ara488 serve

assets:
	python3 tools/gerar_assets.py

check: test
	./bin/ara488 grafico > /tmp/ara488-grafico-check.svg
	diff assets/grafico.svg /tmp/ara488-grafico-check.svg
	./bin/ara488 demo > /dev/null

clean:
	rm -rf node_modules dist
