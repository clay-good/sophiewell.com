# spec-v1970 — the open-data page tells search engines what each dataset is

> Status: **SHIPPED**

`/open-data/` lists the three datasets curated for the coverage tools: USPSTF A and B recommendations, payer
prior-authorization metrics, and preventive service codes. It was the one built page with no JSON-LD (found
in spec-v1969). It now carries:

- a `DataCatalog` holding one `Dataset` per dataset, with the fields Google Dataset Search reads:
  - name and description (253 to 508 characters; Google asks for 50 or more);
  - the license terms, the source it is based on, the date it was read, and the edition;
  - a `DataDownload` for each bundled file.
- the same two-step `BreadcrumbList` as `/commitments/`.

Every value comes from `openDatasets()`, the function that renders the page, so the markup and the page
cannot disagree. `<` is escaped so no data string can close the script element.

## Proof

- `test/unit/open-data.test.js`: a Dataset for each dataset with its name, a description of 50 characters or
  more, license, read date, and one download per file. It fails on the previous builder.
- `static-pages-frame.spec.js`'s breadcrumb check now covers this page too.
