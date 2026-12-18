# Patternify Lab — experimental redesign handover
Prepared 18 December 2026 for Mukeshvel.

## How to use
1. Clone the original repository, Mukeshvel/Patternifylabv1, into a separate working directory. Create a new empty **private** GitHub repository (suggested name: Patternifylab-experiment). Do not initialize it with a README, license, or .gitignore.
2. Inspect the source and its Git history for credentials, personal data, and third-party licensing restrictions before making a copy. If anything sensitive exists, stop and sanitize appropriately; deleting a tracked secret from the working tree does not remove it from history.
3. Point the clone at the new repository, retaining the original remote as read-only upstream for reference, and push the main branch. Verify that the remote named origin is the new repository before any push. Do not push to the original.
4. Extract this zip into a directory named redesign-handover at the root of the experimental clone. Commit the material separately.
5. Open the experimental repository in Google AI Studio using whatever repository-import or source-upload option is available in your account. If the current UI cannot import a repository directly, upload supported source files and the four images separately, or use the package as instructions for another coding agent. Never upload credentials or .env files.
6. Provide MASTER_PROMPT.md as the main instruction. Attach the four individual reference images directly to the model too, so it can see them. Include the other Markdown documents as supporting context.
7. Ask for a baseline inventory and design plan before edits; review the four stage overview designs and one lesson prototype first. Implement and validate in batches. Compare the result with the original before considering any merge.

## Example local Git workflow
Commands assume the original repository and the suggested empty experimental repo exist; change the destination URL if you choose another name.

    git clone https://github.com/Mukeshvel/Patternifylabv1.git Patternifylab-experiment
    cd Patternifylab-experiment
    git remote rename origin upstream
    git remote set-url --push upstream DISABLED
    git remote add origin https://github.com/Mukeshvel/Patternifylab-experiment.git
    git remote -v
    git branch --show-current
    git push -u origin main

This copies main with its history, not issues, PRs, repository settings, secrets, or all ancillary branches and tags. Copy additional branches and tags deliberately only if needed and cleared for sharing; never use --mirror by default.

## Handover documents
- MASTER_PROMPT.md: self-contained guiding instruction to paste into the coding agent.
- PROJECT_CONTEXT.md: purpose and verified baseline.
- DESIGN_SYSTEM.md: reference interpretation, semantic art, typography and colors.
- PAGE_REQUIREMENTS.md: page-by-page user journeys and actual curriculum.
- PROTECTED_FEATURES.md: preservation contract, regression checks and scope boundaries.
- references/: four full-resolution design boards; concept references, not executable UI or proof of algorithm correctness.
- BASELINE.md: inspected repository and known routes.

This is a proposed redesign specification, not a completed application, full code audit, or a cloned repository. The current source is authoritative for actual functionality.
