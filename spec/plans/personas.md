# Personas — Epic 737: Welcome Home Page with Info Page Navigation

## Site Visitor

- **Who**: anyone who opens the site in a browser (current Chrome, Edge or Firefox).
- **Goal**: land on the home page, open one of the three information pages, and get back home.
- **Characteristics**: uses a mouse or the keyboard alone; may rely on clear headings, descriptive
  link text and visible focus (WCAG 2.1 AA basics).
- **Needs**: a clear "Welcome User" greeting, an obvious list of where to go, and an obvious way back.
- **Stories**: 2.1, 2.2, 3.1, 3.2, 3.3

## Developer / Tester

- **Who**: a developer or Verification Engineer who runs the site on their own machine, including to
  point Novus automated tests at it.
- **Goal**: start the site on localhost with one command and trust it to serve only the site's files.
- **Characteristics**: comfortable with a terminal and `npm`; may change the port with `PORT`.
- **Needs**: a predictable address (`127.0.0.1:3000`), safe refusal of anything that is not a site
  file, and standard security headers.
- **Stories**: 1.1, 1.2, 1.3
