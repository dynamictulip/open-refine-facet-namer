var FacetNamer = {};

// Maps GREL expression strings to their human-readable label suffix.
// Derived from OpenRefine's core menu-facets.js expressions and translation-en.json labels.
FacetNamer._EXPRESSION_LABELS = {
  "value.split(/(?U)[\\W]+/)": "word facet",
  "value.log()": "numeric log facet",
  "log(max(1, value))": "1-bounded numeric log facet",
  "value.length()": "text length facet",
  "value.length().log()": "log of text length facet",
  "value.unicode()": "unicode char-code facet",
  "isError(value)": "error",
  "isBlank(value)": "blank (null or empty string)",
  "isNull(value)": "null",
  "isEmptyString(value)": "empty string"
};

// Returns a label suffix for the given facet type and config, or null if no
// special label applies (plain value facets and unknown custom expressions).
FacetNamer._labelForConfig = function(type, config) {
  // Text filter is identified by type alone — it has no expression field.
  if (type === "text") {
    return "text filter";
  }

  var expr = config.expression;

  // Plain value facets (text, numeric, timeline) keep just the column name.
  if (!expr || expr === "value" || expr === "grel:value") {
    return null;
  }

  var label = FacetNamer._EXPRESSION_LABELS[expr];
  if (label !== undefined) {
    return label;
  }

  // The duplicates facet embeds the column name in its expression, so we
  // match by prefix rather than exact string.
  if (expr.indexOf("facetCount(value, 'value',") === 0) {
    return "duplicates facet";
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
