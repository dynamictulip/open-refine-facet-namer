OpenRefine Facet Namer
=====================

An [OpenRefine](https://openrefine.org/docs) extension that gives facets more useful names. Built-in facets get a descriptive suffix so you can tell them apart at a glance; custom facets get a name field in the expression dialog so you can title them whatever you like.

By default, every facet you add to a column is named after the column — so if you add three different facets to the same column you end up with three identically-named boxes in the facet panel and no way to tell them apart at a glance. With this extension active, the facet name reflects both the column and the type of facet applied.

Before:

| Facet added to column `title` | Default name |
|---|---|
| Text facet | `title` |
| Facet by blank | `title` |
| Facet by null | `title` |
| Duplicates facet | `title` |

After:

| Facet added to column `title` | Name with this extension |
|---|---|
| Text facet | `title` |
| Facet by blank | `title - blank (null or empty string)` |
| Facet by null | `title - null` |
| Duplicates facet | `title - duplicates` |

Plain text, numeric, and timeline facets keep just the column name — the suffix is only added for facets where the expression meaningfully changes what is being shown.

The full set of recognised facets is:

| Facet | Suffix added |
|---|---|
| Facet by blank (null or empty string) | `blank (null or empty string)` |
| Facet by null | `null` |
| Facet by empty string | `empty string` |
| Facet by error | `error` |
| Word facet | `word` |
| Duplicates facet | `duplicates` |
| Numeric log facet | `numeric log` |
| 1-bounded numeric log facet | `1-bounded numeric log` |
| Text length facet | `text length` |
| Log of text length facet | `log of text length` |
| Unicode char-code facet | `unicode char-code` |

Plain text, numeric, timeline facets, and text filter keep just the column name.

For custom text and custom numeric facets (where you enter your own GREL expression), the extension adds a **Facet name** field to the expression dialog, pre-filled with `<column> - custom`. Edit it to give the facet any title you like, or clear it to fall back to just the column name.

The same **Facet name** field also appears when you click **change** on an existing custom facet, so you can rename it at any time without recreating it.

Installation
------------

Copy the `module/` directory into your OpenRefine workspace extensions folder and restart OpenRefine:

```bash
cp -r module ~/Library/Application\ Support/OpenRefine/extensions/facet-namer
```

On Linux the workspace is typically `~/.local/share/OpenRefine`.

To update after making changes:

```bash
cp -r module/. ~/Library/Application\ Support/OpenRefine/extensions/facet-namer/
```

Development
-----------

The extension is pure client-side JavaScript — no Java compilation needed.

Run the unit tests with:

```bash
npm install
npm test
```

How it works
------------

The extension wraps `BrowsingEngine.prototype.addFacet` at page load. Before each facet is constructed, it checks whether the caller used the default name (which OpenRefine always sets to the column name). If so, it looks up the expression in a table of known built-in facet expressions and, if there is a match, appends the human-readable label as a suffix. The original `addFacet` is then called with the enriched name.

Because the check is `config.name === config.columnName`, any facet that has already been given a custom name (e.g. one reconstructed from a saved project state with a user-edited name) is left untouched.

For custom facets, the extension also wraps `ExpressionPreviewDialog` to inject a **Facet name** field into the expression dialog. Two entry points trigger this:

- **New custom facets** — `DataTableView.promptExpressionOnVisibleRows` is wrapped to set a `{ type: 'new', columnName }` context before the dialog opens. The field is pre-filled with `<column> - custom`. When OK is clicked, the entered name is passed to the `addFacet` wrapper via a shared variable and takes precedence over the default column name.
- **Editing existing facets** — `_editExpression` is wrapped on `ListFacet`, `RangeFacet`, and `TimeRangeFacet` to set a `{ type: 'edit', facet }` context. The field is pre-filled with the facet's current name. When OK is clicked, the facet's `_config.name` and title element are updated directly.

See the [extension development guide](https://openrefine.org/docs/technical-reference/writing-extensions) for more on how OpenRefine extensions work.
