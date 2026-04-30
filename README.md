OpenRefine Facet Namer
=====================

An [OpenRefine](https://openrefine.org/docs) extension that gives built-in facets a descriptive default name instead of just the column name.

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

For custom text and custom numeric facets (where you enter your own GREL expression), the extension adds a **Facet name** field to the expression dialog. Leave it blank to keep the default column name, or type a name to give the facet a specific title.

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

For custom facets, the extension also wraps `DataTableView.promptExpressionOnVisibleRows` and `ExpressionPreviewDialog` to inject a **Facet name** field into the expression dialog. The entered name is captured and passed to the `addFacet` wrapper via a shared variable, taking precedence over the default column name.

See the [extension development guide](https://openrefine.org/docs/technical-reference/writing-extensions) for more on how OpenRefine extensions work.
