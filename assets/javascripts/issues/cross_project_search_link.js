// Path pattern:       /projects/[^/]+(/issues(|/gantt|/calendar|)|/issue_note_list)$
// Insertion position: Head of all pages
// Type:               JavaScript
// Comment:            Adds a cross project search link to the issue query form
addEventListener("DOMContentLoaded", () => {
  const queryForm = document.querySelector("#query_form");
  if (!queryForm) return;
  if (!document.querySelector("body[class*='project-']")) return;

  if (!document.querySelector("#cross-project-search-link-style")) {
    const style = document.createElement("style");
    style.id = "cross-project-search-link-style";
    style.textContent = `
      #query_form_with_buttons .search-across-all-projects {
        cursor: pointer;
        margin-right: 1em;
      }

      h2:has(#query_form_open_button) + #query_form #query_form_with_buttons .search-across-all-projects {
        position: absolute;
        left: 20px;
      }

      @media screen and (max-width: 899px) {
        #query_form_with_buttons .search-across-all-projects {
          position: static !important;
        }
      }
    `;
    document.head.appendChild(style);
  }

  const i18nAll = {
    en: {
      crossProjectSearch: "Cross Project Search",
      crossProjectSearchDescription:
        "Apply current search conditions across all projects",
    },
    ja: {
      crossProjectSearch: "プロジェクト横断検索",
      crossProjectSearchDescription:
        "現在の検索条件をプロジェクトを横断して適用します",
    },
  };
  const i18n = { ...i18nAll["en"], ...i18nAll[document.documentElement.lang] };

  const applicationScript = document.querySelector(
    "head script[src*='/assets/application-'], " +
      "head script[src*='/assets/application.js'], " +
      "head script[src*='/javascripts/application.js']",
  );
  const applicationScriptSrc = applicationScript?.getAttribute("src");
  const homeUrl =
    (applicationScriptSrc?.match(/^(.*?)(?:\/(?:assets|javascripts)\/)/)?.[1] ||
      "") + "/";
  const svgIcons = new (class SVGIcons {
    constructor() {
      const extractedPath = this.#extractIconPath();
      this.basePath = extractedPath ? homeUrl + extractedPath : null;
    }
    #extractIconPath() {
      const elem = document.querySelector(
        "use[href*='/assets/icons-'][href*='.svg#']",
      );
      const match =
        elem
          ?.getAttribute("href")
          ?.match(/\/(assets\/icons-[a-f0-9]+\.svg)#/) || null;
      return match ? match[1] : null;
    }
    generateSvgIconTag(key, size = 18) {
      if (!this.basePath) return null;
      const svgNamespace = "http://www.w3.org/2000/svg";
      const svg = document.createElementNS(svgNamespace, "svg");
      svg.setAttribute("class", `s${size} icon-svg`);
      svg.setAttribute("aria-hidden", "true");

      const use = document.createElementNS(svgNamespace, "use");
      use.setAttribute("href", `${this.basePath}#${key}`);
      svg.appendChild(use);
      return svg;
    }
    get magnifier() {
      return this.generateSvgIconTag("icon--search", 18);
    }
  })();

  function prependCrossProjectSearchLink() {
    if (
      document.querySelector(
        "#query_form_with_buttons .search-across-all-projects",
      )
    )
      return;

    const crossProjectsSearchLink = document.createElement("a");
    crossProjectsSearchLink.classList.add("search-across-all-projects", "icon");
    crossProjectsSearchLink.textContent = i18n.crossProjectSearch;
    crossProjectsSearchLink.setAttribute(
      "title",
      i18n.crossProjectSearchDescription,
    );
    crossProjectsSearchLink.addEventListener("click", () => {
      location.href = location.href.replace(/(\/projects\/.+\/)/, "/");
    });
    if (svgIcons.magnifier) {
      crossProjectsSearchLink.prepend(svgIcons.magnifier);
    } else {
      crossProjectsSearchLink.classList.add("icon-magnifier");
    }

    const queryButtons = document.querySelector(
      "#query_form_with_buttons>.buttons",
    );
    queryButtons?.prepend(crossProjectsSearchLink);
  }

  // Initial invocation to prepend the cross project search link
  prependCrossProjectSearchLink();

  new MutationObserver((mutations) => {
    mutations.forEach((mutation) => {
      if (mutation.addedNodes.length > 0) {
        prependCrossProjectSearchLink();
      }
    });
    prependCrossProjectSearchLink();
  }).observe(queryForm, { childList: true });
});
