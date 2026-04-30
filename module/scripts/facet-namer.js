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

// Wraps BrowsingEngine.prototype.addFacet to set a richer default name before
// the facet object is constructed.  Only fires when the caller has not already
// set a custom name (i.e. name equals columnName, the OpenRefine default).
FacetNamer._install = function() {
  var origAddFacet = BrowsingEngine.prototype.addFacet;
  BrowsingEngine.prototype.addFacet = function(type, config, options, avoidDuplicates) {
    if (config.name === config.columnName) {
      var suffix = FacetNamer._labelForConfig(type, config);
      if (suffix !== null) {
        config = Object.assign({}, config, { name: config.columnName + " - " + suffix });
      }
    }
    return origAddFacet.call(this, type, config, options, avoidDuplicates);
  };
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
