/* Fallback project list - used ONLY when the host has no PHP (or the page is opened as a local file).
   On PHP hosting this file is ignored: the site reads the /projects folders automatically via api/projects.php.
   On a static host, add/remove a project by editing this list (keep the same fields). */
window.PROJECTS_DATA = [
  {
    "title": "Sample Project",
    "category": "branding",
    "catLabel": "Branding",
    "desc": "This is a sample project so you can see how it looks. Delete this folder and add your own projects.",
    "ar": "800/1000",
    "cover": "projects/branding/01-sample-project/cover.jpg",
    "gallery": [
      {
        "src": "projects/branding/01-sample-project/01.jpg"
      },
      {
        "src": "projects/branding/01-sample-project/02.jpg"
      },
      {
        "src": "projects/branding/01-sample-project/03.jpg"
      }
    ]
  }
];
