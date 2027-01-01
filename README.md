# NIVA Classroom

O Level IT study and practice by Paramjeet Singh. This is the GitHub Pages guest edition of the NIVA 25 classroom.

[Student portal](https://niva-o-level-study.amazingborage1.chatgpt.site/login) · [Registration](https://niva-o-level-study.amazingborage1.chatgpt.site/register) · [Faculty](https://niva-o-level-study.amazingborage1.chatgpt.site/faculty)

Choose **Continue as guest** for 216 planned study days, revision, daily checks and practical labs. To go directly to a lesson, append `?day=D110` to the site address. Guest progress clears on reload by default. Enable Keep guest progress on a private browser to retain the last lesson, exercise step, language, bookmarks and practice history. Code and conversations stay temporary. Save your source files before closing the tab. To keep bookmarks or results, sign in to the student portal before starting there. Guest work cannot be transferred.

Study activities include matching, sequencing, Python output prediction, topic flashcards and timed mock papers. Use Practice to change the paper length. Mock paper recovery uses session storage and the original deadline.

## Run locally

Serve this directory with `python3 -m http.server 8000 --bind 127.0.0.1` and visit http://127.0.0.1:8000/ in a modern browser. GitHub Pages uses the root of the main branch. No credentials or build tools are required.

## Scope

The site contains static classroom assets. The managed NIVA service handles authentication, profiles, submitted work, marking and saved progress separately. This repository contains no server credentials, student database or Mac profiles.

Python exercises use Pyodide from jsDelivr on demand. Local Qwen is optional and requires a separate model download of approximately 431 MB on first use. Devices with limited resources may need saved guidance. Always check generated answers. D073–078 include standard CSS exercises while W3.CSS verification is pending. D087 and D088 use fixed AngularJS 1.8.2 exercises with the license included in their HTML. The electronics activities are simulations. Lesson mappings and self-checks are study aids and have not received independent academic sign-off.
