var FacetNamer = {};

// Maps GREL expression strings to their human-readable label suffix.
// Derived from OpenRefine's core menu-facets.js expressions and translation-en.json labels.
FacetNamer._EXPRESSION_LABELS = {
  "value.split(/(?U)[\\W]+/)": "word",
  "value.log()": "numeric log",
  "log(max(1, value))": "1-bounded numeric log",
  "value.length()": "text length",
  "value.length().log()": "log of text length",
  "value.unicode()": "unicode char-code",
  "isError(value)": "error",
  "isBlank(value)": "blank (null or empty string)",
  "isNull(value)": "null",
  "isEmptyString(value)": "empty string"
};

// Returns a label suffix for the given facet type and config, or null if no
// special label applies (plain value facets and unknown custom expressions).
FacetNamer._labelForConfig = function(type, config) {
  var expr = config.expression;

  // Plain value facets (text, numeric, timeline) and text filter keep just the column name.
  if (type === "text" || !expr || expr === "value" || expr === "grel:value") {
    return null;
  }

  var label = FacetNamer._EXPRESSION_LABELS[expr];
  if (label !== undefined) {
    return label;
  }

  // The duplicates facet embeds the column name in its expression, so we
  // match by prefix rather than exact string.
  if (expr.indexOf("facetCount(value, 'value',") === 0) {
    return "duplicates";
  }

  // Custom/unknown expressions — leave the name unchanged.
  return null;
};

// Context for the next ExpressionPreviewDialog that opens. Set by the
// promptExpressionOnVisibleRows wrapper (new facets) and the _editExpression
// wrappers (editing existing facets). Null means no name field is injected.
//   { type: 'new',  columnName: string }
//   { type: 'edit', facet: <facet object> }
FacetNamer._pendingDialogContext = null;

// Name entered by the user in the custom facet dialog name field. Read and
// cleared by the addFacet wrapper immediately after it fires.
FacetNamer._pendingCustomName = null;

FacetNamer._install = function() {
  // Wrap addFacet to apply the entered name (new facets only — edits update
  // the facet object directly in wrappedOnDone below).
  var origAddFacet = BrowsingEngine.prototype.addFacet;
  BrowsingEngine.prototype.addFacet = function(type, config, options, avoidDuplicates) {
    if (config.name === config.columnName) {
      var customName = FacetNamer._pendingCustomName;
      FacetNamer._pendingCustomName = null;

      if (customName) {
        config = Object.assign({}, config, { name: customName });
      } else {
        var suffix = FacetNamer._labelForConfig(type, config);
        if (suffix !== null) {
          config = Object.assign({}, config, { name: config.columnName + " - " + suffix });
        }
      }
    }
    return origAddFacet.call(this, type, config, options, avoidDuplicates);
  };

  // Wrap ExpressionPreviewDialog to inject a "Facet name" field whenever a
  // facet context has been set by one of the wrappers below.
  var origDialog = ExpressionPreviewDialog;
  ExpressionPreviewDialog = function(title, cellIndex, rowIndices, values, expression, onDone) {
    var ctx = FacetNamer._pendingDialogContext;
    FacetNamer._pendingDialogContext = null;

    if (ctx) {
      var nameInput = null;
      var defaultName = ctx.type === 'new'
        ? ctx.columnName + ' - custom'
        : ctx.facet._config.name;

      var wrappedOnDone = function(expr) {
        var entered = nameInput ? nameInput.val().trim() : '';
        if (ctx.type === 'new') {
          FacetNamer._pendingCustomName = entered || null;
          onDone(expr);
        } else {
          // Editing an existing facet — update name and title span directly.
          if (entered && entered !== ctx.facet._config.name) {
            ctx.facet._config.name = entered;
            var titleEl = ctx.facet._elmts.titleSpan || ctx.facet._elmts.facetTitle;
            if (titleEl) {
              titleEl.text(entered);
            }
          }
          onDone(expr);
        }
      };

      origDialog.call(this, title, cellIndex, rowIndices, values, expression, wrappedOnDone);

      nameInput = $('<input>', {
        type: 'text',
        id: 'facet-namer-name-input',
        value: defaultName,
        'class': 'facet-namer-name-input'
      });
      $('<tr>').append(
        $('<td>').append($('<label>', { 'for': 'facet-namer-name-input' }).text('Facet name')),
        $('<td>', { colspan: 3 }).append($('<div>', { 'class': 'input-container' }).append(nameInput))
      ).prependTo(this._elmts.expressionPreviewTextarea.closest('table'));
    } else {
      origDialog.call(this, title, cellIndex, rowIndices, values, expression, onDone);
    }
  };
  ExpressionPreviewDialog.prototype = origDialog.prototype;
  ExpressionPreviewDialog.generateWidgetHtml = origDialog.generateWidgetHtml;
  ExpressionPreviewDialog.Widget = origDialog.Widget;

  // Set context for new custom facets. promptExpressionOnVisibleRows is only
  // called from the facet menu, not from transforms or expression editing.
  var origPrompt = DataTableView.promptExpressionOnVisibleRows;
  DataTableView.promptExpressionOnVisibleRows = function(column, title, expression, onDone) {
    FacetNamer._pendingDialogContext = { type: 'new', columnName: column.name };
    return origPrompt.call(this, column, title, expression, onDone);
  };

  // Set context for editing existing facets so the name field is also shown
  // when the user clicks "change" on a facet. ListFacet uses titleSpan;
  // RangeFacet and TimeRangeFacet use facetTitle — both are handled above.
  [ListFacet, RangeFacet, TimeRangeFacet].forEach(function(FacetClass) {
    var origEdit = FacetClass.prototype._editExpression;
    FacetClass.prototype._editExpression = function() {
      FacetNamer._pendingDialogContext = { type: 'edit', facet: this };
      return origEdit.call(this);
    };
  });
};

if (typeof module !== 'undefined') {
  module.exports = {
    labelForConfig: FacetNamer._labelForConfig
  };
} else {
  $(function() {
    FacetNamer._install();
  });
}
