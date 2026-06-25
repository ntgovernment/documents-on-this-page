// Document Scanner - Auto-generates document summary from page content

function initDocumentScanner() {
  console.log("Document scanner: Initializing...");

  // Map file extensions to Font Awesome icon classes
  const iconMap = {
    pdf: "fa-file-pdf",
    doc: "fa-file-word",
    docx: "fa-file-word",
    xls: "fa-file-excel",
    xlsx: "fa-file-excel",
    ppt: "fa-file-powerpoint",
    pptx: "fa-file-powerpoint",
  };

  function clearLinkHighlights() {
    document
      .querySelectorAll(".document-summary-link-highlight")
      .forEach((element) => {
        if (element.dataset.originalHtml) {
          element.innerHTML = element.dataset.originalHtml;
          delete element.dataset.originalHtml;
        }
        element.classList.remove("document-summary-link-highlight");
        if (element.dataset.originalTextDecoration !== undefined) {
          element.style.textDecoration = element.dataset.originalTextDecoration;
          delete element.dataset.originalTextDecoration;
        }
      });
  }

  function highlightLink(targetLink) {
    clearLinkHighlights();

    targetLink.classList.add("document-summary-link-highlight");

    const originalHTML = targetLink.innerHTML;
    targetLink.dataset.originalHtml = originalHTML;
    targetLink.dataset.originalTextDecoration = targetLink.style.textDecoration;
    targetLink.style.textDecoration = "none";

    targetLink.innerHTML = `<span style="border-bottom: 4px var(--clr-border-strong-02, #102040) solid; flex-direction: column; justify-content: flex-start; align-items: flex-start; display: inline-flex">
    <span style="align-self: stretch; padding-left: 2px; padding-right: 2px; background: var(--clr-focus-focus, #88BC88); overflow: hidden; justify-content: center; align-items: center; display: inline-flex">
        <span style="color: var(--clr-text-default, #102040); font-size: 16px; font-family: Roboto; font-weight: 400; line-height: 24px; word-wrap: break-word">${originalHTML}</span>
    </span>
</span>`;

    targetLink.focus({ preventScroll: true });
    targetLink.addEventListener("blur", clearLinkHighlights, { once: true });
  }

  function trackViewOnPageClick(viewLink, targetId, targetFound) {
    const eventPayload = {
      target_id: targetId,
      target_found: targetFound,
      link_text: (viewLink.textContent || "").trim(),
      link_url: viewLink.getAttribute("href") || "",
      page_location: window.location.href,
    };

    if (typeof window.gtag === "function") {
      window.gtag("event", "view_on_page_click", eventPayload);
      return;
    }

    if (Array.isArray(window.dataLayer)) {
      window.dataLayer.push({
        event: "view_on_page_click",
        ...eventPayload,
      });
    }
  }

  function trackDocumentTitleClick(titleLink) {
    const eventPayload = {
      title_text: (titleLink.textContent || "").trim(),
      link_url: titleLink.getAttribute("href") || "",
      page_location: window.location.href,
    };

    if (typeof window.gtag === "function") {
      window.gtag("event", "document_title_click", eventPayload);
      return;
    }

    if (Array.isArray(window.dataLayer)) {
      window.dataLayer.push({
        event: "document_title_click",
        ...eventPayload,
      });
    }
  }

  function extractAssetIdFromHref(href) {
    if (!href) {
      return "";
    }

    // Matches /__data/assets/{type}/{sequence}/{assetId}/{filename}
    const assetMatch = href.match(
      /\/__data\/assets\/[^/]+\/[^/]+\/(\d+)(?:\/|$|[?#])/i,
    );
    return assetMatch ? assetMatch[1] : "";
  }

  // Find all links in main content area (before related documents section)
  const contentMain = document.querySelector(".ntgc-content-main");
  const relatedDocsSection = document.getElementById("related-documents");

  if (!contentMain) {
    console.warn("Document scanner: .ntgc-content-main container not found");
    return;
  }

  const allLinks = contentMain.querySelectorAll("a[href]");
  const documents = [];

  allLinks.forEach((link) => {
    // Stop if we've reached the related documents section
    if (
      relatedDocsSection &&
      relatedDocsSection.compareDocumentPosition(link) &
        Node.DOCUMENT_POSITION_FOLLOWING
    ) {
      return;
    }

    const href = link.getAttribute("href");
    if (!href) return;

    // Check if link is to a document file - more flexible detection
    // Check both URL extension AND link text for document type hints
    const extMatch =
      href.match(/\.(pdf|docx?|xlsx?|pptx?)(?:\?|#|$)/i) ||
      href.match(/\/(pdf|docx?|xlsx?|pptx?)\//) ||
      href.match(/\/(pdf|docx?|xlsx?|pptx?)\//i);
    const linkText = link.textContent.toUpperCase();
    const hasDocTypeInText = /\b(PDF|DOCX?|XLSX?|PPTX?)\b/.test(linkText);

    if (!extMatch && !hasDocTypeInText) return;

    let extension = "";
    if (extMatch) {
      extension = extMatch[1].toLowerCase();
    } else if (hasDocTypeInText) {
      // Extract from text if in text but not URL
      const textMatch = linkText.match(/\b(PDF|DOC|DOCX|XLS|XLSX|PPT|PPTX)\b/);
      extension = textMatch ? textMatch[1].toLowerCase() : "";
    }

    // Extract title from link text (remove file size and extension info)
    let title = link.textContent.trim();
    // Remove "PDF (123 KB)" or similar patterns
    title = title.replace(/\s*(PDF|DOCX?|XLSX?|PPTX?)\s*\([^)]+\)\s*$/gi, "");
    title = title.replace(
      /\s*(PDF|DOCX?|XLSX?|PPTX?)\s*\|\s*[\d.]+\s*(KB|MB|GB)\s*$/gi,
      "",
    );
    title = title.trim();
    // Capitalize first letter
    title = title.charAt(0).toUpperCase() + title.slice(1);

    // Extract file size from link text or from ntgc-card__file-type span
    let fileSize = "";
    let fileType = extension.toUpperCase();

    // Check if link is inside an au-card with ntgc-card__file-type span
    const card = link.closest(".au-card");
    const fileTypeSpan = card?.querySelector(".ntgc-card__file-type");

    if (fileTypeSpan) {
      // Parse "363.1 kb | PDF" format
      const fileTypeText = fileTypeSpan.textContent.trim();
      const sizeTypeMatch = fileTypeText.match(
        /([\d.]+)\s*(kb|mb|gb)\s*\|\s*(pdf|docx?|xlsx?|pptx?)/i,
      );
      if (sizeTypeMatch) {
        fileSize = sizeTypeMatch[1] + " " + sizeTypeMatch[2].toUpperCase();
        fileType = sizeTypeMatch[3].toUpperCase();
      }
    } else {
      // Fallback: extract from link text
      const linkTextPlain = link.textContent;
      const sizeMatch = linkTextPlain.match(
        /\(?\s*([\d.]+)\s*(KB|MB|GB)\s*\)?/i,
      );
      if (sizeMatch) {
        fileSize = sizeMatch[1] + " " + sizeMatch[2].toUpperCase();
      }
    }

    // Extract description from the sentence containing the link
    let description = "";
    const parentP = link.closest("p");
    if (parentP) {
      // Get paragraph text and clean file size patterns first
      let text = parentP.textContent
        .replace(/\s*(PDF|DOCX?|XLSX?|PPTX?)\s*\([^)]+\)/gi, "") // Remove file size patterns
        .replace(/\s+/g, " ") // Normalize whitespace
        .trim();

      // Split into sentences (handle periods in numbers by using lookahead)
      const sentences = text.match(/[^.!?]+[.!?]+/g) || [text];

      // Find the sentence containing the document title
      const sentenceWithLink = sentences.find((s) =>
        s.toLowerCase().includes(title.toLowerCase()),
      );

      description = sentenceWithLink ? sentenceWithLink.trim() : text;
    }

    // Get icon class
    const iconClass = iconMap[extension] || "fa-file";

    // Format file info (use fileType extracted from card span if available)
    const fileInfo = fileSize ? `${fileType} | ${fileSize}` : fileType;
    const assetId = extractAssetIdFromHref(href);
    const sourceAnchorId =
      link.id ||
      (assetId
        ? `document-summary-source-${assetId}`
        : `document-summary-source-${documents.length + 1}`);
    if (!link.id) {
      link.id = sourceAnchorId;
    }

    documents.push({
      title,
      href,
      iconClass,
      fileInfo,
      description,
      sourceAnchorId,
    });
  });

  // Generate HTML markup
  if (documents.length === 0) {
    console.warn(
      "Document scanner: No documents found. Links checked:",
      allLinks.length,
    );
    return;
  }

  console.log("Document scanner: Found " + documents.length + " documents");

  documents.sort((a, b) =>
    a.title.localeCompare(b.title, undefined, { sensitivity: "base" }),
  );

  // Resolve the target container before rendering so display options can be read from data attributes.
  let container = document.querySelector(".document-summary");
  if (!container) {
    container = document.querySelector("#document-summary");
  }

  const descriptionOptionTokens = (
    container?.getAttribute("data-description-options") || ""
  )
    .toLowerCase()
    .split(/[\s,]+/)
    .map((token) => token.trim())
    .filter(Boolean);

  const showDescriptions =
    descriptionOptionTokens.includes("show-descriptions");

  const documentCards = documents
    .map(
      (doc) => `
  <div style="width: 100%; flex-direction: column; justify-content: flex-start; align-items: flex-start; gap: 8px; display: inline-flex">
    <div style="width: 100%; justify-content: space-between; align-items: flex-start; display: inline-flex">
      <div style="padding: 8px; background: var(--clr-bg-shade, #F5F5F7); justify-content: flex-start; align-items: center; gap: 10px; display: flex">
        <div style="width: 32px; height: 32px; position: relative; overflow: hidden">
          <span class="fal ${doc.iconClass}" style="width: 20px; height: 26.67px; left: 6.67px; top: 2.67px; position: absolute; display: flex; align-items: center; justify-content: center; font-size: 20px;"></span>
        </div>
      </div>
      <div style="flex-direction: column; justify-content: flex-start; align-items: flex-start; gap: 4px; display: inline-flex; flex: 1; padding: 0 12px;">
        <div style="justify-content: center; align-items: center; gap: 10px; display: inline-flex">
          <a class="document__title" href="${doc.href}" style="color: var(--clr-link-default, #1F1F5F); font-size: 16px; font-weight: 700; text-decoration: underline; line-height: 24px; word-wrap: break-word;">${doc.title}</a>
          </div>
          <div style="align-self: stretch; color: var(--clr-text-default, #1F1E27); font-size: 14px; font-weight: 400; line-height: 20px; word-wrap: break-word;${showDescriptions ? "" : " display: none;"}">${doc.description}</div>
        
        
        <div style="align-self: stretch; color: var(--clr-text-muted, #666774); font-size: 14px; font-weight: 400; line-height: 20px; word-wrap: break-word;">${doc.fileInfo}</div>
        <a class="document__view-on-page" href="#${doc.sourceAnchorId}" data-target-id="${doc.sourceAnchorId}" style="color: var(--clr-link-default, #1F1F5F); font-size: 12px; font-weight: 400; text-decoration: underline; line-height: 18px; word-wrap: break-word;">View on page</a>
        </div>
      </div>
    </div>    `,
    )
    .join("");

  const markup = `<div style="width: 100%; flex-direction: column; justify-content: flex-start; align-items: flex-start; gap: 12px; display: flex">${documentCards}
</div>`;

  if (container) {
    container.innerHTML = markup;

    if (!container.dataset.viewOnPageBound) {
      container.dataset.viewOnPageBound = "true";
      container.addEventListener("click", (event) => {
        const titleLink = event.target.closest(".document__title");
        if (titleLink && container.contains(titleLink)) {
          trackDocumentTitleClick(titleLink);
          return;
        }

        const viewLink = event.target.closest(".document__view-on-page");
        if (!viewLink || !container.contains(viewLink)) {
          return;
        }

        event.preventDefault();
        const targetId = viewLink.getAttribute("data-target-id");
        if (!targetId) {
          return;
        }

        const target = document.getElementById(targetId);
        trackViewOnPageClick(viewLink, targetId, Boolean(target));
        if (!target) {
          return;
        }

        const targetTop = Math.max(
          target.getBoundingClientRect().top + window.pageYOffset - 100,
          0,
        );
        window.scrollTo({ top: targetTop, behavior: "smooth" });
        history.replaceState(null, "", `#${targetId}`);

        // Delay highlight slightly so it appears after scroll begins.
        setTimeout(() => {
          highlightLink(target);
        }, 180);
      });
    }

    console.log(
      "Document scanner: Successfully populated document-summary container",
    );
  } else {
    console.warn("Document scanner: document-summary container not found");

    // Debug: log what we can find
    const docsHeading = document.querySelector(
      '[id="documents-in-this-page"], [id="documents-on-this-page"]',
    );
    if (docsHeading) {
      console.log("Found documents heading");
      const nextElement = docsHeading.nextElementSibling;
      console.log(
        "Next sibling after heading:",
        nextElement?.outerHTML?.substring(0, 200),
      );

      // Try to find ANY div near the heading
      let searchElement = docsHeading;
      for (let i = 0; i < 5; i++) {
        searchElement = searchElement?.nextElementSibling;
        console.log(
          `Sibling ${i}:`,
          searchElement?.tagName,
          searchElement?.className,
          searchElement?.id,
        );
      }
    } else {
      console.log("Could not find documents heading either");
    }

    // Last resort: try to find container by checking all divs after documents heading
    if (docsHeading && !container) {
      let current = docsHeading.nextElementSibling;
      if (current && current.tagName === "DIV") {
        console.log(
          "Found div after heading, attempting to inject there:",
          current.className,
        );
        current.innerHTML = markup;
        return;
      }
    }
  }
}

// Run script when DOM is ready or immediately if already loaded
if (document.readyState === "loading") {
  console.log(
    "Document scanner: Page still loading, deferring to DOMContentLoaded",
  );
  document.addEventListener("DOMContentLoaded", initDocumentScanner);
} else {
  console.log("Document scanner: Page ready, running immediately");
  initDocumentScanner();
}
