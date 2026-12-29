export type JsonYamlMode = 'json-to-yaml' | 'yaml-to-json';

export const JSON_YAML_EXAMPLES: Record<JsonYamlMode, string> = {
	'json-to-yaml': `{
  "name": "web",
  "image": "node:22-alpine",
  "ports": ["3000:3000"],
  "environment": {
    "NODE_ENV": "production",
    "DEBUG": "no"
  }
}`,
	'yaml-to-json': `x-defaults: &defaults
  restart: always
  networks: [internal]

services:
  web:
    <<: *defaults
    image: node:22-alpine
    ports:
      - "3000:3000"
  db:
    <<: *defaults
    image: postgres:17
`
};

export const jsonYamlState = $state({
	input: '',
	mode: 'json-to-yaml' as JsonYamlMode,
	indent: 2
});
