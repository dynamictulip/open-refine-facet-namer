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

    test('text filter (type "text") returns null', () => {
      expect(labelForConfig('text', { mode: 'text', caseSensitive: false })).toBeNull();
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
    test('word facet expression returns "word"', () => {
      expect(labelForConfig('list', { expression: 'value.split(/(?U)[\\W]+/)' })).toBe('word');
    });

    test('numeric log expression returns "numeric log"', () => {
      expect(labelForConfig('range', { expression: 'value.log()', mode: 'range' }))
        .toBe('numeric log');
    });

    test('bounded numeric log expression returns "1-bounded numeric log"', () => {
      expect(labelForConfig('range', { expression: 'log(max(1, value))', mode: 'range' }))
        .toBe('1-bounded numeric log');
    });

    test('text length expression returns "text length"', () => {
      expect(labelForConfig('range', { expression: 'value.length()', mode: 'range' }))
        .toBe('text length');
    });

    test('log text length expression returns "log of text length"', () => {
      expect(labelForConfig('range', { expression: 'value.length().log()', mode: 'range' }))
        .toBe('log of text length');
    });

    test('unicode char-code expression returns "unicode char-code"', () => {
      expect(labelForConfig('range', { expression: 'value.unicode()', mode: 'range' }))
        .toBe('unicode char-code');
    });
  });

  describe('duplicates facet — dynamic expression', () => {
    test('simple column name returns "duplicates"', () => {
      expect(labelForConfig('list', { expression: "facetCount(value, 'value', 'myColumn') > 1" }))
        .toBe('duplicates');
    });

    test('column name with escaped apostrophe returns "duplicates"', () => {
      expect(labelForConfig('list', { expression: "facetCount(value, 'value', 'col\\'s name') > 1" }))
        .toBe('duplicates');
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
