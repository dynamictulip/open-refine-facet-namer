const { labelForConfig } = require('../module/scripts/facet-namer');

describe('labelForConfig', () => {
  describe('plain value facets — no suffix', () => {
    test('text facet (list/value) returns null', () => {
      expect(labelForConfig('list', { expression: 'value' })).toBeNull();
    });

    test('numeric facet (range/value) returns null', () => {
      expect(labelForConfig('range', { expression: 'value', mode: 'range' })).toBeNull();
    });

    test('timeline facet (timerange/value) returns null', () => {
      expect(labelForConfig('timerange', { expression: 'value', mode: 'range' })).toBeNull();
    });

    test('grel:value prefix returns null', () => {
      expect(labelForConfig('list', { expression: 'grel:value' })).toBeNull();
    });

    test('missing expression returns null', () => {
      expect(labelForConfig('list', {})).toBeNull();
    });
  });

  describe('text filter', () => {
    test('type "text" returns "text filter"', () => {
      expect(labelForConfig('text', { mode: 'text', caseSensitive: false })).toBe('text filter');
    });

    test('type "text" ignores any expression', () => {
      expect(labelForConfig('text', { expression: 'value', mode: 'text' })).toBe('text filter');
    });
  });

  describe('"Facet by" expressions', () => {
    test('isBlank(value) returns "blank (null or empty string)"', () => {
      expect(labelForConfig('list', { expression: 'isBlank(value)' }))
        .toBe('blank (null or empty string)');
    });

    test('isNull(value) returns "null"', () => {
      expect(labelForConfig('list', { expression: 'isNull(value)' })).toBe('null');
    });

    test('isEmptyString(value) returns "empty string"', () => {
      expect(labelForConfig('list', { expression: 'isEmptyString(value)' })).toBe('empty string');
    });

    test('isError(value) returns "error"', () => {
      expect(labelForConfig('list', { expression: 'isError(value)' })).toBe('error');
    });
  });

  describe('custom facets submenu expressions', () => {
    test('word facet expression returns "word facet"', () => {
      expect(labelForConfig('list', { expression: 'value.split(/(?U)[\\W]+/)' })).toBe('word facet');
    });

    test('numeric log expression returns "numeric log facet"', () => {
      expect(labelForConfig('range', { expression: 'value.log()', mode: 'range' }))
        .toBe('numeric log facet');
    });

    test('bounded numeric log expression returns "1-bounded numeric log facet"', () => {
      expect(labelForConfig('range', { expression: 'log(max(1, value))', mode: 'range' }))
        .toBe('1-bounded numeric log facet');
    });

    test('text length expression returns "text length facet"', () => {
      expect(labelForConfig('range', { expression: 'value.length()', mode: 'range' }))
        .toBe('text length facet');
    });

    test('log text length expression returns "log of text length facet"', () => {
      expect(labelForConfig('range', { expression: 'value.length().log()', mode: 'range' }))
        .toBe('log of text length facet');
    });

    test('unicode char-code expression returns "unicode char-code facet"', () => {
      expect(labelForConfig('range', { expression: 'value.unicode()', mode: 'range' }))
        .toBe('unicode char-code facet');
    });
  });

  describe('duplicates facet — dynamic expression', () => {
    test('simple column name returns "duplicates facet"', () => {
      expect(labelForConfig('list', { expression: "facetCount(value, 'value', 'myColumn') > 1" }))
        .toBe('duplicates facet');
    });

    test('column name with escaped apostrophe returns "duplicates facet"', () => {
      expect(labelForConfig('list', { expression: "facetCount(value, 'value', 'col\\'s name') > 1" }))
        .toBe('duplicates facet');
    });
  });

  describe('custom/unknown expressions — no suffix', () => {
    test('arbitrary GREL expression returns null', () => {
      expect(labelForConfig('list', { expression: 'value.toLowercase()' })).toBeNull();
    });

    test('numeric custom expression returns null', () => {
      expect(labelForConfig('range', { expression: 'value * 2' })).toBeNull();
    });
  });
});
