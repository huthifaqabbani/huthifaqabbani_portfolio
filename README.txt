HUTHIFA QABBANI - PORTFOLIO WEBSITE
===================================

UPLOAD
  Extract the ZIP and upload EVERYTHING (index.html + api, assets, css, js, projects + projects-data.js)
  into your hosting root (public_html / www / htdocs). index.html must stay at the root.

HOW TO ADD A PROJECT  (no code editing)
  1. Open the folder of its category inside  projects/ :
        branding / graphic-design / packaging / social-media / web-app / video
  2. Create ONE new folder for the project, e.g.   projects/packaging/02-luxury-perfume-box/
  3. Put inside it:
        cover.jpg          card image on the grid   (optional - if missing, the first image is used)
        01.jpg 02.jpg ...  the project images, shown top to bottom in this order (any number: 1 or 20+)
        info.txt           optional:  line 1 = project title,  the next lines = description
  4. Upload the folder. The project appears on the site by itself.

HOW TO DELETE A PROJECT
  Delete its folder. That's it.

ORDER
  Projects are sorted by folder name. Put numbers in front (01-, 02-, 03- ...) to control the order.

NAMING RULES (avoids 99% of problems)
  - Use English letters, numbers and - only. No spaces if possible.
  - Hosting is case-sensitive: keep the same letters in file names and extensions.
  - Images: JPG / PNG / WEBP, width 1600-2000px, under ~500KB each for a fast site.
  - Only the 6 category folders above are read. Do not rename them.
  - The folder  projects/branding/01-sample-project  is just a demo: delete it.

HOSTING REQUIREMENT
  Automatic reading of the folders needs PHP (almost every cPanel hosting has it).
  Test: open  yourdomain.com/api/projects.php  -> you should see a text list (JSON).
  If the host has NO PHP (e.g. Netlify / GitHub Pages) the site uses projects-data.js instead:
  edit that file by hand to add/remove projects (same fields as the existing example).

SITE STRUCTURE
  index.html            page          css/style.css   styles          js/main.js   scripts
  api/projects.php      reads the project folders
  projects/             YOUR projects (one folder per project, inside its category folder)
  projects-data.js      fallback list for hosts without PHP
  assets/               logo, section images, contact icons, fonts

LATER
  Facebook / Instagram links: in index.html search for aria-label="Facebook" and aria-label="Instagram"
  and replace href="#" with your profile URLs.
  Google Fonts (Space Grotesk, Plus Jakarta Sans, Caveat) load from the internet.
