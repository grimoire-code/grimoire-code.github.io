# Consignes pour les agents (Codex et autres)

## Commits, PR et signatures

- N'ajoute jamais de signature ni de mention d'outil d'IA : pas de ligne `Co-Authored-By` pour un assistant, pas de « Generated with … », pas d'emoji robot, ni dans les commits, ni dans les descriptions de PR, ni dans les fichiers.
- Les commits sont signés par leur auteur humain uniquement.
- Le hook `.githooks/commit-msg` retire ces lignes automatiquement. Après un clone, active-le avec `git config core.hooksPath .githooks`.
- Messages de commit en français, au format conventionnel (`docs(ideation): …`, `feat(site): …`).
