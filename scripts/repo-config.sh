# shellcheck shell=bash
# Per-app settings for the CI workflows and agent scripts. Fill these in when you start an app
# from the template (docs/template-setup.md). An empty value turns off the feature that needs it,
# so CI passes on a fresh copy before any of this exists.
#
# Sourced by scripts/*.sh and .github/workflows/*.yml; keep it to plain KEY=value lines, and quote
# values with spaces.
#
# In the template repository itself, leave every id below empty: copies start from this file, and
# `yarn init-app` blanks them anyway so a copy never posts to another repo's board or sites.

# Shown in PR preview names in Expo Go ("MyApp #12 · add-login") and on the preview sites.
APP_DISPLAY_NAME="MyApp"

# GitHub Projects (v2) board that `status/*` labels move cards on (.github/workflows/board-status.yml).
# PROJECT_OWNER_TYPE is `users` for a personal board or `orgs` for an organization's.
PROJECT_OWNER_TYPE=users
PROJECT_OWNER=
PROJECT_NUMBER=

# Amplify Hosting app that builds `main` and PR previews (amplify.yml). The id is the `d…` part of
# https://main.<id>.amplifyapp.com. Needed for Expo Go previews (app-preview.yml).
AMPLIFY_APP_ID=

# Amplify Hosting URL serving the `storybook` branch, e.g. https://storybook.<id>.amplifyapp.com
# (a second Amplify app, or a second branch of the same one). Needed for Storybook previews.
STORYBOOK_URL=
